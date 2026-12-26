// Guide d'utilisation : lien de l'écran de connexion (sans être connecté), bouton de Paramètres, Version, bouton « ? » de chaque rubrique, pages et liens entre elles.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
/** Clique sur un lien qui ouvre un nouvel onglet ; rend l'onglet chargé. */
const ouvrir = async (lien) => { const [p] = await Promise.all([ctx.waitForEvent('page'), lien.click()]); await p.waitForLoadState(); return p; };
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  let guide = await ouvrir(page.getByRole('link', { name: /Guide d.utilisation/ }));
  assert.match(guide.url(), /\/guide\/index\.html$/);
  await guide.getByRole('heading', { name: "Guide d'utilisation", level: 1 }).waitFor();
  await guide.screenshot({ path: 'vues/guide-sommaire.png' });
  await guide.close();
  ok('lien du guide sur l’écran du premier utilisateur, sans être connecté');

  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.reload();
  await page.getByRole('heading', { name: 'Connexion' }).waitFor();
  assert.equal(await page.getByRole('link', { name: /Guide d.utilisation/ }).count(), 1);
  ok('lien du guide sur l’écran de connexion');

  await api('POST', '/connexion', { Initiales: 'AD', MotDePasse: 'Secret-essai-2026!' });
  await api('GET', '/assistant');
  await api('PUT', '/parametres/association', { Nom: 'Club', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' });
  await api('PUT', '/assistant', { Etat: 'ecarte' });
  await page.reload();
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Version' }).click();
  guide = await ouvrir(page.getByRole('link', { name: /Guide d.utilisation/ }));
  assert.match(guide.url(), /\/api\/guide-complet\/index\.html$/);
  await guide.getByText('édition administrateur').first().waitFor();
  await guide.getByRole('link', { name: 'Membres', exact: true }).first().click();
  await guide.getByRole('heading', { name: 'Membres', level: 1 }).waitFor();
  // Ancre interne et lien vers une autre page
  await guide.getByRole('link', { name: 'Rattacher des fiches' }).first().click();
  assert.match(guide.url(), /membres\.html#rattacher-des-fiches$/);
  await guide.getByRole('link', { name: 'Démarrer', exact: true }).first().click();
  await guide.getByRole('heading', { name: 'Démarrer', level: 1 }).waitFor();
  await guide.getByRole('link', { name: "guide d'installation" }).first().click();
  await guide.getByRole('heading', { name: 'Installer Simply Asso Web', level: 1 }).waitFor();
  await guide.close();
  ok('bouton « Guide d’utilisation » de Paramètres, Version ; pages, ancres et liens entre pages');

  // Bouton « ? » : page du guide de la rubrique affichée
  const aide = page.getByRole('link', { name: 'Aide sur cette rubrique' });
  for (const [rubrique, adresse, titre] of [
    ['Membres', /\/api\/guide-complet\/membres\.html$/, 'Membres'],
    ['Activités', /\/api\/guide-complet\/activites\.html$/, 'Activités'],
    ['Factures', /\/api\/guide-complet\/factures\.html$/, 'Factures'],
    ['Caisse', /\/api\/guide-complet\/caisse\.html$/, 'Caisse'],
    ['Utilisateurs', /\/api\/guide-complet\/parametres\.html#utilisateurs$/, 'Paramètres et utilisateurs'],
    ['Paramètres', /\/api\/guide-complet\/parametres\.html$/, 'Paramètres et utilisateurs'],
  ]) {
    await page.getByRole('menuitem', { name: rubrique }).click();
    guide = await ouvrir(aide);
    assert.match(guide.url(), adresse);
    await guide.getByRole('heading', { name: titre, level: 1 }).waitFor();
    await guide.close();
  }
  ok('administrateur : bouton « ? » vers l’édition complète du guide, page de chaque rubrique');

  // Écran moyen (1 280 px) : toutes les rubriques tiennent encore, sans « … »
  // Toutes les options qui ajoutent une rubrique (Devis, Dons, Bureau) et les post-it
  await api('PUT', '/parametres/options', { ...(await api('GET', '/parametres/options')), DevisActif: true, DonActif: true, BureauActif: true, PostItActifs: true, PostItAuDemarrage: false });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  await page.getByRole('menuitem', { name: 'Bureau' }).waitFor();
  for (const r of ['Membres', 'Activités', 'Devis', 'Factures', 'Caisse', 'Dons', 'Bureau', 'Utilisateurs', 'Paramètres']) {
    assert.ok(await page.getByRole('menuitem', { name: r }).isVisible(), r + ' visible');
  }
  assert.equal(await page.locator('.ant-menu-overflow-item-rest').filter({ visible: true }).count(), 0);
  assert.ok(await aide.isVisible());
  await page.screenshot({ path: 'vues/guide-aide-1280.png' });
  ok('écran de 1 280 px : menu entier avec le bouton « ? »');

  // Utilisateur simple : édition utilisateur, sans rien de réservé ; l'édition complète lui est refusée
  await api('POST', '/utilisateurs', { Initiales: 'US', Nom: 'Simple', Prenom: 'Paul', Email: 'p@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  const ctx2 = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
  const page2 = await ctx2.newPage();
  page2.on('pageerror', (e) => erreurs.push(e.message));
  await page2.goto(base + '/');
  await page2.evaluate(async () => { const r = await fetch('/api/connexion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Initiales: 'US', MotDePasse: 'Secret-essai-2026!' }) }); if (!r.ok) throw new Error('connexion ' + r.status); });
  await page2.reload();
  await page2.getByRole('menuitem', { name: 'Membres' }).waitFor();
  const aide2 = page2.getByRole('link', { name: 'Aide sur cette rubrique' });
  for (const [rubrique, adresse] of [['Membres', /\/guide\/membres\.html$/], ['Paramètres', /\/guide\/parametres\.html$/]]) {
    await page2.getByRole('menuitem', { name: rubrique }).click();
    const [g] = await Promise.all([ctx2.waitForEvent('page'), aide2.click()]); await g.waitForLoadState();
    assert.match(g.url(), adresse);
    if (rubrique === 'Paramètres') {
      await g.getByRole('heading', { name: 'Contrôle des sceaux', level: 2 }).waitFor();
      for (const titre of ['Messagerie', 'Sauvegardes', 'Facturation', 'Qui modifie quoi']) assert.equal(await g.getByRole('heading', { name: titre, exact: true }).count(), 0, titre + ' absent');
      assert.equal(await g.getByText('édition administrateur').count(), 0);
      assert.equal(await g.getByRole('link', { name: 'Installation', exact: true }).count(), 0, 'pas de page Installation');
    }
    await g.close();
  }
  await page2.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page2.getByRole('tab', { name: 'Version' }).click();
  assert.match(await page2.getByRole('link', { name: /Guide d.utilisation/ }).getAttribute('href'), /\/guide\/index\.html$/);
  // Vite (parcours) répond par la page de l'application à une adresse inconnue : on juge sur le contenu
  const refus = await page2.evaluate(async () => {
    const complet = (await fetch('/api/guide-complet/index.html')).status;
    const image = (await fetch('/guide/images/sauvegardes.png')).headers.get('content-type');
    const installation = await (await fetch('/guide/installation.html')).text();
    return [complet, image, /Installer Simply Asso Web/.test(installation)];
  });
  assert.equal(refus[0], 403, 'édition complète refusée');
  assert.doesNotMatch(refus[1] ?? '', /image/, 'copie d’écran réservée absente');
  assert.equal(refus[2], false, 'page Installation absente');
  await ctx2.close();
  ok('utilisateur simple : édition utilisateur sans passage réservé, édition complète refusée (' + refus.join(', ') + ')');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  console.log('ECHEC ' + (e.stack ?? e).toString().split('\n').slice(0, 3).join(' | '));
  await page.screenshot({ path: 'vues/guide-echec.png' }).catch(() => {});
  process.exitCode = 1;
} finally {
  await nav.close();
}
