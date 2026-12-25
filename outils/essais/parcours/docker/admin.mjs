// Parcours du rôle administrateur dans l'image Docker d'essai (port 18080).
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = `http://localhost:${process.argv[2] ?? '18080'}`;
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const journal = [];
page.on('console', (m) => m.type() === 'error' && journal.push(m.text().slice(0, 200)));
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/admin-echec.png' }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const connecter = async (initiales, mdp) => {
  await page.goto(base + '/');
  await page.getByLabel('Initiales').fill(initiales);
  await page.getByLabel('Mot de passe').fill(mdp);
  await page.getByRole('button', { name: /connecter/i }).click();
  await page.getByRole('menuitem', { name: 'Membres' }).waitFor();
};
const deconnecter = async () => {
  await page.evaluate(() => fetch('/api/deconnexion', { method: 'POST' }));
};
const rubrique = (nom) => page.getByRole('menuitem', { name: nom, exact: true }).first().click();
try {
  await etape('premier utilisateur = administrateur', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    const p = await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'ad@exemple.fr', MotDePasse: 'Secret-admin-2026!', Confirmation: 'Secret-admin-2026!' });
    assert.equal(p.Administrateur, true);
    await connecter('AD', 'Secret-admin-2026!');
  });
  await etape('administrateur : crée un utilisateur simple depuis l’écran', async () => {
    await rubrique('Utilisateurs');
    await page.getByRole('button', { name: 'Nouvel utilisateur' }).click();
    const f = page.getByRole('dialog');
    await f.getByLabel('Initiales').fill('US');
    await f.getByLabel('Nom', { exact: true }).fill('Simple');
    await f.getByLabel('Prénom').fill('Paul');
    await f.getByLabel('Adresse e-mail').fill('us@exemple.fr');
    await f.getByLabel('Mot de passe', { exact: true }).fill('Secret-simple-2026!');
    await f.getByLabel('Confirmation').fill('Secret-simple-2026!');
    assert.equal(await f.getByRole('switch', { name: 'Administrateur' }).isChecked(), false);
    await f.getByRole('button', { name: "Créer l'utilisateur" }).click();
    await page.locator('.ant-table-row', { hasText: 'SIMPLE' }).waitFor();
    assert.equal(await page.locator('.ant-table-row', { hasText: 'ADMIN' }).getByText('Administrateur').count(), 1);
    assert.equal(await page.locator('.ant-table-row', { hasText: 'SIMPLE' }).getByText('Administrateur').count(), 0);
    await page.screenshot({ path: 'vues/admin-liste.png' });
  });
  await etape('dernier administrateur : retrait refusé avec un message clair', async () => {
    await page.locator('.ant-table-row', { hasText: 'ADMIN' }).getByRole('button', { name: 'Modifier' }).click();
    const f = page.getByRole('dialog');
    await f.getByRole('switch', { name: 'Administrateur' }).click();
    await f.getByRole('button', { name: /enregistrer/i }).click();
    await f.getByText(/dernier administrateur/).waitFor();
    await page.screenshot({ path: 'vues/admin-dernier.png' });
    await f.getByRole('button', { name: /annuler/i }).click();
  });
  await etape('simple utilisateur : réglages en lecture seule', async () => {
    await deconnecter();
    await connecter('US', 'Secret-simple-2026!');
    await rubrique('Paramètres');
    await page.getByText('Réservé aux administrateurs', { exact: false }).first().waitFor();
    assert.equal(await page.getByRole('button', { name: 'Enregistrer' }).isVisible(), false);
    assert.ok(await page.getByLabel(/nom de l'association/i).first().isDisabled(), 'champ grisé');
    await page.getByRole('tab', { name: 'Logo et RIB' }).click();
    await page.getByText('Réservé aux administrateurs', { exact: false }).last().waitFor();
    assert.ok(await page.getByRole('button', { name: /Ajouter le logo/ }).isDisabled());
    await page.getByRole('tab', { name: 'Sauvegardes' }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'vues/admin-simple-sauvegardes.png' });
    await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click();
    await page.getByText('Seul un administrateur peut créer la clé des sceaux.').waitFor();
    await page.getByRole('tab', { name: 'Options' }).click();
    await page.screenshot({ path: 'vues/admin-simple-options.png' });
  });
  await etape('simple utilisateur : écran des utilisateurs restreint', async () => {
    await rubrique('Utilisateurs');
    await page.locator('.ant-table-row', { hasText: 'ADMIN' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Nouvel utilisateur' }).count(), 0);
    assert.equal(await page.locator('.ant-table-row', { hasText: 'ADMIN' }).getByRole('button').count(), 0);
    const moi = page.locator('.ant-table-row', { hasText: 'SIMPLE' });
    assert.equal(await moi.getByRole('button', { name: 'Supprimer' }).count(), 0);
    await moi.getByRole('button', { name: 'Modifier' }).click();
    const f = page.getByRole('dialog');
    assert.equal(await f.getByRole('switch').count(), 0, 'pas de case de rôle');
    await f.getByLabel('Prénom').fill('Paulo');
    await f.getByRole('button', { name: /enregistrer/i }).click();
    await page.locator('.ant-table-row', { hasText: 'Paulo' }).waitFor();
    await page.screenshot({ path: 'vues/admin-simple-utilisateurs.png' });
  });
  await etape('simple utilisateur : le reste du logiciel reste ouvert', async () => {
    for (const nom of ['Membres', 'Activités', 'Factures', 'Caisse']) { await rubrique(nom); await page.waitForTimeout(400); }
    const m = await api('POST', '/membres', { Actif: true, Nom: 'Ouvert', Prenom: 'Essai' });
    assert.ok(m.PK_UUID);
  });
  await etape('administrateur : donne le rôle, il vaut aussitôt', async () => {
    await deconnecter();
    await connecter('AD', 'Secret-admin-2026!');
    await rubrique('Utilisateurs');
    await page.locator('.ant-table-row', { hasText: 'SIMPLE' }).getByRole('button', { name: 'Modifier' }).click();
    const f = page.getByRole('dialog');
    await f.getByRole('switch', { name: 'Administrateur' }).click();
    await f.getByRole('button', { name: /enregistrer/i }).click();
    await page.locator('.ant-table-row', { hasText: 'SIMPLE' }).getByText('Administrateur').waitFor();
  });
} finally {
  console.log('journal:', journal);
  await nav.close();
}
