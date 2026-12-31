// Colonnes au choix des factures, des activités et de la caisse : choix, ordre, impression (total des montants), export, choix gardé par liste.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const pdf = async (chemin) => { const p2 = await ctx.newPage(); await p2.goto(base + '/'); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc), { waitUntil: 'networkidle' }); await p2.pdf({ path: chemin, preferCSSPageSize: true }); await p2.close(); };
const choix = page.getByRole('dialog', { name: 'Colonnes à imprimer ou exporter' });
const fermer = () => choix.getByRole('button', { name: 'Fermer', exact: true }).last().click();
/** Ouvre la fenêtre, applique les cases, puis imprime ; rend les titres et le pied du tableau imprimé. */
const imprimerAvec = async (decocher, cocher) => {
  await page.getByRole('button', { name: 'Imprimer ou exporter au choix…' }).click();
  await choix.getByText(/colonnes? retenues?/).waitFor();
  for (const c of decocher) await choix.getByRole('checkbox', { name: new RegExp(`^(\\d+\\. )?${c}$`) }).uncheck();
  for (const c of cocher) await choix.getByRole('checkbox', { name: new RegExp(`^${c}$`) }).check();
  await page.evaluate(() => document.getElementById('impression')?.remove());
  await choix.getByRole('button', { name: 'Imprimer' }).click();
  const f = page.frameLocator('#impression');
  await f.locator('thead th').first().waitFor({ state: 'attached' });
  return { titres: await f.locator('thead th').allInnerTexts(), pied: (await f.locator('tfoot th').allInnerTexts()).map((t) => t.replace(/[\u00a0\u202f]/g, ' ')), titre: await f.locator('h1').innerText() };
};
const exporter = async () => {
  const [d] = await Promise.all([page.waitForEvent('download'), choix.getByRole('button', { name: 'Exporter' }).click()]);
  return readFileSync(await d.path(), 'utf8').replace(/^\uFEFF/, '').split('\r\n');
};
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await api('POST', '/connexion', { Initiales: 'AD', MotDePasse: 'Secret-essai-2026!' });
  await api('GET', '/assistant');
  await api('PUT', '/parametres/association', { Nom: 'Club', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' });
  await api('PUT', '/assistant', { Etat: 'ecarte' });
  await api('POST', '/activites', { Code: 'YOGA', Description: 'Cours De Yoga', Tarif: 30, TauxTVA: 20, Prestation: true, Duree: 1 });
  await api('POST', '/activites', { Code: 'STAGE', Description: 'Stage', Tarif: 120.5, TauxTVA: 20, Prestation: false, DateDebut: '2030-01-10', DateFin: '2030-01-12', Duree: 1 });
  const m = await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Léa' });
  const ligne = { CodeActivite: 'YOGA', Description: 'Cours De Yoga', Quantite: 2, MontantHT: 30, TauxTVA: 20, MotifTVA: '' };
  await api('POST', '/factures', { MembreUUID: m.PK_UUID, Type: 380, Lignes: [ligne], Remise: 0, RemiseCalculee: 0, Remarque: '' });
  const mouvement = (c) => ({ Recette: true, DateEmission: '2026-03-10', Description: 'Buvette', MontantTTC: 80.25, MontantTVA: 0, TypePaiement: 'Espèce', NumeroCheque: '', CodeImputation: 'BUVETTE', PieceNumero: 'P1', CotisationSociale: false, ...c });
  await api('POST', '/caisse', mouvement({}));
  await api('POST', '/caisse', mouvement({ Recette: false, Description: 'Ballons', MontantTTC: 120, CodeImputation: 'MATERIEL', PieceNumero: 'P2', TypePaiement: 'CB' }));
  await page.reload();

  // Factures
  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await page.getByRole('cell', { name: 'MARTIN Léa' }).waitFor();
  let r = await imprimerAvec(['État', 'Reste à payer'], ['Type']);
  assert.deepEqual(r.titres, ['Numéro', 'Client', 'Date', 'Total HT', 'TVA', 'Total TTC', 'Type']);
  assert.deepEqual(r.pied, ['Total', '', '', '60,00 €', '12,00 €', '72,00 €', '']);
  assert.equal(r.titre, 'Liste des factures : Toutes');
  await pdf('vues/colonnes-factures.pdf');
  await fermer();
  await page.getByRole('button', { name: 'Imprimer ou exporter au choix…' }).click();
  await choix.getByText('7 colonnes retenues (paysage)').waitFor();
  let csv = await exporter();
  assert.equal(csv[0], '"Numéro";"Client";"Date";"Total HT";"TVA";"Total TTC";"Type"');
  assert.match(csv[1], /^"";"MARTIN Léa";"\d\d\/\d\d\/\d{4}";60,00 €;12,00 €;72,00 €;"Facture"$/);
  await fermer();
  ok('factures : colonnes choisies, total des montants imprimé, export, choix gardé');

  // Activités
  await page.getByRole('menuitem', { name: 'Activités' }).click();
  await page.getByRole('cell', { name: 'STAGE', exact: true }).waitFor();
  r = await imprimerAvec(['Période', 'TVA', 'Inscrits / fournies'], ['Date de début', 'Quantité']);
  assert.deepEqual(r.titres, ['Code', 'Description', 'Tarif HT', 'Date de début', 'Quantité']);
  assert.deepEqual(r.pied, ['Total', '', '150,50 €', '', '']);
  await fermer();
  ok('activités : colonnes choisies, impression');

  // Caisse : défaut, Recette et Dépense séparées, totaux
  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  await page.getByText('Buvette', { exact: true }).waitFor();
  r = await imprimerAvec(['N° de pièce'], ['Total TTC']);
  assert.deepEqual(r.titres, ['Date', 'Description', 'Recette TTC', 'Dépense TTC', 'Paiement', 'Imputation', 'Total TTC']);
  assert.deepEqual(r.pied, ['Total', '', '80,25 €', '120,00 €', '', '', '-39,75 €']);
  await pdf('vues/colonnes-caisse.pdf');
  await fermer();
  ok('caisse : recettes et dépenses à part, total signé');

  // Caisse à l'écran : Description grisée (justificatifs), totaux sous les colonnes choisies
  const entetes = async () => (await page.locator('.ant-table-thead th').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  assert.deepEqual(await entetes(), ['Date', 'Sens', 'Description', 'Imputation', 'HT', 'TVA', 'TTC', 'Actions']);
  await page.getByRole('button', { name: 'Colonnes', exact: true }).click();
  const ecran = page.getByRole('dialog', { name: 'Colonnes affichées' });
  const caseDe = (t) => ecran.getByRole('checkbox', { name: new RegExp(`^(\\d+\\. )?${t}$`) });
  assert.equal(await caseDe('Description').isDisabled(), true);
  await caseDe('HT').uncheck();
  await caseDe('Sens').uncheck();
  await ecran.getByRole('button', { name: 'Descendre Description' }).click();
  await ecran.getByRole('button', { name: 'Appliquer' }).click();
  await ecran.waitFor({ state: 'hidden' });
  assert.deepEqual(await entetes(), ['Date', 'Imputation', 'Description', 'TVA', 'TTC', 'Actions']);
  const pied = (await page.locator('.ant-table-summary td').allInnerTexts()).map((t) => t.replace(/[\u00a0\u202f]/g, ' ').trim());
  assert.deepEqual(pied, ['Résultat de la liste', '', '', '0,00 €', '-39,75 €', '']);
  await page.screenshot({ path: 'vues/colonnes-ecran-caisse.png' });
  // Tri par montant TTC : la dépense (négative) d'abord
  const premiereDesc = async () => (await page.locator('.ant-table-tbody tr.ant-table-row').first().innerText());
  await page.locator('.ant-table-thead th').filter({ hasText: /^TTC$/ }).click();
  assert.match(await premiereDesc(), /Ballons/);
  await page.locator('.ant-table-thead th').filter({ hasText: /^TTC$/ }).click();
  assert.match(await premiereDesc(), /Buvette/);
  await page.reload();
  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  await page.getByText('Buvette', { exact: true }).waitFor();
  assert.deepEqual(await entetes(), ['Date', 'Imputation', 'Description', 'TVA', 'TTC', 'Actions']);
  ok('caisse à l\'écran : colonnes choisies, description gardée, totaux alignés, choix gardé');

  // Choix gardés par liste
  const prefs = await Promise.all(['factures', 'activites', 'caisse', 'membres'].map((l) => api('GET', `/preferences/colonnes/${l}`)));
  assert.deepEqual(prefs.map((p) => p.Colonnes?.length ?? null), [7, 5, 7, null]);
  ok('choix gardés séparément pour chaque liste');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 1500).replace(/\s+/g, ' '));
  await page.screenshot({ path: 'vues/colonnes-echec.png', fullPage: true });
} finally {
  await nav.close();
}
