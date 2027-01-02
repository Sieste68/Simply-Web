// Effacer la date de fin d'un mandat, enregistrer, rouvrir : la date doit rester vide.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const requetes = [];
page.on('request', (r) => { if (r.method() === 'PUT') requetes.push(r.postData()); });
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor(); { const assistant = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await assistant.getByRole('button', { name: 'Commencer' }).click(); await assistant.getByLabel("Nom de l'association").fill('Association d’essai'); await assistant.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await assistant.getByRole('button', { name: 'Ne plus afficher' }).click(); await assistant.waitFor({ state: 'hidden' }); }
  const id = (await api('POST', '/bureau', { DateDebut: '2023-06-10', DateFin: '2025-06-14', DateAG: '2023-06-10' })).PK_UUID;
  await page.getByRole('menuitem', { name: 'Bureau' }).click();
  await page.getByRole('row').filter({ hasText: '10/06/2023' }).getByRole('button', { name: 'Ouvrir' }).click();
  const f = page.getByRole('dialog').filter({ hasText: 'Dirigeants' });
  await f.waitFor();
  const fin = f.getByLabel('Fin du mandat');
  for (let i = 0; i < 50 && !(await fin.inputValue()); i++) await page.waitForTimeout(100);
  console.log('avant=', await fin.inputValue());
  // Effacement au clavier, comme un utilisateur
  await fin.click(); await fin.press('ControlOrMeta+a'); await fin.press('Backspace'); await fin.press('Tab');
  console.log('apres-effacement=', JSON.stringify(await fin.inputValue()));
  await f.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('Mandat enregistré').waitFor();
  console.log('corps-PUT=', requetes.at(-1));
  console.log('serveur=', (await api('GET', `/bureau/${id}`)).DateFin);
  await f.getByRole('button', { name: 'Fermer' }).last().click();
  await page.getByRole('row').filter({ hasText: '10/06/2023' }).getByRole('button', { name: 'Ouvrir' }).click();
  await f.waitFor(); await page.waitForTimeout(800);
  console.log('reouverture=', JSON.stringify(await fin.inputValue()));
  // Effacement par la croix
  // Fenêtre fermée d'abord : elle tient le verrou du mandat
  await f.getByRole('button', { name: 'Fermer' }).last().click();
  await page.waitForTimeout(300);
  await api('PUT', `/bureau/${id}`, { DateDebut: '2023-06-10', DateFin: '2025-06-14', DateAG: '2023-06-10' });
  await page.getByRole('row').filter({ hasText: '10/06/2023' }).getByRole('button', { name: 'Ouvrir' }).click();
  await f.waitFor(); await page.waitForTimeout(800);
  await fin.hover(); await f.locator('.ant-picker-clear').nth(1).click({ force: true });
  console.log('croix-apres=', JSON.stringify(await fin.inputValue()));
  await f.getByRole('button', { name: 'Enregistrer' }).click();
  await page.waitForTimeout(800);
  console.log('corps-PUT2=', requetes.at(-1));
  console.log('serveur2=', (await api('GET', `/bureau/${id}`)).DateFin);
} catch (e) { process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600)); await page.screenshot({ path: 'vues/datefin-echec.png' }); }
finally { await nav.close(); }
