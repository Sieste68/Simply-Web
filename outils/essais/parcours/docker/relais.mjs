import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'https://localhost:18443';
const nav = await chromium.launch();
const ctx = await nav.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 800 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-relais-2026!', Confirmation: 'Secret-relais-2026!' });
  await page.reload();
  await page.getByLabel('Initiales').fill('JD');
  await page.getByLabel('Mot de passe').fill('Secret-relais-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
  assert.ok((await ctx.cookies()).some((c) => c.secure && c.httpOnly));
  console.log('OK    connexion par le relais HTTPS');
  const m = await api('POST', '/membres', { Actif: true, Nom: 'Relais', Prenom: 'Essai' });
  assert.ok(m.PK_UUID);
  console.log('OK    écriture par le relais (protection CSRF)');
  await page.screenshot({ path: 'vues/relais.png' });
} finally { await nav.close(); }
