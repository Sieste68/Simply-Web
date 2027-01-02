// Nouveau mandat : début = date de l'AG, précédent terminé le même jour, pas de chevauchement.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const etape = async (nom, f) => {
  try { await f(); console.log('OK   ', nom); }
  catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 900)); await page.screenshot({ path: 'vues/passation-echec.png', fullPage: true }); throw e; }
};
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const saisirDate = async (zone, label, valeur) => { const c = zone.getByLabel(label); await c.fill(valeur); await c.press('Tab'); };
try {
  let premier;
  await etape('préparation', async () => {
    await page.goto(base + '/');
    await page.getByText('Premier utilisateur', { exact: true }).waitFor();
    await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Essai', Prenom: 'Anne', Email: 'e@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
    await page.goto(base + '/');
    await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
    await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
    await page.getByRole('button', { name: /connecter/i }).click();
    await page.getByRole('menuitem', { name: 'Membres' }).waitFor(); { const assistant = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await assistant.getByRole('button', { name: 'Commencer' }).click(); await assistant.getByLabel("Nom de l'association").fill('Association d’essai'); await assistant.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await assistant.getByRole('button', { name: 'Ne plus afficher' }).click(); await assistant.waitFor({ state: 'hidden' }); }
    premier = (await api('POST', '/bureau', { DateDebut: '2023-06-10', DateAG: '2023-06-10' })).PK_UUID;
  });

  await etape('nouveau mandat : date de l\'AG, passation le même jour', async () => {
    await page.getByRole('menuitem', { name: 'Bureau' }).click();
    await page.getByRole('button', { name: 'Nouveau mandat' }).click();
    const d = page.getByRole('dialog', { name: 'Nouveau mandat' });
    await d.getByText("Date de l'AG qui élit le nouveau bureau").waitFor();
    await d.getByText('Terminer le mandat précédent ce même jour (passation de pouvoir)').waitFor();
    await saisirDate(d, "Date de l'AG qui élit le nouveau bureau", '14/06/2025');
    await d.getByRole('button', { name: 'Créer le mandat' }).click();
    const f = page.getByRole('dialog').filter({ hasText: 'Dirigeants' });
    await f.waitFor();
    // Fiche chargée après l'ouverture
    for (let i = 0; i < 50 && !(await f.getByLabel('Début du mandat').inputValue()); i++) await page.waitForTimeout(100);
    assert.equal(await f.getByLabel('Début du mandat').inputValue(), '14/06/2025');
    assert.equal(await f.getByLabel('AG qui a élu ce bureau').inputValue(), '14/06/2025');
    const ancien = await api('GET', `/bureau/${premier}`);
    assert.equal(ancien.DateFin, '2025-06-14');
    assert.deepEqual(ancien.Chevauchements, []);
    await f.getByRole('button', { name: 'Fermer' }).last().click();
    assert.equal(await page.getByText('Chevauchement').count(), 0);
  });

  await etape('mandat vide : le début suit la date de l\'AG', async () => {
    await page.getByRole('button', { name: /vide/ }).click();
    const f = page.getByRole('dialog').filter({ hasText: 'Dirigeants' });
    await f.getByText('Le mandat précédent sans date de fin se terminera ce jour-là (passation de pouvoir).').waitFor();
    await saisirDate(f, 'AG qui a élu ce bureau', '20/06/2026');
    assert.equal(await f.getByLabel('Début du mandat').inputValue(), '20/06/2026');
    await saisirDate(f, 'AG qui a élu ce bureau', '21/06/2026');
    assert.equal(await f.getByLabel('Début du mandat').inputValue(), '21/06/2026');
    await f.getByRole('button', { name: 'Créer le mandat' }).click();
    await page.getByText('Mandat créé').or(f.getByRole('button', { name: 'Enregistrer' })).first().waitFor();
    const liste = await api('GET', '/bureau');
    const precedent = liste.find((m) => m.DateDebut === '2025-06-14');
    assert.equal(precedent.DateFin, '2026-06-21');
    assert.ok(liste.every((m) => m.Chevauchements.length === 0));
    await page.screenshot({ path: 'vues/passation.png' });
  });
  await etape('aucune erreur de page', async () => assert.deepEqual(erreurs, []));
} finally { await nav.close(); }
