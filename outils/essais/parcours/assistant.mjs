// Assistant de première ouverture.
import { chromium } from 'playwright';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [], avertissements = [];
page.on('pageerror', (e) => erreurs.push(e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && avertissements.push(m.text().slice(0, 200)));
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/assistant-echec.png' }); throw e; } };
const fenetre = () => page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' });
const bouton = (n) => fenetre().getByRole('button', { name: n, exact: true });
const connecter = async () => {
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
try {
  await etape('ouvert après la création du premier utilisateur', async () => {
    await page.goto(base + '/');
    await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
    await page.getByLabel('Nom', { exact: true }).fill('Essai');
    await page.getByLabel('Prénom').fill('Anne');
    await page.getByLabel('Adresse e-mail').fill('e@exemple.fr');
    await page.getByLabel('Mot de passe', { exact: true }).fill('Secret-essai-2026!');
    await page.getByLabel('Confirmation du mot de passe').fill('Secret-essai-2026!');
    await page.getByLabel('J’ai lu et j’accepte les conditions d’utilisation au nom de l’association').check();
    await page.getByRole('button', { name: "Créer l'utilisateur" }).click();
    await fenetre().waitFor();
    await fenetre().getByText('Cet assistant vous guide').waitFor();
    await page.screenshot({ path: 'vues/assistant-1.png' });
  });
  await etape('nom de l’association obligatoire', async () => {
    await bouton('Ne plus afficher').click();
    await page.getByText('Le nom de l\'association est obligatoire : saisissez-le et enregistrez-le à l\'étape Association.').waitFor();
    await fenetre().getByLabel("Nom de l'association").waitFor();
    await fenetre().getByText('Logo', { exact: true }).click();
    await page.getByText('Le nom de l’association est obligatoire : saisissez-le et enregistrez-le.').waitFor();
    await fenetre().getByLabel("Nom de l'association").waitFor();
    await bouton('Suivant').click();
    await fenetre().getByLabel("Nom de l'association").waitFor();
    await page.screenshot({ path: 'vues/assistant-nom.png' });
  });
  await etape('saisie non enregistrée : confirmation, puis enregistrement', async () => {
    await fenetre().getByLabel("Nom de l'association").fill('Club Essai');
    await bouton('Suivant').click();
    await page.getByText('Cette étape a des modifications qui ne sont pas enregistrées').waitFor();
    await page.getByRole('button', { name: 'Rester sur l’étape' }).click();
    await fenetre().getByLabel("Nom de l'association").waitFor();
    await fenetre().getByRole('button', { name: /Enregistrer/ }).click();
    await page.getByText('Paramètres enregistrés').waitFor();
    await bouton('Suivant').click();
    await fenetre().getByRole('button', { name: /logo/i }).first().waitFor();
    await page.screenshot({ path: 'vues/assistant-2.png' });
  });
  await etape('étapes Facturation à Sauvegardes, puis bilan de fin', async () => {
    for (const t of ['Régime de TVA', 'Saison', 'Serveur', 'phrase']) {
      await bouton('Suivant').click();
      await fenetre().getByText(new RegExp(t, 'i')).first().waitFor();
    }
    await bouton('Suivant').click();
    await fenetre().getByText('Reste à compléter').waitFor();
    await fenetre().getByText('L’adresse de l’association (étape Association)').waitFor();
    await fenetre().getByText('Aucune phrase secrète des sauvegardes').waitFor();
    await page.screenshot({ path: 'vues/assistant-fin.png' });
  });
  await etape('fermé par la croix : revient à la connexion suivante (nom pourtant saisi)', async () => {
    await page.locator('.ant-modal-close').click();
    await fenetre().waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: /Se déconnecter/ }).click();
    await connecter();
    await fenetre().waitFor();
  });
  await etape('Terminer : ne revient plus', async () => {
    await fenetre().getByRole('button', { name: 'Fin' }).click().catch(() => fenetre().getByText('Fin', { exact: true }).click());
    await bouton('Terminer').click();
    await fenetre().waitFor({ state: 'hidden' });
    await page.reload();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
    await page.waitForTimeout(1500);
    if (await fenetre().isVisible()) throw new Error('assistant rouvert après Terminer');
  });
  await etape('Relancer depuis Paramètres, Version ; Ne plus afficher', async () => {
    await page.getByRole('menuitem', { name: 'Paramètres' }).click();
    await page.getByRole('tab', { name: 'Version' }).click();
    await page.getByRole('button', { name: 'Relancer l’assistant' }).click();
    await fenetre().waitFor();
    await bouton('Ne plus afficher').click();
    await fenetre().waitFor({ state: 'hidden' });
    await page.reload();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
    await page.waitForTimeout(1500);
    if (await fenetre().isVisible()) throw new Error('assistant rouvert après Ne plus afficher');
  });
  await etape('aucune erreur de page', async () => { if (erreurs.length) throw new Error(erreurs.join('\n')); });
  console.log('avertissements :', [...new Set(avertissements)].join('\n  ') || 'aucun');
} finally { await nav.close(); }
