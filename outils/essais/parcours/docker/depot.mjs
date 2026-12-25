// Glisser-déposer de plusieurs fichiers : nombre d'envois réels (documents d'un mandat). Docker, port 18080.
import { chromium } from 'playwright';
const base = 'http://localhost:18080';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
await page.goto(base + '/');
const deja = await page.getByText('Premier utilisateur', { exact: true }).isVisible().catch(() => false);
await page.waitForTimeout(1000);
if (await page.getByText('Premier utilisateur', { exact: true }).count()) {
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
}
await page.goto(base + '/');
await page.getByLabel('Initiales').fill('AD');
await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
await page.getByRole('button', { name: /connecter/i }).click();
await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
const mandats = await api('GET', '/bureau');
if (!mandats.length) await api('POST', '/bureau', { DateDebut: '2026-01-01' });
await page.getByRole('menuitem', { name: 'Bureau' }).click();
await page.waitForTimeout(1500); await page.screenshot({ path: 'vues/depot-bureau.png' }); await page.getByRole('row').getByRole('button', { name: 'Ouvrir' }).first().click();
await page.getByText('glissez-les ici').waitFor();
let envois = 0;
page.on('request', (r) => r.method() === 'POST' && /\/documents$/.test(r.url()) && envois++);
const deposer = async (cible, noms) => {
  const dt = await page.evaluateHandle((noms) => {
    const dt = new DataTransfer();
    for (const n of noms) dt.items.add(new File(['bonjour ' + n], n, { type: 'text/plain' }));
    return dt;
  }, noms);
  for (const t of ['dragenter', 'dragover', 'drop']) await cible.dispatchEvent(t, { dataTransfer: dt });
};
const zone = page.locator('.ant-upload-drag').last();
envois = 0;
await deposer(zone.getByText('glissez-les ici'), ['a.txt', 'b.txt']);
await page.waitForTimeout(2500);
console.log('dépôt sur le texte : 2 fichiers ->', envois, 'envois');
envois = 0;
await deposer(zone.locator('button', { hasText: 'Choisir des fichiers' }), ['c.txt', 'd.txt']);
await page.waitForTimeout(2500);
console.log('dépôt sur le bouton : 2 fichiers ->', envois, 'envois');
envois = 0;
await deposer(zone.getByText('glissez-les ici'), ['e.txt']);
await page.waitForTimeout(2000);
console.log('dépôt sur le texte : 1 fichier ->', envois, 'envois');
envois = 0;
await zone.locator('input[type=file]').last().setInputFiles([{ name: 'f.txt', mimeType: 'text/plain', buffer: Buffer.from('f') }, { name: 'g.txt', mimeType: 'text/plain', buffer: Buffer.from('g') }]);
await page.waitForTimeout(2500);
console.log('choix par le bouton : 2 fichiers ->', envois, 'envois');
envois = 0;
await zone.locator('input[type=file]').last().setInputFiles([{ name: 'f.txt', mimeType: 'text/plain', buffer: Buffer.from('f') }]);
await page.waitForTimeout(2000);
console.log('même nom choisi de nouveau : 1 fichier ->', envois, 'envois');
console.log('documents :', (await api('GET', '/bureau/' + (await api('GET', '/bureau'))[0].PK_UUID + '/documents')).map((d) => d.Nom + (d.Extension ?? '')).join(', '));
await nav.close();
