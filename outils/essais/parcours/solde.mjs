// Solde de départ de la caisse : saisi dans Paramètres, Facturation, affiché dans la caisse quels que soient les filtres.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const mouvement = (c) => ({ Recette: false, DateEmission: '2026-03-10', Description: 'Ballons', MontantTTC: 120, MontantTVA: 0, TypePaiement: 'CB', NumeroCheque: '', CodeImputation: 'MATERIEL', PieceNumero: '', CotisationSociale: false, ...c });
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  await api('POST', '/caisse', mouvement({ DateEmission: '2025-12-31', MontantTTC: 1000 }));
  await api('POST', '/caisse', mouvement({}));
  await api('POST', '/caisse', mouvement({ Recette: true, MontantTTC: 80.25, Description: 'Buvette' }));

  // Sans solde de départ : rien d'affiché
  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  await page.getByText('Buvette').waitFor();
  assert.equal(await page.getByText(/^Solde au/).count(), 0);
  ok('caisse sans solde de départ : pas de solde affiché');

  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Facturation' }).click();
  await page.getByText('Solde de départ de la caisse').waitFor();
  await page.getByLabel('Au début du').fill('01/01/2026');
  await page.getByLabel('Au début du').press('Enter');
  await page.getByLabel('Solde de départ', { exact: true }).fill('500,50');
  await page.getByRole('button', { name: /Enregistrer/ }).click();
  await page.getByText('Paramètres enregistrés').waitFor();
  const f = await api('GET', '/parametres/facturation');
  assert.equal(f.SoldeDepart, 500.5);
  assert.equal(f.DateSoldeDepart, '2026-01-01');
  await page.getByText('Solde de départ de la caisse').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'vues/solde-parametres.png' });
  ok('solde de départ saisi dans Paramètres, Facturation');

  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  const solde = page.getByRole('group', { name: 'Totaux TTC de la liste' });
  await solde.getByText(/^Solde au/).waitFor();
  const texte = (await solde.innerText()).replace(/\s+/g, ' ');
  assert.match(texte, /Solde au \d\d\/\d\d\/\d{4} 460,75/);
  // Filtre « Recettes » : le solde ne change pas
  await page.getByText('Recettes', { exact: true }).first().click();
  await page.waitForTimeout(500);
  assert.match((await solde.innerText()).replace(/\s+/g, ' '), /460,75/);
  await page.screenshot({ path: 'vues/solde-caisse.png' });
  ok('caisse : solde au jour 460,75 € (500,50 + 80,25 − 120), filtres sans effet');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/solde-echec.png', fullPage: true });
} finally {
  await nav.close();
}
