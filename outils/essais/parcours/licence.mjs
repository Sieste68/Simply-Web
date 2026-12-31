// Licence : bandeau d'essai, onglet Licence, clé refusée, bon de commande, lecture seule.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/licence-echec.png', fullPage: true }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const sql = (requete) => execFileSync('docker', ['exec', 'simplyweb-nav-jetable', 'psql', '-U', 'postgres', '-d', 'simplyweb_test', '-c', requete]).toString();
try {
  await etape('connexion : bandeau d’essai', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
    await page.goto(base + '/');
    await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
    await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
    await page.getByRole('button', { name: /connecter/i }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor(); { const assistant = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await assistant.getByRole('button', { name: 'Commencer' }).click(); await assistant.getByLabel("Nom de l'association").fill('Association d’essai'); await assistant.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await assistant.getByRole('button', { name: 'Ne plus afficher' }).click(); await assistant.waitFor({ state: 'hidden' }); }
    await page.getByText("Version d'évaluation : 60 jours restants").waitFor();
  });

  await etape('onglet Licence : état, clé refusée, commande', async () => {
    await page.getByRole('button', { name: 'Licence' }).first().click();
    await page.getByRole('tab', { name: 'Licence' }).waitFor();
    await page.getByText("Début de l'essai").waitFor();
    await page.getByText('250 € TTC').waitFor();
    // Sans nom ni identifiant : l'envoi est grisé, les manques sont listés
    await page.getByText('Avant de commander, indiquez :').waitFor();
    assert.ok(await page.getByRole('button', { name: 'Envoyer la commande par e-mail' }).isDisabled());
    await page.getByLabel('Clé reçue de l’éditeur (commence par SAW1.)').fill('SAW1.abc.def');
    await page.getByRole('button', { name: 'Enregistrer la clé' }).click();
    await page.getByText("Ce texte n'est pas une clé de licence").or(page.getByText("n'est pas valable")).first().waitFor();
    console.log('      bouton enregistrer actif :', await page.getByRole('button', { name: 'Enregistrer la clé' }).isEnabled());
    await page.getByRole('button', { name: 'Imprimer le bon de commande' }).click();
    const bon = await page.locator('#impression').getAttribute('srcdoc');
    const apercu = await page.context().newPage();
    await apercu.setContent(bon.replace(/cadre\.contentWindow\?\.print\(\)/, ''));
    await apercu.setViewportSize({ width: 800, height: 1100 });
    await apercu.screenshot({ path: 'vues/licence-bon.png' });
    await apercu.close();
    assert.ok(bon.includes('Association QualiSoft') && bon.includes('Signature') && bon.includes('série 0.x'));
    await page.screenshot({ path: 'vues/licence.png' });
  });

  await etape('Version : ligne Licence', async () => {
    await page.getByRole('tab', { name: 'Version' }).click();
    await page.getByText("Version d'évaluation (encore 60 jours)").waitFor();
    await page.getByRole('button', { name: 'Conditions d’utilisation' }).click();
    const d = page.getByRole('dialog', { name: 'Conditions d’utilisation' });
    await d.getByText(/Acceptées par Anne Essai le/).waitFor();
    await d.getByText('Limitation de responsabilité').waitFor();
    await page.screenshot({ path: 'vues/licence-conditions.png' });
    await d.getByRole('button', { name: 'Fermer' }).first().click();
  });

  await etape('lecture seule après l’essai', async () => {
    sql(`UPDATE "XData" SET "XDate" = CURRENT_DATE - 61 WHERE "PK_UUID" = '4C4943454E4345000000000000000001'`);
    await page.reload();
    await page.getByText("Période d'essai terminée : Simply Asso Web est en lecture seule.").waitFor();
    await page.screenshot({ path: 'vues/licence-lecture-seule.png' });
    const refus = await page.evaluate(async () => (await fetch('/api/membres', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ Nom: 'X', Prenom: 'Y', Actif: true }) })).status);
    assert.equal(refus, 403);
  });
  await etape('aucune erreur de page', async () => assert.deepEqual(erreurs, []));
} finally { await nav.close(); }
