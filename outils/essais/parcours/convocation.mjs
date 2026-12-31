// Convocation par e-mail depuis la fiche d'un mandat (interface de développement, port 5199), faux serveur SMTP.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';

// Faux serveur SMTP : garde les messages
const recus = [];
const smtp = createServer((s) => {
  let tampon = '', donnees = false, rcpt = [];
  const r = (l) => s.write(l + '\r\n');
  s.on('error', () => s.destroy());
  r('220 faux');
  s.on('data', (m) => {
    tampon += m.toString('utf8');
    for (;;) {
      const fin = tampon.indexOf(donnees ? '\r\n.\r\n' : '\r\n');
      if (fin < 0) return;
      const l = tampon.slice(0, fin); tampon = tampon.slice(fin + (donnees ? 5 : 2));
      if (donnees) { donnees = false; recus.push({ rcpt, contenu: l }); rcpt = []; r('250 OK'); }
      else if (/^EHLO/i.test(l)) r('250-faux\r\n250 AUTH PLAIN');
      else if (/^AUTH/i.test(l)) r('235 OK');
      else if (/^RCPT TO:/i.test(l)) { rcpt.push(/<(.*?)>/.exec(l)?.[1]); r('250 OK'); }
      else if (/^DATA/i.test(l)) { donnees = true; r('354 OK'); }
      else if (/^QUIT/i.test(l)) { r('221 bye'); s.end(); }
      else r('250 OK');
    }
  });
});
await new Promise((ok) => smtp.listen(0, '127.0.0.1', ok));
const portSmtp = smtp.address().port;

const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/convocation-echec.png', fullPage: true }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const fenetre = () => page.getByRole('dialog', { name: 'Convoquer par e-mail' });
try {
  await etape('préparation : association, messagerie, membres, mandat', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
    await page.goto(base + '/');
    await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
    await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
    await page.getByRole('button', { name: /connecter/i }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
    await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '1 rue du Test', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Email: 'club@exemple.fr', SIRET: '73282932000074', APE: '' });
    await api('PUT', '/parametres/messagerie', { Hote: '127.0.0.1', Port: portSmtp, Utilisateur: 'asso', MotDePasse: 'mdp', Expediteur: 'club@exemple.fr', NomExpediteur: 'Club Essai' });
    await api('GET', '/assistant'); await api('PUT', '/assistant', { Etat: 'ecarte' });
    await page.reload(); await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
    const anne = (await api('POST', '/membres', { Nom: 'Martin', Prenom: 'Anne', Civilite: false, Actif: true })).PK_UUID;
    await api('POST', `/membres/${anne}/contacts`, { Nature: 'Mail perso', Coordonnee: 'anne@exemple.fr', Principal: true });
    const luc = (await api('POST', '/membres', { Nom: 'Durand', Prenom: 'Luc', Actif: true })).PK_UUID;
    await api('POST', '/membres', { Nom: 'Martin', Prenom: 'Léo', Actif: true, Regroupement: anne });
    const eve = (await api('POST', '/membres', { Nom: 'Petit', Prenom: 'Eve', Actif: true })).PK_UUID;
    await api('POST', `/membres/${eve}/contacts`, { Nature: 'Mail perso', Coordonnee: 'eve@exemple.fr', Principal: true });
    const mandat = (await api('POST', '/bureau', { DateDebut: '2026-01-01' })).PK_UUID;
    await api('POST', `/bureau/${mandat}/personnes`, { MembreUUID: anne, Fonction: 'Président' });
    await api('POST', `/bureau/${mandat}/personnes`, { MembreUUID: luc, Fonction: 'Trésorier' });
  });

  await etape('fenêtre : réunion du bureau, personne sans adresse signalée', async () => {
    await page.getByRole('menuitem', { name: 'Bureau' }).click();
    await page.getByRole('button', { name: 'Ouvrir' }).first().click();
    await page.getByRole('button', { name: 'Convoquer par e-mail' }).click();
    const f = fenetre();
    await f.getByText('MARTIN Anne').waitFor();
    assert.equal(await f.getByLabel('Objet').inputValue(), 'Convocation à la réunion du bureau');
    await f.getByText("1 personne sans adresse e-mail, à convoquer autrement").waitFor();
    // Sans adresse : nommé dans le bandeau, absent de la liste
    assert.equal(await f.locator('.ant-table').getByText('DURAND Luc').count(), 0);
    await f.getByText('Présidente').waitFor();
    assert.match(await f.getByRole('button', { name: /^Envoyer/ }).textContent(), /^Envoyer$/);
  });

  await etape('assemblée générale : tous les membres, modèle rempli', async () => {
    const f = fenetre();
    await f.getByLabel('Réunion').click();
    await page.getByTitle('Assemblée générale ordinaire').click();
    await f.getByText('MARTIN Léo').waitFor();
    assert.ok(await f.getByRole('radio', { name: 'Tous les membres' }).isChecked());
    await f.getByLabel('Date').fill('15/01/2027');
    await f.getByLabel('Date').press('Tab');
    await f.getByLabel('Heure').fill('18:30');
    await f.getByLabel('Lieu').fill('salle des fêtes');
    await f.getByLabel('Ordre du jour').fill('1. Rapport moral\n2. Comptes');
    assert.equal(await f.getByLabel('Objet').inputValue(), "Convocation à l'assemblée générale ordinaire du 15/01/2027");
    const texte = await f.getByLabel('Texte').inputValue();
    assert.match(texte, /l'assemblée générale ordinaire de Club Essai qui se tiendra le vendredi 15 janvier 2027 à 18 h 30, salle des fêtes\./);
    assert.match(texte, /Ordre du jour :\n1\. Rapport moral/);
    await f.getByText('(adresse de MARTIN Anne)').waitFor();
    // Anne et Léo partagent une adresse : 2 adresses, un seul message groupé
    await f.getByRole('button', { name: 'Envoyer', exact: true }).waitFor();
  });

  await etape('texte retouché : gardé quand les informations changent', async () => {
    const f = fenetre();
    await f.getByLabel('Texte').fill('Bonjour,\n\nTexte à moi.');
    await f.getByLabel('Lieu').fill('mairie');
    assert.equal(await f.getByLabel('Texte').inputValue(), 'Bonjour,\n\nTexte à moi.');
    await f.getByRole('button', { name: "Refaire d'après les informations" }).click();
    assert.match(await f.getByLabel('Texte').inputValue(), /, mairie\./);
  });

  await etape('pièce jointe, envoi, avancement puis historique', async () => {
    const f = fenetre();
    await f.locator('input[type=file]').setInputFiles({ name: 'ordre du jour.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 essai') });
    await f.getByText('ordre du jour.pdf').waitFor();
    await f.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await page.getByRole('dialog', { name: 'Envoyer 1 message ?' }).getByRole('button', { name: 'Envoyer' }).click();
    await f.getByText('Envoi terminé : 1 message parti sur 1').waitFor({ timeout: 30000 });
    assert.deepEqual(recus.map((r) => r.rcpt), [['club@exemple.fr', 'anne@exemple.fr', 'eve@exemple.fr']]);
    assert.ok(recus[0].contenu.includes('ordre du jour.pdf'));
    await f.getByText('Convocations déjà envoyées pour ce mandat').waitFor();
    await f.getByRole('cell', { name: "Convocation à l'assemblée générale ordinaire du 15/01/2027" }).waitFor();
    await page.screenshot({ path: 'vues/convocation.png', fullPage: true });
  });

  await etape('aucune erreur de page', async () => assert.deepEqual(erreurs, []));
} finally {
  await nav.close();
  smtp.close();
}
