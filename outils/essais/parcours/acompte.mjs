// Facture finale qui déduit une facture d'acompte : choix dans le brouillon, émission, liens.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const ligne = (c) => ({ MotifTVA: '', CodeActivite: 'YOGA', Description: 'Yoga', Quantite: 3, MontantHT: 33.33, TauxTVA: 20, ...c });
try {
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'AD', Nom: 'Admin', Prenom: 'Anne', Email: 'a@exemple.fr', MotDePasse: 'Secret-essai-2026!', Confirmation: 'Secret-essai-2026!' });
  await page.goto(base + '/');
  await page.getByRole('textbox', { name: 'Initiales' }).fill('AD');
  await page.getByLabel('Mot de passe').fill('Secret-essai-2026!');
  await page.getByRole('button', { name: /connecter/i }).click();
  { const a = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' }); await a.getByRole('button', { name: 'Commencer' }).click(); await a.getByLabel("Nom de l'association").fill('Club'); await a.getByRole('button', { name: /Enregistrer/ }).click(); await page.getByText('Paramètres enregistrés').waitFor(); await a.getByRole('button', { name: 'Ne plus afficher' }).click(); await a.waitFor({ state: 'hidden' }); }
  await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '1 rue haute', Adresse2: '', CP: '68000', Ville: 'Colmar', Email: 'club@exemple.fr', SIRET: '73282932000074', APE: '' });
  const m = (await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Anne' })).PK_UUID;
  await api('POST', `/membres/${m}/adresses`, { Adresse1: '2 rue basse', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France' });
  await api('POST', `/membres/${m}/contacts`, { Nature: 'Mail perso', Coordonnee: 'anne@exemple.fr', Principal: true });
  const acompte = await api('POST', '/factures', { MembreUUID: m, Type: 386, Lignes: [ligne({ Quantite: 1, MontantHT: 50 })], Remise: 0, RemiseCalculee: 0, Remarque: '' });
  const acompteEmis = await api('POST', `/factures/${acompte.PK_UUID}/emission`, { TTC: 60, SansEmail: false });
  const finale = await api('POST', '/factures', { MembreUUID: m, Type: 380, Lignes: [ligne(), ligne({ CodeActivite: '', Description: 'Recueil', Quantite: 7, MontantHT: 12.95, TauxTVA: 5.5 })], Remise: 7.5, RemiseCalculee: 0, Remarque: '' });

  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await page.getByRole('row').filter({ has: page.getByRole('button', { name: 'Modifier' }) }).first().getByRole('button', { name: 'Modifier' }).click();
  const tiroir = page.locator('.ant-drawer');
  const section = tiroir.getByRole('region', { name: "Factures d'acompte déduites" });
  await section.getByText('choisissez celles que cette facture').waitFor();
  await page.screenshot({ path: 'vues/acompte-1-brouillon.png' });
  ok('brouillon : section proposée (une facture d’acompte émise du client)');
  await section.getByRole('button', { name: "Choisir les factures d'acompte" }).click();
  const fenetre = page.getByRole('dialog', { name: "Factures d'acompte à déduire" });
  await fenetre.getByRole('row').filter({ hasText: acompteEmis.IDFacture }).getByRole('checkbox').check();
  await fenetre.getByText('reste 60,00 € à payer').waitFor();
  await page.screenshot({ path: 'vues/acompte-2-choix.png' });
  await fenetre.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText("Factures d'acompte déduites enregistrées").waitFor();
  await section.getByText('Total déduit').waitFor();
  assert.ok((await section.innerText()).includes('60,00'));
  await section.getByText('reste due sur elle-même').waitFor();
  await page.screenshot({ path: 'vues/acompte-3-deduite.png' });
  ok('choix enregistré : total déduit 60,00 €, avertissement « non payée »');

  // Facture fermée d'abord : ouverte, son verrou refuserait l'émission par l'API (409)
  const liberation = page.waitForResponse((r) => r.url().includes('/api/verrous/liberation'));
  await page.keyboard.press('Escape');
  await tiroir.waitFor({ state: 'hidden' });
  await liberation;
  const emise = await api('POST', `/factures/${finale.PK_UUID}/emission`, { TTC: 199.45, SansEmail: false });
  assert.equal(emise.Reste, 139.45);
  await page.reload();
  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await page.getByRole('row').filter({ hasText: emise.IDFacture }).first().getByRole('button', { name: 'Afficher' }).click();
  await section.getByText('Total déduit').waitFor();
  assert.equal(await section.getByRole('button', { name: "Choisir les factures d'acompte" }).count(), 0);
  await tiroir.getByText('139,45').first().waitFor();
  await page.screenshot({ path: 'vues/acompte-4-emise.png' });
  ok('facture émise : déduction affichée, plus de choix, reste 139,45 €');
  await section.getByRole('button', { name: acompteEmis.IDFacture }).click();
  await tiroir.getByText("Facture d'acompte déduite dans la facture").waitFor();
  await tiroir.getByRole('button', { name: emise.IDFacture }).waitFor();
  await page.screenshot({ path: 'vues/acompte-5-lien.png' });
  ok('facture d’acompte : lien vers la facture finale');
  const pdf = await page.evaluate(async (id) => (await fetch(`/api/factures/${id}/pdf`)).status, finale.PK_UUID);
  assert.equal(pdf, 200);
  ok('PDF de la facture finale disponible');
  assert.deepEqual(erreurs, []);
  ok('aucune erreur de page');
} catch (e) { await page.screenshot({ path: 'vues/acompte-echec.png' }); console.log('DEBUG', JSON.stringify(await api('GET', '/factures').catch(String)).slice(0,600)); for (const f of await api('GET', '/factures')) console.log('DEBUG', f.IDFacture, f.Type, f.Statut, JSON.stringify(await api('GET', `/factures/${f.PK_UUID}/acomptes-deductibles`).catch(String))); console.log('DEBUG textes', await page.getByText("Factures d'acompte déduites").count()); throw e; } finally { await nav.close(); }
