import { INestApplication } from '@nestjs/common';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { SessionsStore } from '../src/connexion/sessions.store';
import { PrismaService } from '../src/prisma/prisma.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Connexion (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const ancienneUrl = process.env.DATABASE_URL;

  const fiche = (Initiales: string) => ({
    Initiales,
    Nom: 'Dupont',
    Prenom: 'Jean',
    Email: 'jd@exemple.fr',
    MotDePasse: 'Secret-2026!x',
    Confirmation: 'Secret-2026!x',
  });
  const http = () => request(app.getHttpServer());
  const connecter = async (Initiales: string, MotDePasse = 'Secret-2026!x') => {
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales, MotDePasse })
      .expect(200);
    return {
      cookie: reponse.headers['set-cookie'][0].split(';')[0],
      id: reponse.body.PK_UUID as string,
      reponse,
    };
  };
  const courant = (cookie: string) =>
    http().get('/utilisateur-courant').set('Cookie', cookie);
  const vieillir = (minutes: number) =>
    prisma.xSessions.updateMany({
      data: { DerniereActivite: new Date(Date.now() - minutes * 60_000) },
    });
  const reglerDelai = (XEntier: number) =>
    prisma.xData.create({
      data: {
        PK_UUID: 'D'.repeat(32),
        XNom: 'Temps max identification',
        XType: 'Temps',
        XEntier,
      },
    });

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.xSessions.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
    await prisma.xTentatives.deleteMany();
  });

  afterAll(async () => {
    await app?.close();
    process.env.DATABASE_URL = ancienneUrl;
  });

  it('protège les routes sans connexion', async () => {
    await http().get('/').expect(401);
    await http().get('/utilisateurs').expect(401);
    await http().post('/utilisateurs').send(fiche('JD')).expect(401);
  });

  it('pose les en-têtes de sécurité, même sur une erreur', async () => {
    for (const reponse of [
      await http().get('/premier-utilisateur').expect(200),
      await http().get('/utilisateurs').expect(401),
    ]) {
      expect(reponse.headers['x-content-type-options']).toBe('nosniff');
      expect(reponse.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(reponse.headers['cache-control']).toBe('no-store');
      expect(reponse.headers['strict-transport-security']).toBeUndefined();
    }
  });

  it('crée le premier utilisateur une seule fois', async () => {
    const etat = () => http().get('/premier-utilisateur').expect(200);
    expect((await etat()).body).toEqual({ necessaire: true });
    const { body } = await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('JD'), ConditionsAcceptees: true })
      .expect(201);
    expect(body.Passoire).toBeUndefined();
    expect((await etat()).body).toEqual({ necessaire: false });
    await http()
      .post('/premier-utilisateur')
      .send({ ...fiche('AB'), ConditionsAcceptees: true })
      .expect(409);
  });

  it('exige un mot de passe robuste pour le premier utilisateur', async () => {
    const { body } = await http()
      .post('/premier-utilisateur')
      .send({
        ...fiche('JD'),
        MotDePasse: 'secret',
        Confirmation: 'secret',
        ConditionsAcceptees: true,
      })
      .expect(400);
    expect(JSON.stringify(body.message)).toContain(
      'Le mot de passe doit contenir au moins 12 caractères, une majuscule, un chiffre et un caractère spécial',
    );
    expect((await http().get('/premier-utilisateur')).body).toEqual({
      necessaire: true,
    });
  });

  it("n'en crée qu'un sur des demandes simultanées", async () => {
    const reponses = await Promise.all(
      ['A', 'B', 'C', 'D', 'E'].map((i) =>
        http()
          .post('/premier-utilisateur')
          .send({ ...fiche(i), ConditionsAcceptees: true }),
      ),
    );
    expect(reponses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      201, 409, 409, 409, 409,
    ]);
    expect(await prisma.xUtilisateurs.count()).toBe(1);
  });

  describe('avec un utilisateur', () => {
    beforeEach(async () => {
      await http()
        .post('/premier-utilisateur')
        .send({ ...fiche('JD'), ConditionsAcceptees: true })
        .expect(201);
    });

    it('connecte, sans distinction de casse, avec un cookie protégé', async () => {
      const { cookie, reponse } = await connecter('jd');
      expect(reponse.headers['set-cookie'][0]).toMatch(/^__Host-sid=/);
      expect(reponse.headers['set-cookie'][0]).toContain('HttpOnly');
      expect(reponse.headers['set-cookie'][0]).toContain('Secure');
      expect(reponse.body.Passoire).toBeUndefined();
      expect((await courant(cookie).expect(200)).body.Initiales).toBe('JD');
    });

    it('refuse de faux identifiants avec le même message', async () => {
      const faux = await http()
        .post('/connexion')
        .send({ Initiales: 'JD', MotDePasse: 'faux' })
        .expect(401);
      const inconnu = await http()
        .post('/connexion')
        .send({ Initiales: 'XX', MotDePasse: 'Secret-2026!x' })
        .expect(401);
      expect(inconnu.body).toEqual(faux.body);
    });

    describe('blocage après 3 échecs', () => {
      const essayer = (Initiales: string, MotDePasse: string) =>
        http().post('/connexion').send({ Initiales, MotDePasse });
      const vieillirTentatives = (minutes: number) =>
        prisma.xTentatives.updateMany({
          data: { Derniere: new Date(Date.now() - minutes * 60_000) },
        });

      // Initiales inconnues traitées à l'identique : rien ne révèle les comptes existants
      it.each(['JD', 'XX'])(
        'bloque %s 10 minutes, casse ignorée',
        async (i) => {
          expect(
            (await essayer(i, 'faux').expect(401)).body.essaisRestants,
          ).toBe(2);
          expect(
            (await essayer(i.toLowerCase(), 'faux').expect(401)).body
              .essaisRestants,
          ).toBe(1);
          const bloque = await essayer(i, 'faux').expect(429);
          expect(bloque.body.secondesRestantes).toBeGreaterThan(590);
          expect(bloque.body.secondesRestantes).toBeLessThanOrEqual(600);
          await essayer(i, 'Secret-2026!x').expect(429); // même avec le bon mot de passe
        },
      );

      it('autorise un nouvel essai après 10 minutes, sans prolongation', async () => {
        for (let n = 0; n < 3; n++) await essayer('JD', 'faux');
        await vieillirTentatives(9);
        const { body } = await essayer('JD', 'Secret-2026!x').expect(429);
        expect(body.secondesRestantes).toBeLessThanOrEqual(60);
        await vieillirTentatives(10);
        await essayer('JD', 'Secret-2026!x').expect(200);
      });

      it('remet le compteur à zéro après une connexion réussie', async () => {
        await essayer('JD', 'faux').expect(401);
        await essayer('JD', 'faux').expect(401);
        await essayer('JD', 'Secret-2026!x').expect(200);
        expect(
          (await essayer('JD', 'faux').expect(401)).body.essaisRestants,
        ).toBe(2);
      });

      it('résiste à des essais simultanés', async () => {
        const reponses = await Promise.all(
          Array.from({ length: 10 }, () => essayer('JD', 'faux')),
        );
        expect(reponses.filter((r) => r.status === 401)).toHaveLength(2);
        expect(reponses.filter((r) => r.status === 429)).toHaveLength(8);
      });

      it('laisse les sessions ouvertes et se lève au changement de mot de passe', async () => {
        const { cookie, id } = await connecter('JD');
        for (let n = 0; n < 3; n++) await essayer('JD', 'faux');
        await courant(cookie).expect(200);
        await http()
          .patch(`/utilisateurs/${id}/mot-de-passe`)
          .set('Cookie', cookie)
          .send({
            MotDePasse: 'Nouveau-2026!x',
            Confirmation: 'Nouveau-2026!x',
          })
          .expect(204);
        await essayer('JD', 'Nouveau-2026!x').expect(200);
      });
    });

    it('refuse une connexion lancée depuis un autre site', () =>
      http()
        .post('/connexion')
        .set('Origin', 'https://autre-site.example')
        .send({ Initiales: 'JD', MotDePasse: 'Secret-2026!x' })
        .expect(403));

    it('ferme réellement la session à la déconnexion', async () => {
      const { cookie } = await connecter('JD');
      await http().post('/deconnexion').set('Cookie', cookie).expect(204);
      await courant(cookie).expect(401);
      await http().post('/deconnexion').expect(204);
    });

    it('déconnecte après 15 minutes sans fiche XData', async () => {
      const { cookie } = await connecter('JD');
      await vieillir(14);
      await courant(cookie).expect(200); // cette activité relance le délai
      await courant(cookie).expect(200);
      const [session] = await prisma.xSessions.findMany();
      expect(Date.now() - session.DerniereActivite.getTime()).toBeLessThan(
        60_000,
      );
      await vieillir(15);
      await courant(cookie).expect(401);
    });

    it('applique aussitôt le délai de la fiche XData', async () => {
      const { cookie } = await connecter('JD');
      await reglerDelai(30);
      await vieillir(29);
      await courant(cookie).expect(200);
      await vieillir(30);
      await courant(cookie).expect(401);
    });

    it('ne déconnecte pas pour inactivité si le délai vaut 0', async () => {
      const { cookie } = await connecter('JD');
      await reglerDelai(0);
      await vieillir(600);
      await courant(cookie).expect(200);
    });

    it('ne ferme que les autres sessions au changement de mot de passe', async () => {
      const a = await connecter('JD');
      const b = await connecter('JD');
      await http()
        .patch(`/utilisateurs/${a.id}/mot-de-passe`)
        .set('Cookie', a.cookie)
        .send({ MotDePasse: 'Nouveau-2026!x', Confirmation: 'Nouveau-2026!x' })
        .expect(204);
      await courant(a.cookie).expect(200);
      await courant(b.cookie).expect(401);
      await connecter('JD', 'Nouveau-2026!x');
    });

    it('refuse un nouveau mot de passe trop faible', async () => {
      const a = await connecter('JD');
      await http()
        .patch(`/utilisateurs/${a.id}/mot-de-passe`)
        .set('Cookie', a.cookie)
        .send({ MotDePasse: 'nouveau2026!', Confirmation: 'nouveau2026!' })
        .expect(400);
      await connecter('JD');
    });

    it("refuse de supprimer l'utilisateur connecté et déconnecte un supprimé", async () => {
      const a = await connecter('JD');
      await http()
        .post('/utilisateurs')
        .set('Cookie', a.cookie)
        .send(fiche('AB'))
        .expect(201);
      const b = await connecter('AB');
      await http()
        .delete(`/utilisateurs/${a.id}`)
        .set('Cookie', a.cookie)
        .expect(409);
      await http()
        .delete(`/utilisateurs/${b.id}`)
        .set('Cookie', a.cookie)
        .expect(204);
      await courant(b.cookie).expect(401);
    });

    it('garde un utilisateur malgré des suppressions croisées', async () => {
      const a = await connecter('JD');
      await http()
        .post('/utilisateurs')
        .set('Cookie', a.cookie)
        .send(fiche('AB'))
        .expect(201);
      const b = await connecter('AB');
      await Promise.all([
        http().delete(`/utilisateurs/${b.id}`).set('Cookie', a.cookie),
        http().delete(`/utilisateurs/${a.id}`).set('Cookie', b.cookie),
      ]);
      expect(await prisma.xUtilisateurs.count()).toBe(1);
    });
  });

  describe('contrat de stockage des sessions', () => {
    // Le contrat utilise des dates anciennes : délai d'inactivité neutralisé (testé plus haut)
    beforeEach(() => reglerDelai(0));

    for (const cas of authenticationStoreContract(
      () => ({ sessions: app.get(SessionsStore) }),
      { contracts: ['sessions'], concurrent: true },
    )) {
      it(cas.name, () => cas.run());
    }
  });
});
