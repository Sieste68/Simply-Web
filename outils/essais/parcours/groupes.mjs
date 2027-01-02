// Groupes de membres et e-mail aux membres de la liste affichée (interface de développement, port 5199), faux serveur SMTP.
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
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const membre = async (corps, email) => { const m = await api('POST', '/membres', { Actif: true, ...corps }); if (email) await api('POST', `/membres/${m.PK_UUID}/contacts`, { Nature: 'Mail perso', Coordonnee: email, Principal: true }); return m.PK_UUID; };
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club Essai'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: 'club@exemple.fr', SIRET: '', APE: '' });
  await api('PUT', '/parametres/messagerie', { Hote: '127.0.0.1', Port: portSmtp, Utilisateur: 'asso', MotDePasse: 'mdp', Expediteur: 'club@exemple.fr', NomExpediteur: 'Club Essai' });
  const anne = await membre({ Nom: 'Martin', Prenom: 'Anne', Civilite: false }, 'anne@exemple.fr');
  await membre({ Nom: 'Martin', Prenom: 'Léo', Regroupement: anne });
  const luc = await membre({ Nom: 'Durand', Prenom: 'Luc' });
  const ines = await membre({ Nom: 'Petit', Prenom: 'Inès', Civilite: false }, 'ines@exemple.fr');
  // Adresses inventées : Lyon avant Amiens dans l'ordre des noms, l'inverse dans celui des villes
  await api('POST', `/membres/${luc}/adresses`, { Adresse1: '3 Rue Des Essais', Adresse2: '', CP: '69001', Ville: 'Lyon', Pays: 'France' });
  await api('POST', `/membres/${ines}/adresses`, { Adresse1: '8 Place Du Test', Adresse2: 'Bâtiment B', CP: '80000', Ville: 'Amiens', Pays: 'France' });
  await membre({ Nom: 'Bernard', Prenom: 'Zoé', Civilite: false }, 'zoe@exemple.fr');
  await page.reload();
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();

  // Groupes : création, ajout de la liste affichée (recherche « martin »), ajout par recherche, retrait
  await page.getByLabel('Rechercher un membre').fill('martin');
  await page.getByRole('button', { name: 'PETIT Inès' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Groupes', exact: true }).click();
  const fen = page.getByRole('dialog', { name: 'Groupes de membres' });
  await fen.getByRole('button', { name: 'Nouveau groupe' }).click();
  await page.getByLabel('Nom du groupe').fill('Chorale');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('Groupe créé').waitFor();
  await fen.getByText('Aucun membre dans ce groupe').waitFor();
  await fen.getByRole('button', { name: 'Ajouter la liste affichée (2)' }).click();
  await page.getByRole('tooltip').getByRole('button', { name: 'Ajouter' }).click();
  await page.getByText('2 membres ajoutés').waitFor();
  await fen.getByLabel('Membres à ajouter').fill('pet');
  await page.locator('.ant-select-item-option', { hasText: 'PETIT Inès' }).click();
  await fen.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByText('1 membre ajouté').waitFor();
  await fen.getByRole('row', { name: /MARTIN Léo/ }).getByRole('checkbox').check();
  await fen.getByRole('button', { name: 'Retirer du groupe (1)' }).click();
  await page.locator('.ant-popconfirm:visible').getByRole('button', { name: 'Retirer' }).click();
  await page.getByText('1 membre retiré du groupe').waitFor();
  assert.equal(await fen.getByRole('row', { name: /Chorale/ }).getByText('2').count(), 1);
  await page.screenshot({ path: 'vues/groupes.png' });
  await fen.getByRole('button', { name: 'Copier' }).click();
  await page.getByLabel('Nom du groupe').fill('Chorale 2027');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('Groupe copié').waitFor();
  await fen.getByRole('button', { name: 'Renommer' }).click();
  await page.getByLabel('Nom du groupe').fill('chorale');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText("Un groupe s'appelle déjà « chorale »").waitFor();
  await page.keyboard.press('Escape');
  await fen.getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('tooltip').getByRole('button', { name: 'Supprimer' }).click();
  await page.getByText('Groupe supprimé').waitFor();
  await fen.getByRole('button', { name: 'Fermer' }).last().click();
  ok('groupes : création, liste affichée ajoutée, ajout par recherche, retrait, copie, nom unique, suppression');

  // Colonnes de l'écran : choix gardé après rechargement, nom toujours en premier
  await page.getByLabel('Rechercher un membre').fill('');
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  const titres = async () => (await page.locator('.ant-table-thead th').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  assert.deepEqual(await titres(), ['Nom', 'État', 'Téléphone / e-mail', 'Ville', 'Rattachement']);
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  const col = page.getByRole('dialog', { name: 'Colonnes affichées' });
  const caseDe = (t) => col.getByRole('checkbox', { name: new RegExp(`^(\\d+\\. )?${t}$`) });
  await caseDe('Téléphone / e-mail').uncheck();
  await caseDe('Rattachement').uncheck();
  for (const t of ['Téléphone', 'E-mail', 'Groupes', 'Prénom']) await caseDe(t).check();
  await page.screenshot({ path: 'vues/colonnes-ecran.png' });
  await col.getByRole('button', { name: 'Appliquer' }).click();
  await col.waitFor({ state: 'hidden' });
  const attendu = ['Nom', 'État', 'Ville', 'Prénom', 'Téléphone', 'E-mail', 'Groupes'];
  assert.deepEqual(await titres(), attendu);
  await page.getByRole('row').filter({ hasText: 'MARTIN Anne' }).getByText('Chorale', { exact: true }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  assert.deepEqual(await titres(), attendu);
  await page.screenshot({ path: 'vues/colonnes-ecran-liste.png' });
  ok('colonnes de la liste : choix appliqué, groupes affichés, choix gardé');

  // Prospects : leurs propres colonnes et leur propre choix ; les membres gardent le leur
  const onglet = (n) => page.locator('.ant-segmented-item', { hasText: n }).first().click();
  await onglet('Prospects');
  await page.waitForFunction(() => [...document.querySelectorAll('.ant-table-thead th')].some((th) => th.textContent.trim() === 'Type de prospect'));
  assert.deepEqual(await titres(), ['Nom', 'État', 'Type de prospect', 'Téléphone / e-mail', 'Ville', 'Rattachement']);
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  assert.equal(await caseDe('Licence').count(), 0);
  assert.equal(await caseDe('Date de naissance').count(), 0);
  assert.equal(await caseDe('Associé à').count(), 0);
  await caseDe('SIRET').check();
  assert.equal(await caseDe('Payeur').count(), 1);
  await col.getByRole('button', { name: 'Appliquer' }).click();
  await col.waitFor({ state: 'hidden' });
  assert.ok((await titres()).includes('SIRET'));
  await onglet('Membres');
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  assert.deepEqual(await titres(), attendu);
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  assert.equal(await caseDe('Type de prospect').count(), 0);
  assert.equal(await caseDe('SIRET').count(), 0);
  assert.equal(await caseDe('Licence').count(), 1);
  await page.keyboard.press('Escape'); await col.waitFor({ state: 'hidden' });
  ok('prospects : colonnes et choix séparés des membres');

  // Colonne Adresse : rue, puis code postal et ville ; triée par la ville seule
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  await caseDe('Adresse').check();
  await col.getByRole('button', { name: 'Appliquer' }).click();
  await col.waitFor({ state: 'hidden' });
  const ligneInes = page.getByRole('row').filter({ hasText: 'PETIT Inès' });
  const cellule = ligneInes.locator('td').nth((await titres()).indexOf('Adresse'));
  assert.deepEqual((await cellule.locator('div').allInnerTexts()).map((t) => t.trim()), ['8 Place Du Test', 'Bâtiment B', '80000 Amiens']);
  await page.locator('.ant-table-thead th').filter({ hasText: /^Adresse$/ }).click();
  const noms = async () => (await page.locator('.ant-table-tbody tr.ant-table-row td:first-child').allInnerTexts()).map((t) => t.trim());
  const ordre = await noms();
  assert.ok(ordre.indexOf('PETIT Inès') < ordre.indexOf('DURAND Luc'), ordre.join(', '));
  await page.screenshot({ path: 'vues/colonne-adresse.png' });
  // Retour à l'état attendu par la suite : colonne retirée, tri d'origine
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  await caseDe('Adresse').uncheck();
  await col.getByRole('button', { name: 'Appliquer' }).click();
  await col.waitFor({ state: 'hidden' });
  await page.reload();
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  assert.deepEqual(await titres(), attendu);
  ok('colonne Adresse : code postal et ville, tri par ville');


  // Tri par un clic sur l'en-tête : Nom décroissant au second clic, puis E-mail (vides en dernier)
  const premiere = async () => (await page.locator('.ant-table-tbody tr.ant-table-row').first().locator('td').first().innerText()).trim();
  const entete = (t) => page.locator('.ant-table-thead th').filter({ hasText: new RegExp(`^${t}$`) });
  await entete('Nom').click();
  assert.equal(await premiere(), 'BERNARD Zoé');
  await entete('Nom').click();
  assert.equal(await premiere(), 'PETIT Inès');
  await entete('E-mail').click();
  assert.equal(await premiere(), 'MARTIN Anne');
  // Cases vides en dernier dans les deux sens (DURAND Luc n'a pas d'e-mail)
  const derniereLigne = async () => (await page.locator('.ant-table-tbody tr.ant-table-row').last().locator('td').first().innerText()).trim();
  assert.equal(await derniereLigne(), 'DURAND Luc');
  await entete('E-mail').click();
  assert.equal(await premiere(), 'BERNARD Zoé');
  assert.equal(await derniereLigne(), 'DURAND Luc');
  await entete('Prénom').click();
  await entete('Prénom').click();
  assert.equal(await premiere(), 'BERNARD Zoé');
  await page.screenshot({ path: 'vues/tri-membres.png' });
  await page.reload();
  // Souris écartée : l'infobulle du tri masquerait la suite
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  // Factures non payées (restes simulés) : le premier clic met le plus gros reste en tête
  const impayes = { 'DURAND Luc': { Nombre: 1, Reste: 30 }, 'PETIT Inès': { Nombre: 2, Reste: 120 } };
  const simuler = async (route) => { const r = await route.fetch(); const l = await r.json(); for (const m of l) m.Impayes = impayes[m.NomComplet] ?? null; await route.fulfill({ response: r, json: l }); };
  await page.route(/\/api\/membres\?/, simuler);
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  await caseDe('Factures non payées').check();
  await col.getByRole('button', { name: 'Appliquer' }).click();
  await col.waitFor({ state: 'hidden' });
  await page.reload();
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  await entete('Factures non payées').click();
  assert.equal(await premiere(), 'PETIT Inès');
  await entete('Factures non payées').click();
  assert.equal(await premiere(), 'DURAND Luc');
  // Fiches sans impayé en dernier dans les deux sens
  const derniere = async () => (await page.locator('.ant-table-tbody tr.ant-table-row').last().locator('td').first().innerText()).trim();
  assert.notEqual(await derniere(), 'PETIT Inès');
  await page.unroute(/\/api\/membres\?/, simuler);
  await page.reload();
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'MARTIN Anne' }).waitFor();
  ok('tri des colonnes par un clic sur l’en-tête');

  // Filtre par groupe
  await page.getByLabel('Rechercher un membre').fill('');
  await page.getByLabel('Groupe', { exact: true }).click();
  await page.locator('.ant-select-item-option', { hasText: 'Chorale (2)' }).click();
  await page.getByRole('button', { name: 'PETIT Inès' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'DURAND Luc' }).count(), 0);
  ok('liste des membres filtrée par groupe');

  // E-mail au groupe
  await page.getByRole('button', { name: 'E-mail', exact: true }).click();
  const pub = page.getByRole('dialog', { name: 'Envoyer un e-mail aux membres' });
  await pub.getByText('Destinataires : Membres, groupe « Chorale »').waitFor();
  await pub.getByText('MARTIN Anne').waitFor();
  assert.match(await pub.getByLabel('Texte').inputValue(), /Cordialement,\nClub Essai$/);
  await pub.getByLabel('Objet').fill('Répétition jeudi');
  await pub.getByLabel('Texte').fill('Bonjour,\nRépétition jeudi à 20 h.\nClub Essai');
  await pub.locator('input[type=file]').setInputFiles({ name: 'partition.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 essai') });
  // Un seul message : l'association en destinataire, les deux adresses en copie cachée
  await pub.getByText("1 message adressé à l'association (club@exemple.fr)", { exact: false }).waitFor();
  await pub.getByRole('button', { name: 'Envoyer', exact: true }).click();
  await page.getByRole('dialog', { name: 'Envoyer 1 message ?' }).getByRole('button', { name: 'Envoyer' }).click();
  await pub.getByText(/Envoi terminé : 1 message parti sur 1/).waitFor({ timeout: 30000 });
  assert.deepEqual(recus.map((r) => r.rcpt), [['club@exemple.fr', 'anne@exemple.fr', 'ines@exemple.fr']]);
  assert.ok(recus[0].contenu.includes('partition.pdf'));
  // L'historique n'est plus dans la fenêtre : il est dans le Suivi contact de chaque fiche
  assert.equal(await pub.getByText('Messages déjà envoyés').count(), 0);
  await page.screenshot({ path: 'vues/publipostage.png' });
  ok('e-mail au groupe : 1 message groupé en copie cachée, pièce jointe');

  // Groupes cochés dans la fenêtre : remplacent la liste affichée
  await pub.getByLabel('Groupes').click();
  await page.getByTitle('Chorale', { exact: true }).click();
  await page.keyboard.press('Escape');
  await pub.getByText('Destinataires : groupe « Chorale »').waitFor();
  await pub.getByRole('cell', { name: 'MARTIN Anne' }).waitFor();
  await page.screenshot({ path: 'vues/publipostage-groupes.png' });
  ok('e-mail : groupe coché dans la fenêtre');

  // Suivi contact de la fiche : l'e-mail reçu, texte au clic
  await pub.getByRole('button', { name: 'Fermer', exact: true }).first().click();
  await pub.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'MARTIN Anne' }).click();
  await page.getByRole('tab', { name: 'Suivi contact' }).click();
  await page.getByText('E-mails envoyés (1)').waitFor();
  const ligne = page.getByRole('row').filter({ hasText: 'Répétition jeudi' });
  await ligne.getByText('E-mail aux membres').waitFor();
  await ligne.getByText('anne@exemple.fr').waitFor();
  await ligne.click();
  await page.getByText('Répétition jeudi à 20 h.', { exact: false }).waitFor();
  await page.screenshot({ path: 'vues/suivi-emails.png' });
  ok('e-mail reçu visible dans le Suivi contact de la fiche');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 900));
  await page.screenshot({ path: 'vues/groupes-echec.png', fullPage: true });
} finally {
  await nav.close();
  smtp.close();
}
