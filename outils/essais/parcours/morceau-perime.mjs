// Interface découpée : un morceau absent (onglet resté ouvert pendant une mise à jour) recharge la page une fois.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await api('PUT', '/assistant', { Etat: 'ecarte' }).catch(() => {});
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' });
  await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' });
  // Premier essai de chargement de la caisse refusé, comme un fichier disparu
  let refus = 0;
  await page.route(/ListeCaisse/, (route) => { if (refus++ === 0) return route.fulfill({ status: 404, body: '' }); return route.continue(); });
  let recharges = 0;
  page.on('load', () => recharges++);
  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  await page.waitForEvent('load');
  assert.equal(refus, 1);
  ok('morceau absent : page rechargée');
  await page.getByRole('menuitem', { name: 'Caisse' }).click();
  await page.getByRole('heading', { name: 'Caisse' }).waitFor();
  assert.equal(recharges, 1);
  ok('après rechargement : la caisse s’ouvre, un seul rechargement');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/morceau-echec.png', fullPage: true });
} finally {
  await nav.close();
}
