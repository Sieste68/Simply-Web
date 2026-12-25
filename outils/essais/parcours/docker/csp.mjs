// Contrôle des règles de contenu (CSP) sur l'interface servie par l'image Docker d'essai.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const port = process.argv[2] ?? '18080';
const base = `http://localhost:${port}`;
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
// Toute violation de règle est notée dans la page
await ctx.addInitScript(() => {
  window.__violations = [];
  document.addEventListener('securitypolicyviolation', (e) => window.__violations.push(`${e.violatedDirective} ${e.blockedURI}`));
});
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const journal = [];
page.on('console', (m) => m.type() === 'error' && journal.push(m.text().slice(0, 200)));
const violations = () => page.evaluate(() => window.__violations.splice(0));
const etape = async (nom, f) => {
  try { await f(); const v = await violations(); assert.deepEqual(v, [], 'violations : ' + v.join(' | ')); console.log('OK   ', nom); }
  catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 800)); await page.screenshot({ path: 'vues/csp-echec.png' }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
try {
  await etape('en-têtes de la page et des données', async () => {
    const r = await page.goto(base + '/');
    const h = r.headers();
    assert.match(h['content-security-policy'], /script-src 'self'/);
    assert.equal(h['x-frame-options'], 'SAMEORIGIN');
    assert.equal(h['strict-transport-security'], undefined);
    const a = await page.evaluate(async () => { const r = await fetch('/api/premier-utilisateur'); return [r.headers.get('cache-control'), r.headers.get('content-security-policy')]; });
    assert.deepEqual(a, ['no-store', "frame-ancestors 'self'"]);
  });
  await etape('premier utilisateur et connexion', async () => {
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-csp-2026!', Confirmation: 'Secret-csp-2026!' });
    await page.reload();
    await page.getByLabel('Initiales').fill('JD');
    await page.getByLabel('Mot de passe').fill('Secret-csp-2026!');
    await page.getByRole('button', { name: /connecter/i }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
  });
  await etape('chaque rubrique du menu', async () => {
    const noms = await page.getByRole('menuitem').allInnerTexts();
    for (const nom of noms.map((n) => n.trim()).filter(Boolean)) {
      await page.getByRole('menuitem', { name: nom, exact: true }).first().click();
      await page.waitForTimeout(600);
    }
    console.log('      rubriques :', noms.join(', '));
  });
  await etape('services d’adresses et carte (autorisés)', async () => {
    const r = await page.evaluate(async () => {
      const essai = async (u) => { try { return (await fetch(u)).status; } catch (e) { return 'erreur ' + e.message; } };
      return [await essai('https://geo.api.gouv.fr/communes?codePostal=67000&fields=nom'), await essai('https://data.geopf.fr/geocodage/search?q=1+rue+de+la+paix+paris&limit=1')];
    });
    console.log('      services :', r.join(', '));
    await page.evaluate(() => new Promise((ok) => { const f = document.createElement('iframe'); f.src = 'https://www.openstreetmap.org/export/embed.html?bbox=7.7,48.5,7.8,48.6&layer=mapnik'; f.onload = ok; f.onerror = ok; document.body.append(f); setTimeout(ok, 5000); }));
  });
  await etape('cadre d’impression (styles en ligne) et aperçu du serveur', async () => {
    await page.evaluate(() => new Promise((ok) => { const f = document.createElement('iframe'); f.srcdoc = '<html><head><style>p{color:red}</style></head><body><p style="margin:0">x</p></body></html>'; f.onload = ok; document.body.append(f); }));
    await page.evaluate(() => new Promise((ok) => { const f = document.createElement('iframe'); f.src = '/api/premier-utilisateur'; f.onload = ok; document.body.append(f); }));
  });
  await etape('refus attendus : script et service inconnus', async () => {
    await page.evaluate(async () => { const s = document.createElement('script'); s.src = 'https://exemple.invalid/x.js'; document.body.append(s); try { await fetch('https://exemple.com/'); } catch {} });
    await page.waitForTimeout(300);
    const v = await violations();
    assert.ok(v.some((x) => x.startsWith('script-src')), 'script refusé : ' + v);
    assert.ok(v.some((x) => x.startsWith('connect-src')), 'service refusé : ' + v);
  });
  await etape('Paramètres : chaque onglet', async () => {
    await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
    const onglets = page.locator('.ant-tabs-tab, .ant-menu-item').filter({ visible: true });
    const n = await onglets.count();
    for (let i = 0; i < n; i++) { await onglets.nth(i).click({ trial: false }).catch(() => {}); await page.waitForTimeout(300); }
    console.log('      onglets ou entrées essayés :', n);
    await page.screenshot({ path: 'vues/csp-parametres.png' });
  });
} finally {
  console.log('journal:', journal.filter((t) => !/Failed to load resource|exemple/.test(t)));
  await nav.close();
}
