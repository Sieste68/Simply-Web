// RNA saisi dans Paramètres, Association, rappelé dans Reçus fiscaux.
import { chromium } from 'playwright';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/rna-echec.png' }); throw e; } };
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
try {
  await etape('connexion', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
    await page.goto(base + '/');
    await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
    await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
    await page.getByRole('button', { name: /connecter/i }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor(); { const assistant = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await assistant.getByRole('button', { name: 'Commencer' }).click(); await assistant.getByLabel("Nom de l'association").fill('Association d’essai'); await assistant.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await assistant.getByRole('button', { name: 'Ne plus afficher' }).click(); await assistant.waitFor({ state: 'hidden' }); }
  });
  await etape('Association : saisie du RNA', async () => {
    await page.getByRole('menuitem', { name: 'Paramètres' }).click();
    await page.getByRole('tab', { name: 'Association' }).click();
    await page.getByLabel("Nom de l'association").fill('Club Essai');
    await page.getByLabel('Numéro RNA').fill('w 671 234 567');
    await page.getByRole('button', { name: 'Enregistrer' }).first().click();
    await page.getByLabel('Numéro RNA').and(page.locator('[value="W671234567"]')).waitFor();
    await page.screenshot({ path: 'vues/rna-association.png' });
  });
  await etape('Reçus fiscaux : RNA rappelé, non modifiable', async () => {
    await page.getByRole('tab', { name: 'Reçus fiscaux' }).click();
    await page.getByText('W671234567', { exact: true }).waitFor();
    await page.getByText('À saisir ou modifier dans Paramètres, Association.', { exact: false }).waitFor();
    if (await page.locator('.ant-tabs-tabpane-active #NumeroRNA').count()) throw new Error('zone RNA encore modifiable');
    await page.getByRole('button', { name: 'Enregistrer' }).last().click();
    await page.waitForTimeout(800);
    const lu = await api('GET', '/parametres/association');
    if (lu.NumeroRNA !== 'W671234567') throw new Error('RNA perdu : ' + lu.NumeroRNA);
    await page.screenshot({ path: 'vues/rna-recus.png' });
  });
  await etape('aucune erreur de page', async () => { if (erreurs.length) throw new Error(erreurs.join('\n')); });
} finally { await nav.close(); }
