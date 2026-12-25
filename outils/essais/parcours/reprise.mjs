// Reprise complète de 4D par Paramètres, Reprise 4D : choix du dossier, envoi par paquets, aperçu, reprise en arrière-plan, refus d'une seconde.
// Dossier à donner : EXPORT_REPRISE=/chemin/de/export-reprise (écrit par la méthode 4D Export_Reprise).
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const dossier = process.env.EXPORT_REPRISE;
if (!dossier) throw new Error('EXPORT_REPRISE : chemin du dossier export-reprise');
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
  await page.getByRole('cell', { name: 'Membres', exact: true }).waitFor();
  await page.getByText('Non repris', { exact: true }).waitFor();
  await page.getByText('À vérifier ou à compléter après la reprise').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Reprendre ces données' }).isDisabled(), false);
  await page.screenshot({ path: 'vues/reprise-1-apercu.png', fullPage: true });
  ok('aperçu : repris, non repris, avertissements ; bouton actif');

  await page.getByRole('button', { name: 'Reprendre ces données' }).click();
  await page.getByRole('dialog', { name: 'Reprendre les données de 4D ?' }).getByRole('button', { name: 'Reprendre' }).click();
  await page.getByText(/Reconstitution des PDF|Écriture des données|Enregistrement des photos/).waitFor();
  await page.screenshot({ path: 'vues/reprise-2-avancement.png', fullPage: true });
  ok('avancement affiché');
  await page.getByText(/Reprise faite\. Rechargez la page/).waitFor({ timeout: 900000 });
  await page.screenshot({ path: 'vues/reprise-3-faite.png', fullPage: true });
  ok('reprise faite');

  const asso = (await api('GET', '/parametres/association')).corps;
  assert.notEqual(asso.Nom, 'Provisoire');
  assert.equal((await api('GET', '/parametres/images')).corps.logo, true);
  const notes = (await api('GET', '/post-it?tous=oui')).corps;
  assert.ok(notes.length > 0);
  ok(`réglages remplacés (nom de 4D), logo présent, ${notes.length} post-it`);
  const sceaux = (await api('GET', '/factures/sceaux')).corps;
  assert.deepEqual(sceaux.Anomalies, []);
  assert.deepEqual((await api('GET', '/caisse/sceaux')).corps.Anomalies, []);
  ok(`contrôle des sceaux sans anomalie (${sceaux.Controlees} factures contrôlées, ${sceaux.NonVerifiables} de 4D) ; caisse sans anomalie`);

  await page.reload();
  await page.getByRole('menuitem', { name: 'Paramètres' }).click();
  await page.getByRole('tab', { name: 'Reprise 4D' }).click();
  await page.locator('input[type=file][webkitdirectory]').setInputFiles(dossier);
  await page.getByText('La reprise des données de 4D a déjà été faite.').waitFor();
  assert.equal(await page.getByRole('button', { name: 'Reprendre ces données' }).isDisabled(), true);
  ok('seconde reprise refusée (bouton grisé, raison affichée)');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/reprise-echec.png', fullPage: true });
} finally {
  await nav.close();
}
