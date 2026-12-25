// Version : avis à la connexion d'un administrateur, onglet Paramètres, Version ; utilisateur simple. Docker, port 18080.
// L'installation se fait passer pour la 0.1.0 (SIMPLYASSO_VERSION dans simplyasso.env) : la 0.2.0 est publiée.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:18080';
const nav = await chromium.launch();
const contexte = () => nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
let page = await (await contexte()).newPage();
page.setDefaultTimeout(15000);
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/version-echec.png' }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const connecter = async (Initiales) => {
  await page.goto(base + '/');
  await page.getByLabel('Initiales').fill(Initiales);
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
const fiche = (Initiales, Administrateur) => ({ Initiales, Nom: 'Essai', Prenom: 'Eve', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!', Administrateur });
try {
  await etape('administrateur : avis à la connexion', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', fiche('AD'));
    await connecter('AD');
    await api('POST', '/utilisateurs', fiche('US', false));
    await page.getByText('Nouvelle version de Simply Asso Web : 0.2.0').waitFor();
    await page.getByText('Version installée : 0.1.0').waitFor();
    await page.screenshot({ path: 'vues/version-avis.png' });
  });
  await etape('avis : « Voir comment faire » ouvre Paramètres, Version', async () => {
    await page.getByRole('button', { name: 'Voir comment faire' }).click();
    await page.getByRole('tab', { name: 'Version', selected: true }).waitFor();
    await page.getByText('Simply Asso Web 0.1.0').waitFor();
    await page.getByText('Nouvelle version disponible : 0.2.0').waitFor();
    await page.getByText('Les données restent dans le dossier').waitFor();
    await page.locator('.ant-notification-notice').waitFor({ state: 'detached' });
    assert.deepEqual(await page.locator('.ant-menu-item-selected').allInnerTexts(), ['Paramètres']);
    await page.screenshot({ path: 'vues/version-onglet.png', fullPage: true });
  });
  await etape('avis une seule fois par session (rechargement)', async () => {
    await page.reload();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
    await page.waitForTimeout(2500);
    assert.equal(await page.getByText('Nouvelle version de Simply Asso Web').count(), 0);
  });
  await etape('« Rechercher une nouvelle version » relit le registre', async () => {
    const avant = await api('GET', '/version/nouvelle');
    await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
    await page.getByRole('tab', { name: 'Version' }).click();
    await page.getByRole('button', { name: 'Rechercher une nouvelle version' }).click();
    await page.waitForTimeout(1500);
    const apres = await api('GET', '/version/nouvelle');
    assert.ok(apres.VerifieeLe > avant.VerifieeLe, `${avant.VerifieeLe} -> ${apres.VerifieeLe}`);
  });
  await etape('utilisateur simple : version seule, pas d’avis', async () => {
    page = await (await contexte()).newPage();
    page.setDefaultTimeout(15000);
    await connecter('US');
    await page.waitForTimeout(2500);
    assert.equal(await page.getByText('Nouvelle version de Simply Asso Web').count(), 0);
    await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
    await page.getByRole('tab', { name: 'Version' }).click();
    await page.getByText('Simply Asso Web 0.1.0').waitFor();
    assert.equal(await page.getByText('Dernière version publiée').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Rechercher une nouvelle version' }).count(), 0);
  });
} finally {
  await nav.close();
}
