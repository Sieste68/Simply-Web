// Post-it dans l'image Docker (port 18080) : deux navigateurs (AD administrateur, US simple).
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:18080';
const nav = await chromium.launch();
const nouvellePage = async () => {
  const p = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
  p.setDefaultTimeout(15000);
  // Recherche des nouvelles notes accélérée pour l'essai (1 minute dans le logiciel)
  await p.addInitScript(() => {
    const original = window.setInterval;
    window.setInterval = (f, d, ...r) => original(f, d === 60000 ? 3000 : d, ...r);
  });
  return p;
};
let page = await nouvellePage();
const erreurs = [];
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/postit-echec.png' }); throw e; }
};
const api = (p, m, c, d) => p.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const connecter = async (p, Initiales) => {
  await p.goto(base + '/');
  await p.getByLabel('Initiales').fill(Initiales);
  await p.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await p.getByRole('button', { name: /connecter/i }).click();
  await p.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
const fiche = (Initiales, Prenom, Administrateur) => ({ Initiales, Nom: 'Essai', Prenom, Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!', Administrateur });
const panneau = (p) => p.getByRole('dialog', { name: 'Les dernières infos' });
try {
  let us;
  await etape('connexion sans note : panneau fermé, compteur à 0', async () => {
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api(page, 'POST', '/premier-utilisateur', fiche('AD', 'Anne'));
    await connecter(page, 'AD');
    await api(page, 'POST', '/utilisateurs', fiche('US', 'Ugo', false));
    await page.getByRole('button', { name: 'Post-it (0)' }).waitFor();
    assert.equal(await panneau(page).count(), 0);
  });
  await etape('AD écrit une note (retours à la ligne, texte non interprété)', async () => {
    await page.getByRole('button', { name: 'Post-it (0)' }).click();
    await panneau(page).getByLabel('Nouvelle note').fill('Réunion jeudi 18 h\n<b>Salle B</b>');
    await panneau(page).getByRole('button', { name: 'Ajouter' }).click();
    await panneau(page).getByText('Anne ESSAI, le').waitFor();
    await panneau(page).getByText('<b>Salle B</b>').waitFor();
    await page.getByRole('button', { name: 'Post-it (1)' }).waitFor();
    await page.screenshot({ path: 'vues/postit-panneau.png' });
  });
  await etape('US : panneau ouvert à la connexion, note d’AD non corrigeable ni supprimable', async () => {
    us = await nouvellePage();
    await connecter(us, 'US');
    await panneau(us).getByText('Réunion jeudi 18 h').waitFor();
    assert.equal(await panneau(us).getByRole('button', { name: 'Corriger' }).count(), 0);
    assert.equal(await panneau(us).getByRole('button', { name: 'Supprimer' }).count(), 0);
  });
  await etape('AD voit arriver la note de US (avis), compteur à 2', async () => {
    await panneau(page).getByRole('button', { name: 'Close' }).click().catch(() => page.keyboard.press('Escape'));
    await panneau(us).getByLabel('Nouvelle note').fill('Clé du local chez Ugo');
    await panneau(us).getByRole('button', { name: 'Ajouter' }).click();
    await page.getByText('Nouveau post-it de Ugo ESSAI').waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'Post-it (2)' }).waitFor();
    await page.screenshot({ path: 'vues/postit-avis.png' });
  });
  await etape('US corrige sa note ; AD la marque caduque puis la retrouve dans « Tout voir »', async () => {
    const carte = panneau(us).locator('.ant-card', { hasText: 'Clé du local' });
    await carte.getByRole('button', { name: 'Corriger' }).click();
    await carte.getByLabel('Correction de la note').fill('Clé du local chez Anne');
    await carte.getByRole('button', { name: 'Enregistrer' }).click();
    await panneau(us).getByText('Clé du local chez Anne').waitFor();
    await panneau(us).getByText('Corrigée le').waitFor();
    await page.getByRole('button', { name: 'Post-it (2)' }).click();
    const c2 = panneau(page).locator('.ant-card', { hasText: 'Clé du local chez Anne' });
    await c2.getByRole('checkbox', { name: 'Caduque' }).click();
    await c2.waitFor({ state: 'detached' });
    await page.getByRole('button', { name: 'Post-it (1)' }).waitFor();
    await panneau(page).getByRole('switch', { name: 'Tout voir' }).click();
    await panneau(page).locator('.ant-card', { hasText: 'Clé du local chez Anne' }).getByText('Caduque', { exact: true }).first().waitFor();
  });
  await etape('AD (administrateur) supprime la note de US', async () => {
    const c = panneau(page).locator('.ant-card', { hasText: 'Clé du local chez Anne' });
    await c.getByRole('button', { name: 'Supprimer' }).click();
    await page.getByRole('button', { name: 'Supprimer', exact: true }).last().click();
    await c.waitFor({ state: 'detached' });
  });
  await etape('Options : post-it désactivés = bouton masqué', async () => {
    await page.keyboard.press('Escape');
    await page.getByRole('menuitem', { name: 'Paramètres', exact: true }).first().click();
    await page.getByRole('tab', { name: 'Options' }).click();
    await page.getByLabel("Durée d'affichage d'un post-it").waitFor();
    await page.getByRole('switch', { name: 'Post-it', exact: true }).click();
    await page.getByRole('switch', { name: 'Ouvrir les post-it à la connexion', disabled: true }).waitFor();
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).click();
    await page.getByRole('button', { name: /^Post-it/ }).waitFor({ state: 'detached' });
  });
  assert.deepEqual(erreurs, []);
} finally {
  await nav.close();
}
