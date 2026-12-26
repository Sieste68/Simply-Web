import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import type { IncomingMessage, Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configurerApplication } from '../src/configurer-application';
import { PrismaService } from '../src/prisma/prisma.service';

// Ces tests VIDENT des tables : base dédiée obligatoire, dont le nom finit par _test
const url = process.env.DATABASE_URL_TEST ?? '';

if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error(
    'DATABASE_URL_TEST doit désigner une base dont le nom finit par _test',
  );
}

/** Faux serveur de jetons OAuth 2 : accepte « client-asso » / « secret-asso ». */
function fauxServeurJetons() {
  const demandes: { auth?: string; corps: string; chemin?: string }[] = [];
  const serveur: Server = createServer((req: IncomingMessage, res) => {
    let corps = '';
    req.on('data', (c: Buffer) => (corps += c.toString()));
    req.on('end', () => {
      demandes.push({
        auth: req.headers.authorization,
        corps,
        chemin: req.url,
      });
      res.setHeader('Content-Type', 'application/json');
      if (req.url !== '/oauth/token') {
        res.statusCode = 404;
        res.end('{}');
        return;
      }
      const attendu = `Basic ${Buffer.from('client-asso:secret-asso').toString('base64')}`;
      if (req.headers.authorization !== attendu) {
        res.statusCode = 401;
        res.end(
          JSON.stringify({
            error: 'invalid_client',
            error_description: 'Client inconnu',
          }),
        );
        return;
      }
      res.end(
        JSON.stringify({
          access_token: 'jeton-secret',
          token_type: 'Bearer',
          expires_in: 3600,
        }),
      );
    });
  });
  return { serveur, demandes };
}

describe('Plateforme agréée (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let cookie: string;
  let base: string;
  const faux = fauxServeurJetons();

  const http = () => request(app.getHttpServer());
  const reglages = (autres: object = {}) => ({
    Nom: 'Plateforme essai',
    AdresseApi: 'https://api.exemple.fr/v1',
    AdresseJeton: `${base}/oauth/token`,
    IdentifiantClient: 'client-asso',
    Secret: 'secret-asso',
    Mode: 'essai',
    ...autres,
  });
  const regler = (valeurs: object) =>
    http().put('/parametres/plateforme').set('Cookie', cookie).send(valeurs);
  const tester = () =>
    http().post('/parametres/plateforme/test').set('Cookie', cookie);

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.CLE_CHIFFREMENT = randomBytes(32).toString('base64');
    process.env.PLATEFORME_HTTP_PERMIS = 'oui';
    await new Promise<void>((ok) => faux.serveur.listen(0, '127.0.0.1', ok));
    base = `http://127.0.0.1:${(faux.serveur.address() as AddressInfo).port}`;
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
    await prisma.xTentatives.deleteMany();
    await prisma.xUtilisateurs.deleteMany();
    await prisma.xData.deleteMany();
    faux.demandes.length = 0;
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
    const reponse = await http()
      .post('/connexion')
      .send({ Initiales: 'JD', MotDePasse: 'Secret-2026!x' })
      .expect(200);
    cookie = reponse.headers['set-cookie'][0].split(';')[0];
  });

  afterAll(async () => {
    delete process.env.PLATEFORME_HTTP_PERMIS;
    await prisma?.xData.deleteMany();
    await app?.close();
    await new Promise((ok) => faux.serveur.close(ok));
  });

  it('exige une connexion', async () => {
    await http().get('/parametres/plateforme').expect(401);
    await http().put('/parametres/plateforme').send(reglages()).expect(401);
    await http().post('/parametres/plateforme/test').expect(401);
  });

  it('chiffre le secret et ne le renvoie jamais', async () => {
    const vide = await http()
      .get('/parametres/plateforme')
      .set('Cookie', cookie)
      .expect(200);
    expect(vide.body).toEqual({
      Nom: '',
      AdresseApi: '',
      AdresseJeton: '',
      IdentifiantClient: '',
      Mode: 'essai',
      SecretDefini: false,
    });
    const { body } = await regler(reglages()).expect(200);
    expect(body.Secret).toBeUndefined();
    expect(body).toMatchObject({ Nom: 'Plateforme essai', SecretDefini: true });
    const fiche = await prisma.xData.findFirst({
      where: { XNom: 'Plateforme agréée', XType: 'Configuration' },
    });
    expect(fiche).not.toBeNull();
    expect(JSON.stringify(fiche)).not.toContain('secret-asso');

    // Secret absent : gardé, sauf si l'adresse du jeton ou l'identifiant change
    const sansSecret: Partial<ReturnType<typeof reglages>> = reglages();
    delete sansSecret.Secret;
    await regler({ ...sansSecret, Mode: 'production' }).expect(200);
    const refus = await regler({
      ...sansSecret,
      AdresseJeton: 'https://ailleurs.exemple/token',
    }).expect(400);
    expect(refus.body.message).toContain('saisi à nouveau');
    // Identifiant vidé : secret effacé
    const efface = await regler({
      ...sansSecret,
      IdentifiantClient: '',
    }).expect(200);
    expect(efface.body.SecretDefini).toBe(false);
  });

  it.each([
    [{ AdresseApi: 'ftp://api.exemple.fr' }, 'https://'],
    [{ AdresseJeton: 'pas une adresse' }, "n'est pas une adresse web"],
    [{ AdresseJeton: 'https://moi:mdp@exemple.fr/token' }, 'identifiant'],
    [{ Mode: 'reel' }, 'Mode inconnu'],
    [{ Secret: '' }, 'ne peut pas être vide'],
  ])('refuse %j', async (corps, message) => {
    const { body } = await regler(reglages(corps)).expect(400);
    expect(JSON.stringify(body.message)).toContain(message);
  });

  it('refuse HTTP hors des essais', async () => {
    delete process.env.PLATEFORME_HTTP_PERMIS;
    try {
      const { body } = await regler(reglages()).expect(400);
      expect(body.message).toContain('https://');
    } finally {
      process.env.PLATEFORME_HTTP_PERMIS = 'oui';
    }
  });

  it('teste la connexion en demandant un jeton', async () => {
    await tester().expect(400);
    await regler(reglages()).expect(200);
    const { body } = await tester().expect(200);
    expect(body).toEqual({ ExpireDans: 3600 });
    expect(faux.demandes.at(-1)?.corps).toBe('grant_type=client_credentials');
    expect(JSON.stringify(body)).not.toContain('jeton-secret');

    await regler(reglages({ Secret: 'faux' })).expect(200);
    const refus = await tester().expect(502);
    expect(refus.body.message).toContain('code 401');
    expect(refus.body.message).toContain('secret est refusé');
    expect(refus.body.message).toContain('invalid_client : Client inconnu');

    await regler(reglages({ AdresseJeton: `${base}/autre` })).expect(200);
    expect((await tester().expect(502)).body.message).toContain(
      'sans doute fausse',
    );

    await regler(
      reglages({ AdresseJeton: 'http://127.0.0.1:1/oauth/token' }),
    ).expect(200);
    expect((await tester().expect(502)).body.message).toContain(
      'Plateforme injoignable',
    );
  });
});
