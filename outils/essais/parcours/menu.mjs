import { chromium } from 'playwright';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 700 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 300)));
await page.goto('http://localhost:5199');
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); if (!r.ok) throw new Error(c + r.status); }, [m, c, d]);
await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean-Christophe', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
// Depuis le 25/12/2026 : assistant de première ouverture écarté (il couvrirait les écrans)
await api('GET', '/assistant'); await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' }); await api('PUT', '/assistant', { Etat: 'ecarte' });
// Cas le plus chargé : toutes les rubriques et le bouton des post-it
const options = await page.evaluate(async () => (await fetch('/api/parametres/options')).json());
await api('PUT', '/parametres/options', { ...options, DevisActif: true, DonActif: true, BureauActif: true, PostItActifs: true, PostItAuDemarrage: false });
await page.reload();
await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
for (const l of [768, 1024, 1200, 1280, 1440, 1600, 1920]) {
  await page.setViewportSize({ width: l, height: 700 });
  await page.waitForTimeout(400);
  const visibles = await page.locator('.ant-layout-header .ant-menu-horizontal > .ant-menu-item:not(.ant-menu-overflow-item-rest)').evaluateAll((e) => e.filter((x) => x.offsetParent && getComputedStyle(x).opacity !== '0' && x.getBoundingClientRect().width > 0 && !x.hasAttribute('aria-hidden')).map((x) => x.textContent));
  const reste = await page.locator('.ant-menu-overflow-item-rest:not([aria-hidden="true"])').evaluateAll((e) => e.filter((x) => getComputedStyle(x).opacity !== '0' && x.getBoundingClientRect().width > 0).length);
  console.log(l, 'visibles', visibles.length, reste ? 'AVEC …' : 'sans …', visibles.join(','));
  await page.screenshot({ path: `vues/menu-${l}.png`, clip: { x: 0, y: 0, width: l, height: 70 } });
}
console.log('journal:', journal);
await nav.close();
