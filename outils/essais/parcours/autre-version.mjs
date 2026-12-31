// Avis « Nouvelle version installée » : serveur en 9.9.9, interface en « dev ».
import { chromium } from 'playwright';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/version-echec.png' }); throw e; } };
try {
  await etape('avis affiché dès le premier écran', async () => {
    await page.goto('http://localhost:5199/');
    await page.getByText('Nouvelle version installée (9.9.9)').waitFor();
    await page.screenshot({ path: 'vues/autre-version.png' });
  });
  await etape('Recharger recharge la page', async () => {
    await page.evaluate(() => { window.marque = 1; });
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Recharger' }).click()]);
    if (await page.evaluate(() => window.marque === 1)) throw new Error('page non rechargée');
  });
  await etape('aucune erreur de page', async () => { if (erreurs.length) throw new Error(erreurs.join('\n')); });
} finally { await nav.close(); }
