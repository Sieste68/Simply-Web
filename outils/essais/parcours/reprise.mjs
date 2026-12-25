// Reprise des fiches XData de 4D par Paramètres, Reprise 4D : choix du dossier, aperçu, reprise, refus d'une seconde.
// Dossier à donner : EXPORT_XDATA=/chemin/de/export-xdata (écrit par la méthode 4D Export_XData).
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const dossier = process.env.EXPORT_XDATA;
if (!dossier) throw new Error('EXPORT_XDATA : chemin du dossier export-xdata');
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(20000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); return { statut: r.status, corps: t && JSON.parse(t) }; }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByLabel('Initiales').fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  // Assistant : nom provisoire, remplacé par la reprise
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Provisoire'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }

  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Reprise 4D' }).click();
  await page.locator('input[type=file][webkitdirectory]').setInputFiles(dossier);
  await page.getByText('Sera repris').waitFor();
  await page.getByRole('cell', { name: 'Post-it', exact: true }).waitFor();
  await page.getByText('Non repris (sans usage dans Simply Asso Web)').waitFor();
  await page.getByText('À vérifier ou à compléter après la reprise').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Reprendre ces fiches' }).isDisabled(), false);
  await page.screenshot({ path: 'vues/reprise-1-apercu.png', fullPage: true });
  ok('aperçu : repris, non repris, avertissements ; bouton actif');

  await page.getByRole('button', { name: 'Reprendre ces fiches' }).click();
  await page.getByRole('dialog', { name: 'Reprendre les fiches de 4D ?' }).getByRole('button', { name: 'Reprendre' }).click();
  await page.getByText('Reprise des fiches de 4D terminée').waitFor();
  await page.getByText(/Reprise faite\. Rechargez la page/).waitFor();
  await page.screenshot({ path: 'vues/reprise-2-faite.png', fullPage: true });
  ok('reprise faite');

  const asso = (await api('GET', '/parametres/association')).corps;
  assert.notEqual(asso.Nom, 'Provisoire');
  assert.equal((await api('GET', '/parametres/images')).corps.logo, true);
  const notes = (await api('GET', '/post-it?tous=oui')).corps;
  assert.ok(notes.length > 0);
  ok(`réglages remplacés (nom de 4D), logo présent, ${notes.length} post-it`);

  await page.reload();
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Reprise 4D' }).click();
  await page.locator('input[type=file][webkitdirectory]').setInputFiles(dossier);
  await page.getByText('La reprise des fiches XData de 4D a déjà été faite.').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Reprendre ces fiches' }).isDisabled(), true);
  ok('seconde reprise refusée (bouton grisé, raison affichée)');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/reprise-echec.png', fullPage: true });
} finally {
  await nav.close();
}
