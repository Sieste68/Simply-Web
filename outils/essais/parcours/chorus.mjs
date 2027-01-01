// Organisme public (Chorus Pro) : SIRET dans la fiche d'un prospect, code service et n° d'engagement sur la facture, repris dans le XML et le PDF.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 860 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(10000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const tiroir = page.locator('.ant-drawer').last();
const zone = (n) => tiroir.getByLabel(n, { exact: true });
const bouton = (n) => page.getByRole('button', { name: new RegExp(`(^|loading )${n}$`) });
/** Flux décompressés d'un PDF (le XML Factur-X joint y est). */
const flux = (pdf) => {
  const textes = [];
  let i = 0;
  while ((i = pdf.indexOf('stream', i)) >= 0) {
    let debut = i + 6;
    if (pdf[debut] === 0x0d) debut++;
    if (pdf[debut] === 0x0a) debut++;
    const fin = pdf.indexOf('endstream', debut);
    try { textes.push(inflateSync(pdf.subarray(debut, fin)).toString('utf8')); } catch { /* flux non compressé ou image */ }
    i = fin + 9;
  }
  return textes.join('\n');
};
try {
  await page.goto(base);
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
  await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
  await api('GET', '/assistant');
  await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '1 rue haute', Adresse2: '', CP: '68000', Ville: 'Colmar', Email: 'club@exemple.fr', SIRET: '73282932000074', APE: '' });
  await api('PUT', '/assistant', { Etat: 'ecarte' });
  const mairie = await api('POST', '/membres', { Actif: true, EstUnProspect: true, Entreprise: 'Mairie de Colmar' });
  await api('POST', `/membres/${mairie.PK_UUID}/adresses`, { Adresse1: '1 place de la mairie', Adresse2: '', CP: '68000', Ville: 'Colmar', Pays: 'France' });
  await api('POST', `/membres/${mairie.PK_UUID}/contacts`, { Nature: 'Mail travail', Coordonnee: 'compta@mairie.fr', Principal: true });
  await api('POST', '/activites', { Code: 'YOGA', Description: 'Cours De Yoga', Tarif: 30, TauxTVA: 20, Prestation: true, Duree: 1 });
  await page.reload();

  // Fiche du prospect : SIRET saisi, SIREN tiré de lui et grisé
  await page.getByRole('menuitem', { name: 'Membres' }).click();
  await page.locator('.ant-segmented-item', { hasText: 'Prospects' }).click();
  await page.getByRole('cell', { name: /Mairie/i }).first().click();
  // Prospect : ni licence, ni pièces du dossier, ni dates d'inscription et de sortie, ni « Associé à » (0.9.12 : payeur seulement) ; SIRET avant SIREN
  assert.equal(await zone('N° de licence').count(), 0);
  assert.equal(await tiroir.getByText("Droit à l'image").count(), 0);
  assert.equal(await tiroir.getByText('Certificat médical').count(), 0);
  for (const z of ["Date d'inscription", 'Date de sortie', 'Date de naissance']) assert.equal(await zone(z).count(), 0, z);
  await zone('Payeur').waitFor();
  assert.equal(await zone('Associé à').count(), 0);
  assert.equal(await tiroir.getByText(/famille/i).count(), 0);
  const [ySiret, ySiren] = await Promise.all([zone('SIRET'), zone('SIREN')].map(async (z) => (await z.boundingBox()).x));
  assert.ok(ySiret < ySiren, 'SIRET avant SIREN');
  const [yType, yActif] = await Promise.all([tiroir.getByText('Type de fiche'), tiroir.locator('.ant-form-item-label label').filter({ hasText: /^Actif$/ })].map(async (z) => (await z.boundingBox()).y));
  assert.ok(Math.abs(yType - yActif) < 4, 'Actif sur la ligne du type de fiche');
  await zone('SIRET').fill('123');
  await tiroir.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('Le SIRET a 14 chiffres').waitFor();
  await zone('SIRET').fill('732 829 320 00074');
  assert.equal(await zone('SIREN').inputValue(), '732829320');
  assert.ok(await zone('SIREN').isDisabled());
  // N° de TVA intracommunautaire (facultatif) : calculé d'après le SIREN
  await tiroir.getByRole('button', { name: 'Calculer' }).click();
  assert.equal(await zone('N° de TVA intracommunautaire').inputValue(), 'FR44732829320');
  await tiroir.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByText('fiche enregistrée').waitFor();
  const fiche = await api('GET', `/membres/${mairie.PK_UUID}`);
  assert.equal(fiche.SIRET, '73282932000074');
  assert.equal(fiche.SIREN, '732829320');
  assert.equal(fiche.NumTVA, 'FR44732829320');
  await page.screenshot({ path: 'vues/chorus-fiche.png' });
  await page.locator('.ant-drawer-close').click();
  await page.locator('.ant-drawer').waitFor({ state: 'hidden' });
  ok('prospect : SIRET contrôlé, SIREN tiré de lui');

  // Facture : section « Organisme public (Chorus Pro) »
  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await bouton('Nouvelle facture').click();
  await zone('Client').fill('mairie');
  await page.locator('.ant-select-item-option', { hasText: /Mairie/i }).click();
  const ajout = tiroir.getByLabel('Ajouter une activité à la facture');
  await ajout.click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'YOGA' }).first().click();
  await tiroir.getByText('Organisme public (Chorus Pro)').click();
  await zone('Code service').fill('SERVICE-SPORTS');
  await zone("Numéro d'engagement").fill('EJ-2026-0042');
  await page.screenshot({ path: 'vues/chorus-facture.png' });
  await bouton('Enregistrer le brouillon').click();
  await page.locator('.ant-drawer').waitFor({ state: 'hidden' });
  const [brouillon] = await api('GET', '/factures');
  const lue = await api('GET', `/factures/${brouillon.PK_UUID}`);
  assert.equal(lue.CodeService, 'SERVICE-SPORTS');
  assert.equal(lue.NumeroEngagement, 'EJ-2026-0042');
  ok('facture : code service et n° d’engagement enregistrés');

  // Réouverture : section dépliée, valeurs gardées ; émission
  await page.getByRole('row').filter({ hasText: /Mairie/i }).getByRole('button', { name: 'Modifier' }).click();
  assert.equal(await zone('Code service').inputValue(), 'SERVICE-SPORTS');
  await bouton('Émettre la facture').click();
  await page.getByText('Émettre la facture définitive ?').filter({ visible: true }).first().waitFor();
  await page.getByRole('dialog').filter({ hasText: 'Émettre la facture définitive ?' }).getByRole('button', { name: /^Émettre/ }).click();
  const an = new Date().getFullYear();
  await page.getByText(`Facture ${an}-00001 émise`).waitFor();
  assert.ok(await zone('Code service').isDisabled());
  const lien = tiroir.getByRole('link', { name: 'Ouvrir le PDF' });
  const pdf = await (await ctx.request.get(base + (await lien.getAttribute('href')))).body();
  const { writeFile } = await import('node:fs/promises');
  await writeFile('vues/chorus-facture.pdf', pdf);
  const xml = flux(pdf);
  assert.ok(xml.includes('<ram:BuyerReference>SERVICE-SPORTS</ram:BuyerReference>'), 'BT-10 absent');
  assert.ok(xml.includes('<ram:GlobalID schemeID="0009">73282932000074</ram:GlobalID>'), 'BT-46 absent');
  assert.ok(xml.includes('<ram:IssuerAssignedID>EJ-2026-0042</ram:IssuerAssignedID>'), 'BT-13 absent');
  assert.match(xml, /<ram:BuyerTradeParty>.*<ram:ID schemeID="VA">FR44732829320<\/ram:ID>.*<\/ram:BuyerTradeParty>/s, 'BT-48 absent');
  await writeFile('vues/chorus-facture.xml', xml.slice(xml.indexOf('<?xml'), xml.indexOf('</rsm:CrossIndustryInvoice>') + 27));
  ok('émise : SIRET (BT-46), n° de TVA du client (BT-48), code service (BT-10) et n° d’engagement (BT-13) dans le XML joint');
  await page.locator('.ant-drawer-close').click();
  await page.locator('.ant-drawer').waitFor({ state: 'hidden' });

  // Devis : même section, reprise par la facture à l'acceptation
  await page.getByRole('menuitem', { name: 'Devis' }).click();
  await bouton('Nouveau devis').click();
  await zone('Client').fill('mairie');
  await page.locator('.ant-select-item-option', { hasText: /Mairie/i }).click();
  await tiroir.getByLabel('Ajouter une activité au devis').click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'YOGA' }).first().click();
  await tiroir.getByText('Organisme public (Chorus Pro)').click();
  await tiroir.getByText('repris par la facture').waitFor();
  await zone('Code service').fill('SERVICE-CULTURE');
  await zone("Numéro d'engagement").fill('BC-7');
  await bouton('Enregistrer le brouillon').click();
  await page.locator('.ant-drawer').waitFor({ state: 'hidden' });
  const [devis] = await api('GET', '/devis');
  await api('POST', `/devis/${devis.PK_UUID}/emission`, { TTC: 36 });
  const { Facture } = await api('POST', `/devis/${devis.PK_UUID}/acceptation`);
  assert.equal(Facture.CodeService, 'SERVICE-CULTURE');
  assert.equal(Facture.NumeroEngagement, 'BC-7');
  ok('devis : code service et n° d’engagement saisis, repris par la facture à l’acceptation');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 800));
  await page.screenshot({ path: 'vues/chorus-echec.png', fullPage: true });
} finally {
  await nav.close();
}
