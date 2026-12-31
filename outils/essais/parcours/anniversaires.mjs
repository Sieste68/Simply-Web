// Bandeau des anniversaires au-dessus de la liste des membres : prochain anniversaire, nom qui ouvre la fiche.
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
const date = (decalage, age) => { const d = new Date(); d.setDate(d.getDate() + decalage); return `${d.getFullYear() - age}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Léa', DatedeNaissance: date(3, 30) });
  await api('POST', '/membres', { Actif: true, Nom: 'Durand', Prenom: 'Luc', DatedeNaissance: date(10, 12) });
  await page.reload();
  const bandeau = page.getByRole('status', { name: 'Anniversaires' });
  await bandeau.getByText(/Prochain anniversaire dans 3 jours, [^:]+ :/).waitFor();
  await bandeau.getByText('(30 ans)').waitFor();
  await page.screenshot({ path: 'vues/anniversaires.png', clip: { x: 0, y: 0, width: 1440, height: 420 } });
  await bandeau.getByRole('button', { name: 'MARTIN Léa' }).click();
  await page.getByRole('dialog').getByText('MARTIN Léa').first().waitFor();
  ok('bandeau : prochain anniversaire dans 3 jours, âge, nom qui ouvre la fiche');
  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/anniversaires-echec.png', fullPage: true });
} finally {
  await nav.close();
}
