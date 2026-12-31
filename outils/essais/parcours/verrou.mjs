// Verrou des fiches : fiche ouverte par un autre onglet, consultable mais pas modifiable ; Forcer ; libération à la fermeture.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const AUTRE = 'autre-onglet-12345678';
// Demande faite « depuis un autre onglet » (son propre jeton X-Onglet)
const api = (m, c, d, onglet) => page.evaluate(async ([m, c, d, onglet]) => {
  const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json', ...(onglet ? { 'X-Onglet': onglet } : {}) }, body: d && JSON.stringify(d) });
  const t = await r.text(); return { statut: r.status, corps: t && JSON.parse(t) };
}, [m, c, d, onglet]);
const ok = (t) => console.log('OK    ' + t);
let echec = false;
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
  await api('GET', '/assistant');
  await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' });
  await api('PUT', '/assistant', { Etat: 'ecarte' });
  const id = (await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Lucie', Civilite: false })).corps.PK_UUID;
  await page.reload();

  // Un autre onglet tient la fiche
  const pris = await api('POST', '/verrous', { Table: 'Membres', Id: id }, AUTRE);
  assert.equal(pris.corps?.Libre, true, JSON.stringify(pris) + ' ' + id);
  await page.getByRole('button', { name: 'MARTIN Lucie' }).click();
  const fiche = page.locator('.ant-drawer');
  await fiche.getByText(/^Fiche en cours de modification par Anne ADMIN depuis \d\d:\d\d$/).waitFor();
  assert.ok(await fiche.getByLabel('Prénom').isDisabled());
  assert.equal(await fiche.getByRole('button', { name: 'Supprimer' }).count(), 0);
  await page.screenshot({ path: 'vues/verrou-occupe.png' });
  ok('fiche ouverte ailleurs : bandeau, lecture seule');

  // Recharger tant qu'elle est tenue : rien ne change
  await fiche.getByRole('button', { name: 'Recharger' }).click();
  await page.waitForTimeout(500);
  assert.ok(await fiche.getByLabel('Prénom').isDisabled());

  // Forcer (administrateur) : libérée et modifiable ici ; l'autre onglet ne peut plus enregistrer
  await fiche.getByRole('button', { name: 'Forcer' }).click();
  await page.getByRole('dialog', { name: 'Libérer cette fiche ?' }).getByRole('button', { name: 'Libérer et modifier' }).click();
  await page.getByText('Fiche rechargée : vous pouvez la modifier').waitFor();
  assert.equal(await fiche.getByText(/Fiche en cours de modification/).count(), 0);
  assert.equal(await fiche.getByLabel('Prénom').isDisabled(), false);
  assert.equal((await api('PATCH', `/membres/${id}`, { Prenom: 'Autre' }, AUTRE)).statut, 409);
  await fiche.getByLabel('Prénom').fill('Lucienne');
  await fiche.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('MARTIN Lucienne : fiche enregistrée').waitFor();
  ok('Forcer : fiche reprise, enregistrement ici, refusé à l’autre onglet');

  // Fermée : libre pour l'autre onglet
  await page.keyboard.press('Escape');
  await fiche.waitFor({ state: 'hidden' });
  await page.waitForTimeout(500);
  assert.equal((await api('POST', '/verrous', { Table: 'Membres', Id: id }, AUTRE)).corps.Libre, true);
  ok('fiche fermée : verrou libéré');

  // Activité et facture tenues par un autre onglet : fenêtres en lecture seule
  const activite = (await api('POST', '/activites', { Code: 'VERROU', Description: 'Essai', Tarif: 10, TauxTVA: 0, Prestation: true, DateDebut: null, DateFin: null, Duree: 1, CotisationRecu: false })).corps;
  assert.ok(activite.PK_UUID, JSON.stringify(activite));
  await api('POST', '/verrous', { Table: 'Activites', Id: activite.PK_UUID }, AUTRE);
  await page.getByRole('menuitem', { name: 'Activités' }).click();
  await page.getByRole('row', { name: /VERROU/ }).getByRole('button', { name: 'Modifier' }).click();
  const modale = page.getByRole('dialog', { name: "Modifier l'activité" });
  await modale.getByText(/^Fiche en cours de modification par Anne ADMIN/).waitFor();
  assert.ok(await modale.getByLabel('Description').isDisabled());
  assert.ok(await modale.getByRole('button', { name: /Enregistrer/ }).isDisabled());
  await page.screenshot({ path: 'vues/verrou-activite.png' });
  await page.keyboard.press('Escape');
  ok('activité ouverte ailleurs : lecture seule');

  const facture = (await api('POST', '/factures', { MembreUUID: id, Type: 380, Lignes: [{ CodeActivite: '', Description: 'Livre', Quantite: 1, MontantHT: 10, TauxTVA: 0 }], Remise: 0, RemiseCalculee: 0, Remarque: '' })).corps;
  assert.ok(facture.PK_UUID, JSON.stringify(facture));
  await api('POST', '/verrous', { Table: 'Factures', Id: facture.PK_UUID }, AUTRE);
  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await page.getByRole('button', { name: 'Modifier' }).first().click();
  const tiroir = page.locator('.ant-drawer');
  await tiroir.getByText(/^Fiche en cours de modification par Anne ADMIN/).waitFor();
  assert.ok(await tiroir.getByLabel('Remarque').isDisabled());
  await page.screenshot({ path: 'vues/verrou-facture.png' });
  ok('facture ouverte ailleurs : lecture seule');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  echec = true;
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 900));
  await page.screenshot({ path: 'vues/verrou-echec.png', fullPage: true });
} finally {
  await nav.close();
}
process.exit(echec ? 1 : 0);
