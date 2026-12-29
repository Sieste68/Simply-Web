import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { MotDePasseOublieService } from '../src/connexion/mot-de-passe-oublie.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { FauxSmtp } from './faux-smtp';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

describe('Messagerie et mot de passe oublié (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let smtp: FauxSmtp;
  let port: number;
  let cookie: string;

  const http = () => request(app.getHttpServer());
  const connexion = (MotDePasse: string, Initiales = 'JD') =>
    http().post('/connexion').send({ Initiales, MotDePasse });
  const reglages = () => ({
    Hote: '127.0.0.1',
    Port: port,
    Utilisateur: 'asso',
    MotDePasse: 'mdp-smtp',
    Expediteur: 'contact@asso.fr',
    NomExpediteur: 'Mon Asso',
  });
  const regler = (valeurs: object) =>
    http().put('/parametres/messagerie').set('Cookie', cookie).send(valeurs);
  const demander = async (Initiales = 'JD') => {
    const reponse = await http()
      .post('/mot-de-passe-oublie')
      .send({ Initiales })
      .expect(202);
    await app.get(MotDePasseOublieService).attendreEnvois();
    return reponse;
  };
  const codeRecu = () => {
    const brut = smtp.messages.at(-1)?.contenu ?? '';
    const code = /: (\d{6})/.exec(brut)?.[1];
    if (!code) throw new Error(`Aucun code dans : ${brut}`);
    return code;
  };
  const mauvais = (code: string) => (code === '000000' ? '000001' : '000000');
  const valider = (Code: string, autres: object = {}) =>
    http()
      .post('/mot-de-passe-oublie/valider')
      .send({
        Initiales: 'JD',
        Code,
        MotDePasse: 'Nouveau-2026!x',
        Confirmation: 'Nouveau-2026!x',
        ...autres,
      });

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configurerApplication(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.xCodes.deleteMany();
    await prisma.xSessions.deleteMany();
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
    smtp = new FauxSmtp();
    port = await smtp.demarrer();
    await http()
      .post('/premier-utilisateur')
      .send({
        Initiales: 'JD',
        Nom: 'Dupont',
        Prenom: 'Jean',
        Email: 'jd@exemple.fr',
        MotDePasse: 'Secret-2026!x',
        Confirmation: 'Secret-2026!x',
        ConditionsAcceptees: true,
      })
      .expect(201);
    const reponse = await connexion('Secret-2026!x').expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  afterEach(() => smtp.arreter());
  afterAll(() => app?.close());

  describe('réglages', () => {
    it('exige une connexion', async () => {
      await http().get('/parametres/messagerie').expect(401);
      await http().put('/parametres/messagerie').send(reglages()).expect(401);
      await http().post('/parametres/messagerie/test').expect(401);
    });

    it('chiffre le mot de passe et ne le renvoie jamais', async () => {
      const vide = await http()
        .get('/parametres/messagerie')
        .set('Cookie', cookie)
        .expect(200);
      expect(vide.body).toEqual({ reglages: null });
      const { body } = await regler(reglages()).expect(200);
      expect(body.MotDePasse).toBeUndefined();
      expect(body.MotDePasseDefini).toBe(true);
      const fiches = await prisma.xData.findMany({
        where: { NOT: { XNom: "Conditions d'utilisation" } },
      });
      expect(fiches).toHaveLength(1);
      expect(fiches[0]).toMatchObject({
        XNom: 'Messagerie',
        XType: 'Configuration',
      });
      expect(JSON.stringify(fiches)).not.toContain('mdp-smtp');
    });

    it('garde le mot de passe, sauf si le serveur change', async () => {
      await regler(reglages()).expect(200);
      const { MotDePasse: _, ...sans } = reglages();
      await regler({ ...sans, NomExpediteur: 'Autre' }).expect(200);
      await regler({ ...sans, Hote: 'pirate.example' }).expect(400);
      await regler({ ...sans, Port: 2525 }).expect(400);
      expect(
        await prisma.xData.count({
          where: { NOT: { XNom: "Conditions d'utilisation" } },
        }),
      ).toBe(1);
    });

    it('garde la signature des e-mails, absente = inchangée', async () => {
      const { body } = await regler(reglages()).expect(200);
      expect(body.Signature).toBe('');
      const { MotDePasse: _, ...sans } = reglages();
      const signee = await regler({
        ...sans,
        Signature: '\r\nMarie DUPONT  \r\nTrésorière\n\n',
      }).expect(200);
      expect(signee.body.Signature).toBe('Marie DUPONT\nTrésorière');
      await regler({ ...sans, NomExpediteur: 'Autre' }).expect(200);
      const lu = await http()
        .get('/parametres/messagerie')
        .set('Cookie', cookie)
        .expect(200);
      expect(lu.body.reglages.Signature).toBe('Marie DUPONT\nTrésorière');
      await regler({ ...sans, Signature: 'x'.repeat(2001) }).expect(400);
    });

    it("envoie un test à l'utilisateur connecté", async () => {
      const tester = () =>
        http().post('/parametres/messagerie/test').set('Cookie', cookie);
      await tester().expect(503);
      await regler(reglages()).expect(200);
      await tester().expect(204);
      expect(smtp.messages[0].destinataires).toEqual(['jd@exemple.fr']);
      expect(smtp.messages[0].auth).toBe('\0asso\0mdp-smtp');
      expect(smtp.messages[0].contenu).toContain('contact@asso.fr');
      smtp.refuserAuth = true;
      const { body } = await tester().expect(502);
      expect(JSON.stringify(body)).not.toContain('mdp-smtp');
    });
  });

  it('refuse la demande de code si la messagerie n’est pas réglée', () =>
    http().post('/mot-de-passe-oublie').send({ Initiales: 'JD' }).expect(503));

  describe('code de réinitialisation', () => {
    beforeEach(() => regler(reglages()).expect(200));

    it('change le mot de passe, lève le blocage et ferme les sessions', async () => {
      for (let n = 0; n < 3; n++) await connexion('faux');
      await connexion('Secret-2026!x').expect(429);
      await demander('jd');
      expect(smtp.messages[0].destinataires).toEqual(['jd@exemple.fr']);
      const code = codeRecu();
      expect(JSON.stringify(await prisma.xCodes.findMany())).not.toContain(
        code,
      );
      await valider(code).expect(204);
      await http().get('/utilisateurs').set('Cookie', cookie).expect(401);
      await connexion('Secret-2026!x').expect(401);
      await connexion('Nouveau-2026!x').expect(200);
      await valider(code).expect(400); // usage unique
    });

    it('répond à l’identique pour des initiales inconnues', async () => {
      const connu = await demander('JD');
      const inconnu = await demander('XX');
      expect(inconnu.body).toEqual(connu.body);
      expect(smtp.messages).toHaveLength(1);
      const a = await valider(mauvais(codeRecu())).expect(400);
      const b = await valider('123456', { Initiales: 'XX' }).expect(400);
      expect(b.body).toEqual(a.body);
    });

    it('refuse même le bon code après 3 erreurs', async () => {
      await demander();
      const code = codeRecu();
      for (let n = 0; n < 3; n++) await valider(mauvais(code)).expect(400);
      await valider(code).expect(400);
      await demander(); // ne redonne pas d'essais
      expect(smtp.messages).toHaveLength(1);
    });

    it('ne compte pas une confirmation différente comme un essai', async () => {
      await demander();
      for (let n = 0; n < 3; n++)
        await valider(codeRecu(), { Confirmation: 'autre' }).expect(400);
      await valider(codeRecu()).expect(204);
    });

    it('refuse un code expiré, puis en envoie un nouveau', async () => {
      await demander();
      const ancien = codeRecu();
      await prisma.xCodes.updateMany({ data: { ExpireLe: new Date() } });
      await valider(ancien).expect(400);
      await demander();
      expect(smtp.messages).toHaveLength(2);
      await valider(codeRecu()).expect(204);
    });

    it("n'envoie qu'un code et n'accepte qu'un usage, même en simultané", async () => {
      await Promise.all([demander(), demander(), demander()]);
      expect(smtp.messages).toHaveLength(1);
      const code = codeRecu();
      const reponses = await Promise.all([valider(code), valider(code)]);
      expect(reponses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
        204, 400,
      ]);
    });

    it('permet une nouvelle demande si l’envoi a échoué', async () => {
      smtp.refuserAuth = true;
      await demander();
      expect(await prisma.xCodes.count()).toBe(0);
      smtp.refuserAuth = false;
      await demander();
      await valider(codeRecu()).expect(204);
    });
  });
});
