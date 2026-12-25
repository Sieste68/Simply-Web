import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(10000);
try {
  await page.goto('http://localhost:18080/');
  await page.getByLabel('Initiales').fill('JD');
  await page.getByLabel('Mot de passe').fill('Secret-csp-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
  await page.getByText('Options', { exact: true }).first().click();
  await page.getByText('Gestion des devis').waitFor();
  assert.equal(await page.getByText(/Post-it/).count(), 0, 'Post-it encore visible');
  const reponse = page.waitForResponse((r) => r.url().endsWith('/api/parametres/options') && r.request().method() === 'PUT');
  await page.getByRole('button', { name: /enregistrer/i }).click();
  const r = await reponse;
  assert.equal(r.status(), 200, await r.text());
  assert.equal(JSON.parse(r.request().postData()).PostItDelaiJours, 30);
  await page.screenshot({ path: 'vues/options.png' });
  console.log('OK    options sans Post-it, enregistrement conserve les réglages');
} finally { await nav.close(); }
