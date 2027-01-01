import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';

// Dates du jour : les essais ne dépendent pas de l'année (jamais de date future)
const AUJ = new Date().toLocaleDateString('sv-SE');
const AN = Number(AUJ.slice(0, 4));
// Saison de septembre à août en cours (réglée plus loin)
const SEPT = Number(AUJ.slice(5, 7)) >= 9 ? AN : AN - 1;
const recus = [];
const smtp = createServer((k) => { let t = '', d = false; const r = (x) => k.write(x + '\r\n'); k.on('error', () => {}); r('220 essai ESMTP');
  k.on('data', (m) => { t += m; for (;;) { const f = t.indexOf(d ? '\r\n.\r\n' : '\r\n'); if (f < 0) return; const l = t.slice(0, f); t = t.slice(f + (d ? 5 : 2));
    if (d) { d = false; recus.push(l); r('250 OK'); } else if (/^EHLO/.test(l)) r('250 essai'); else if (/^DATA/.test(l)) { d = true; r('354 OK'); } else if (/^QUIT/.test(l)) { r('221 OK'); k.end(); } else r('250 OK'); } }); });
await new Promise((ok) => smtp.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1440, height: 800 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 300)));
page.on('pageerror', (e) => journal.push('EXCEPTION ' + e.message));
const vue = (n) => page.screenshot({ path: `vues/${n}.png`, animations: 'disabled' });
const bouton = (n) => page.getByRole('button', { name: new RegExp(`(^|loading )${n}$`) });
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 2500)); await vue('echec'); throw e; } };
try {
  await page.goto('http://localhost:5199');
  const api = (m, c, data) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, data]);
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
  await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
  // Depuis le 25/12/2026 : assistant de première ouverture écarté (il couvrirait les écrans)
  await api('GET', '/assistant'); await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' }); await api('PUT', '/assistant', { Etat: 'ecarte' });
  const club = await api('POST', '/membres', { Actif: true, EstUnProspect: true, Entreprise: 'Club Voile' });
  const marc = await api('POST', '/membres', { Actif: true, Nom: 'Éloi', Prenom: 'Marc' });
  await api('POST', '/membres', { Actif: true, Nom: 'Éloi', Prenom: 'Léa', Regroupement: marc.PK_UUID });
  await api('POST', `/membres/${marc.PK_UUID}/adresses`, { Adresse1: '1 rue haute', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France' });
  await api('POST', '/activites', { Code: 'YOGA', Description: 'Cours De Yoga', Tarif: 33.33, TauxTVA: 20, Prestation: false, DateDebut: '2030-01-10', DateFin: null, Duree: 1 });
  await api('POST', '/activites', { Code: 'REDUC', Description: 'Tarif négatif', Tarif: -5, TauxTVA: 20, Prestation: true, Duree: 1 });
  await page.reload();
  const tiroir = page.locator('.ant-drawer').last();
  const zone = (n) => tiroir.getByLabel(n, { exact: true });
  const ligneF = (n) => tiroir.getByRole('group', { name: `Ligne ${n}`, exact: true });
  const totaux = tiroir.getByRole('region', { name: 'Totaux' });
  const choisir = async (liste, texte) => { await liste.click(); await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: texte }).first().click(); };
  const rubrique = (n) => page.getByRole('menuitem', { name: n }).click();
  const ferme = () => page.locator('.ant-drawer').waitFor({ state: 'hidden' });
  const eu = (t) => new RegExp(t.replace(/ /g, '\\s').replace('.', '\\.'));


  const l = (t) => page.getByRole('row').filter({ hasText: t });
  const fen = page.locator('.ant-modal:visible').last();
  const tot = page.getByRole('group', { name: 'Totaux TTC de la liste' });
  const euros = async (t) => { for (const x of t) await tot.getByText(eu(x), { exact: false }).first().waitFor(); };
  const f = await api('POST', '/factures', { MembreUUID: marc.PK_UUID, Type: 380, Lignes: [{ CodeActivite: '', Description: 'Yoga', Quantite: 1, MontantHT: 100, TauxTVA: 20, MotifTVA: '' }], Remise: 0, RemiseCalculee: 0, Remarque: '' });
  await api('POST', `/factures/${f.PK_UUID}/reglements`, { Montant: 30, DateEmission: AUJ, TypePaiement: 'Espèce', NumeroCheque: '', Banque: '', CodeImputation: 'COURS', CotisationSociale: false });
  await rubrique('Caisse');
  await etape('mouvement de facture : classer, ouvrir la facture', async () => {
    const r = l('Acompte (facture non émise)'); await r.waitFor();
    assert.equal(await r.getByRole('button', { name: 'Modifier' }).count(), 0);
    assert.equal(await r.getByRole('button', { name: 'Retirer' }).count(), 0);
    await r.getByRole('button', { name: 'Classer' }).click();
    await fen.getByLabel('Numéro de pièce').fill('R-7'); await bouton('Enregistrer').click();
    await l('Pièce R-7').waitFor();
    await l('Pièce R-7').getByRole('button', { name: 'Facture', exact: true }).click();
    await page.locator('.ant-drawer').getByText('Acomptes reçus').waitFor(); await vue('80-caisse-facture');
    await page.locator('.ant-drawer .ant-drawer-close').click(); await ferme();
  });
  await etape('dépense : TVA calculée, contrôles', async () => {
    await bouton('Nouveau mouvement').click();
    await bouton('Enregistrer').click(); await fen.getByText('La description est obligatoire').waitFor(); await fen.getByText('Le montant est obligatoire').waitFor();
    await fen.getByLabel('Description').fill('Ballons'); await fen.getByLabel('Montant TTC').fill('120');
    await choisir(fen.getByLabel('Taux de TVA'), '20');
    assert.equal(await fen.getByLabel('Dont TVA').inputValue(), '20,00');
    await fen.getByText(eu('100,00 €')).waitFor();
    await fen.getByLabel('Montant TTC').fill('60'); assert.equal(await fen.getByLabel('Dont TVA').inputValue(), '10,00');
    await choisir(fen.getByLabel('Nature du paiement'), 'Chèque'); await fen.getByLabel('Numéro du chèque').fill('0042');
    await fen.getByLabel("Code d'imputation").fill('MATERIEL'); await fen.getByLabel('Numéro de pièce').fill('F-1'); await vue('81-caisse-saisie');
    await fen.getByLabel('Description').click(); await bouton('Enregistrer').click(); await l('Ballons').getByText('Chèque 0042 - Pièce F-1').waitFor();
    await euros(['30,00 €', '-60,00 €', '-30,00 €']);
  });
  await etape('modifier, dupliquer, retirer, corrections', async () => {
    await l('Ballons').getByRole('button', { name: 'Modifier' }).click();
    assert.equal(await fen.getByLabel('Dont TVA').inputValue(), '10,00');
    await fen.getByLabel('Dont TVA').fill('5'); await bouton('Enregistrer').click(); await l('Ballons').getByText(eu('-5,00 €')).waitFor();
    await l('Ballons').getByRole('button', { name: 'Dupliquer' }).click();
    assert.equal(await fen.getByLabel('Numéro de pièce').inputValue(), ''); assert.equal(await fen.getByLabel('Numéro du chèque').inputValue(), '');
    await fen.getByLabel('Description').fill('Filets'); await bouton('Enregistrer').click(); await l('Filets').waitFor(); await vue('82-caisse');
    await l('Filets').getByRole('button', { name: 'Retirer' }).click(); await fen.getByLabel('Motif').fill('Doublon'); await bouton('Retirer').last().click(); await l('Filets').waitFor({ state: 'detached' });
    await bouton('Corrections').click(); await fen.getByText('Retiré : Doublon').waitFor(); await vue('83-caisse-corrections'); await page.keyboard.press('Escape');
    await fen.waitFor({ state: 'hidden' });
  });
  await etape('filtres, export, largeur', async () => {
    await page.locator('.ant-segmented-item', { hasText: 'Dépenses' }).click(); await l('Acompte').waitFor({ state: 'detached' });
    await page.locator('.ant-segmented-item', { hasText: 'Tous' }).click(); await l('Acompte').waitFor();
    await choisir(page.getByLabel("Code d'imputation").first(), 'COURS'); await l('Ballons').waitFor({ state: 'detached' });
    await page.locator('.ant-select').first().hover(); await page.locator('.ant-select-clear').first().click(); await l('Ballons').waitFor();
    await page.getByPlaceholder('Du').click(); await page.getByText("L'année dernière").click(); await page.getByText('Aucun résultat pour ces critères').waitFor();
    await page.locator('.ant-picker-range').hover(); await page.locator('.ant-picker-clear').click(); await l('Ballons').waitFor();
    const [d] = await Promise.all([page.waitForEvent('download'), bouton('Exporter la liste').click()]);
    const c = readFileSync(await d.path(), 'utf8'); console.log(c); assert.match(c, /"Dépense";"Ballons";-55,00 €;-5,00 €;-60,00 €;"Chèque";"0042"/);
    const large = await page.locator('.ant-table-content, .ant-table-body').first().evaluate((e) => e.scrollWidth - e.clientWidth); assert.equal(large, 0, 'défilement horizontal');
  });
  await etape('justificatifs : joindre, voir, supprimer, saisie', async () => {
    const pdf = { name: 'facture.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 essai') };
    await l('Ballons').getByRole('button', { name: /^Justificatifs de/ }).click(); await fen.getByText('Aucun justificatif').waitFor();
    await fen.locator('input[type=file]').last().setInputFiles(pdf); await fen.getByText('facture.pdf', { exact: true }).waitFor();
    await fen.locator('input[type=file]').last().setInputFiles(pdf); await fen.getByText('facture (2).pdf').waitFor(); await vue('90-justificatifs');
    await fen.locator('input[type=file]').last().setInputFiles({ name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('non') }); await page.getByText('doit être un PDF ou une image').waitFor();
    await fen.getByRole('button', { name: 'Supprimer facture (2).pdf' }).click(); await page.locator('.ant-popover:visible').getByRole('button', { name: 'Supprimer' }).click(); await fen.getByText('facture (2).pdf').waitFor({ state: 'detached' });
    const lacher = async (cible, noms) => { const dt = await page.evaluateHandle((n) => { const d = new DataTransfer(); for (const [nom, type] of n) d.items.add(new File([type === 'application/pdf' ? '%PDF-1.4' : 'x'], nom, { type })); return d; }, noms); for (const e of ['dragenter', 'dragover', 'drop']) await cible.dispatchEvent(e, { dataTransfer: dt }); };
    const zoneD = fen.locator('.ant-upload-drag .ant-upload-btn');
    await lacher(zoneD, [['ticket.pdf', 'application/pdf'], ['releve.pdf', 'application/pdf'], ['note.txt', 'text/plain']]);
    await fen.getByText('ticket.pdf').waitFor(); await fen.getByText('releve.pdf').waitFor(); await page.getByText('Seuls les PDF et les images').first().waitFor(); await vue('93-glisser');
    assert.equal(await fen.getByText('note.txt').count(), 0); assert.equal(await fen.getByRole('button', { name: /^Supprimer / }).count(), 3);
    assert.ok(await page.evaluate(() => { const d = new DataTransfer(); d.items.add(new File(['x'], 'a.pdf')); const e = new DragEvent('drop', { dataTransfer: d, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }), 'lâcher hors zone');
    for (const n of ['ticket', 'releve']) { await fen.getByRole('button', { name: `Supprimer ${n}.pdf` }).click(); await page.locator('.ant-popover:visible').getByRole('button', { name: 'Supprimer' }).click(); await fen.getByText(`${n}.pdf`).waitFor({ state: 'detached' }); }
    await bouton('Fermer').last().click(); await fen.waitFor({ state: 'hidden' }); await l('Ballons').getByText('1 justificatif', { exact: true }).waitFor();
    await l('Ballons').getByRole('button', { name: 'Retirer' }).click(); await fen.getByLabel('Motif').fill('x'); await bouton('Retirer').last().click(); await fen.getByText("supprimer d'abord").waitFor(); await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    await bouton('Nouveau mouvement').click(); await fen.getByLabel('Description').fill('Affiches'); await fen.getByLabel('Montant TTC').fill('10');
    await choisir(fen.getByLabel('Nature du paiement'), 'Espèce'); await lacher(zoneD, [['facture.pdf', 'application/pdf']]); await fen.getByText('facture.pdf').waitFor(); await fen.getByText('facture.pdf').scrollIntoViewIfNeeded(); await vue('91-saisie-justificatif'); await bouton('Enregistrer').click();
    await l('Affiches').getByText('1 justificatif', { exact: true }).waitFor(); await vue('92-caisse-justificatifs');
    const id = (await api('GET', '/caisse')).find((m) => m.Description === 'Affiches').PK_UUID; const [d] = await api('GET', `/caisse/${id}/justificatifs`);
    await api('DELETE', `/caisse/${id}/justificatifs/${d.PK_UUID}`); await api('POST', `/caisse/${id}/retrait`, { Motif: 'Essai' });
    await rubrique('Factures'); await rubrique('Caisse'); await l('Ballons').waitFor(); await bouton('Corrections').click(); await fen.getByText('Justificatif supprimé : facture (2).pdf').waitFor(); await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    const large = await page.locator('.ant-table-content, .ant-table-body').first().evaluate((e) => e.scrollWidth - e.clientWidth); assert.equal(large, 0, 'défilement horizontal');
  });
  await etape('corrections : période, impression, export', async () => {
    for (let i = 0; i < 45; i++) { const { PK_UUID } = await api('POST', '/caisse', { Recette: false, DateEmission: AUJ, Description: `Essai <b>${i}</b>`, MontantTTC: 10, MontantTVA: 0, TypePaiement: 'CB', NumeroCheque: '', CodeImputation: '', PieceNumero: '', CotisationSociale: false }); await api('POST', `/caisse/${PK_UUID}/retrait`, { Motif: 'Doublon' }); }
    const nb = (await api('GET', '/caisse/corrections')).length;
    await bouton('Corrections').click(); await fen.getByText(`${nb} corrections`).waitFor(); await vue('94-corrections');
    await bouton('Imprimer').click(); const f = page.frameLocator('#impression'); await f.getByText(`Corrections de la caisse (${nb})`).waitFor({ state: 'attached' });
    assert.equal(await f.locator('tr.ligne').count(), nb); assert.equal(await f.locator('b').count(), 0);
    const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'corrections.pdf', preferCSSPageSize: true }); await p2.close();
    const [d] = await Promise.all([page.waitForEvent('download'), fen.getByRole('button', { name: 'Exporter' }).click()]); const c = readFileSync(await d.path(), 'utf8').split('\r\n'); assert.equal(c.length, nb + 1); console.log(c[0], '\n', c.find((x) => /Modification/.test(x)), '\n', c.find((x) => /Retrait/.test(x)));
    await fen.getByPlaceholder('Du').click(); await page.locator('.ant-picker-dropdown:visible').getByText("L'année dernière").click(); await fen.getByText('Aucune correction pendant cette période').waitFor(); assert.ok(await bouton('Imprimer').isDisabled());
    await bouton('Close').click().catch(() => page.locator('.ant-modal-close').last().click()); await fen.waitFor({ state: 'hidden' });
  });
  await etape('vérification, puis mouvement inverse', async () => {
    const boutonV = page.getByRole('button', { name: /^(check )?Vérifier/ }).first();
    assert.ok(await boutonV.isDisabled());
    await page.getByLabel('Choisir Ballons').check(); await page.getByRole('button', { name: 'Vérifier (1)' }).click();
    await fen.getByText('sans retour possible').waitFor(); await vue('85-verifier'); await fen.getByRole('button', { name: 'Vérifier' }).click();
    await l('Ballons').getByText('Vérifié', { exact: true }).waitFor();
    assert.equal(await l('Ballons').getByRole('button', { name: 'Modifier' }).count(), 0);
    await l('Ballons').getByRole('button', { name: 'Inverser' }).click(); await fen.getByLabel('Motif').fill('Rendus au magasin'); await vue('86-inverser');
    await bouton('Créer le mouvement inverse').click(); await l('Annulation (Rendus au magasin)').waitFor(); await l('Annulé').first().waitFor(); await vue('87-inverse');
    assert.equal(await page.getByRole('button', { name: 'Inverser' }).count(), 0);
    await euros(['0,00 €']);
  });
  await etape('chèque refusé sur une facture payée, reçu refait', async () => {
    await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '1 rue du Test', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Email: 'club@exemple.fr', SIRET: '73282932000074', APE: '9312Z' });
    await api('PUT', '/parametres/facturation', { ...(await api('GET', '/parametres/facturation')), IBAN: 'FR7630006000011234567890189' }).catch((e) => console.log('      facturation :', e.message.slice(0, 300)));
    const f2 = await api('POST', '/factures', { MembreUUID: marc.PK_UUID, Type: 380, Lignes: [{ CodeActivite: '', Description: 'Stage', Quantite: 1, MontantHT: 50, TauxTVA: 20, MotifTVA: '' }], Remise: 0, RemiseCalculee: 0, Remarque: '' });
    const emise = await api('POST', `/factures/${f2.PK_UUID}/emission`, { TTC: 60, SansEmail: true });
    const payer = () => api('POST', `/factures/${f2.PK_UUID}/reglements`, { Montant: 60, DateEmission: AUJ, TypePaiement: 'Chèque', NumeroCheque: '77', Banque: 'BNP', CodeImputation: '', CotisationSociale: false });
    await payer(); assert.equal((await api('POST', `/factures/${f2.PK_UUID}/recu`)).QuittanceNumero, 1);
    await rubrique('Factures'); await rubrique('Caisse');
    await page.getByLabel(`Choisir ${emise.IDFacture}`).check(); await page.getByRole('button', { name: 'Vérifier (1)' }).click(); await fen.getByRole('button', { name: 'Vérifier' }).click();
    await l(emise.IDFacture).getByRole('button', { name: 'Inverser' }).click(); await fen.getByText('de nouveau à payer sur la facture').waitFor(); await fen.getByLabel('Motif').fill('Chèque refusé'); await bouton('Créer le mouvement inverse').click();
    await l('Annulation (Chèque refusé)').waitFor(); await fen.waitFor({ state: 'hidden' });
    await l('Annulation (Chèque refusé)').getByRole('button', { name: 'Facture', exact: true }).click();
    const t = page.locator('.ant-drawer'); await t.getByText('Annulation', { exact: true }).waitFor(); await t.getByText('Annulé', { exact: true }).waitFor(); await vue('88-facture-inverse');
    await t.locator('.ant-drawer-close').click(); await ferme();
    const lue = await api('GET', `/factures/${f2.PK_UUID}`); assert.deepEqual([lue.Statut, lue.Reste, lue.QuittanceNumero], [2, 60, 0]);
    await payer(); assert.equal((await api('POST', `/factures/${f2.PK_UUID}/recu`)).QuittanceNumero, 2);
    const b64 = await page.evaluate(async (id) => { const r = await fetch(`/api/factures/${id}/recu`); const o = new Uint8Array(await r.arrayBuffer()); let s = ''; for (const x of o) s += String.fromCharCode(x); return btoa(s); }, f2.PK_UUID); writeFileSync('recu-c.pdf', Buffer.from(b64, 'base64'));
  });
  await etape('imputations : renommer, réunir', async () => {
    for (const [an, code, r, m] of [[AN - 4, 'Cours', true, 4200], [AN - 4, 'Loyer', false, 1800], [AN - 3, 'Cours', true, 5100.5], [AN - 3, 'Loyer', false, 1850], [AN - 3, 'Déplacements et hébergement des équipes', false, 4300], [AN - 1, 'Buvette', true, 640], [AN - 1, 'loyer', false, 1900], [AN - 1, 'Yoga', true, 900]]) await api('POST', '/caisse', { Recette: r, DateEmission: `${an}-02-01`, Description: `${code} ${an}`, MontantTTC: m, MontantTVA: 0, TypePaiement: 'CB', NumeroCheque: '', CodeImputation: code, PieceNumero: '', CotisationSociale: false });
    await rubrique('Factures'); await rubrique('Caisse'); await bouton('Imputations').click(); await fen.getByText('Buvette').waitFor(); await vue('95-imputations');
    await fen.getByRole('button', { name: 'Renommer Yoga' }).click(); await page.getByLabel('Nouveau code').fill('cours'); await page.getByText('Les codes seront réunis').waitFor(); await page.waitForTimeout(500); await vue('96-fusion');
    await page.getByRole('button', { name: 'Renommer', exact: true }).last().click(); await page.getByText('Renommages déjà faits').waitFor(); await page.getByLabel('Nouveau code').waitFor({ state: 'detached' });
    await fen.getByRole('button', { name: 'Renommer Loyer', exact: true }).click(); await page.getByText('« loyer » : même code').waitFor(); await page.getByLabel('Nouveau code').fill('Salle'); await page.getByRole('button', { name: 'Renommer', exact: true }).last().click(); await page.getByLabel('Nouveau code').waitFor({ state: 'detached' });
    const c = (await api('GET', '/caisse/imputations')).Codes; assert.equal(c.find((x) => x.Code === 'Salle').Mouvements, 3); assert.equal(c.filter((x) => /cours/i.test(x.Code)).length, 1);
    await vue('97-imputations-apres'); await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
  });
  await etape('graphique', async () => {
    await vue('100-entete');
    await bouton('Graphique').click(); await fen.getByRole('img', { name: new RegExp(`^${AN - 2} : Recettes 0,00`) }).waitFor(); await page.waitForTimeout(600); await fen.getByRole('img', { name: new RegExp(`^${AN - 3}`) }).hover(); await page.locator('.ant-tooltip:visible').getByText(eu('5 100,50 €')).waitFor(); await page.waitForTimeout(900); assert.ok(await page.locator('.ant-tooltip:visible').count()); await vue('98-graphique');
    await fen.locator('.ant-segmented-item', { hasText: 'Par imputation' }).click(); await fen.getByRole('img', { name: /^Salle/ }).waitFor(); await page.mouse.move(5, 5); await page.waitForTimeout(400); await vue('99-graphique-codes');
    await bouton('Imprimer').click(); const f = page.frameLocator('#impression'); await f.getByText(new RegExp(`par code d'imputation, (${AN - 4}|${AN - 3}) à ${AN}`)).waitFor({ state: 'attached' });
    const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'graphique.pdf', preferCSSPageSize: true }); await p2.close();
    await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
    const large = await page.locator('.ant-table-content, .ant-table-body').first().evaluate((e) => e.scrollWidth - e.clientWidth); assert.equal(large, 0, 'défilement horizontal');
  });
  await etape('saison : réglage, graphiques caisse et factures, période', async () => {
    await rubrique('Paramètres'); await page.getByRole('tab', { name: 'Options' }).click(); await choisir(page.getByLabel('Début de la saison de gestion'), '1er septembre'); await vue('101-saison'); await bouton('Enregistrer').click();
    for (let i = 0; i < 40 && (await api('GET', '/parametres/options')).DebutSaison !== 9; i++) await page.waitForTimeout(100);
    await rubrique('Caisse'); await bouton('Graphique').click(); await fen.getByText('Par saison').waitFor(); await fen.getByRole('img', { name: new RegExp(`^${SEPT}-${SEPT + 1} : Recettes`) }).waitFor(); await page.waitForTimeout(500); await vue('102-caisse-saison');
    await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
    await page.getByPlaceholder('Du').click(); await page.getByText('Cette saison').click(); assert.equal(await page.getByPlaceholder('Du').inputValue(), `01/09/${SEPT}`); assert.equal(await page.getByPlaceholder('Au').inputValue(), `31/08/${SEPT + 1}`);
    await page.locator('.ant-picker-range').hover(); await page.locator('.ant-picker-clear').click();
    const f3 = await api('POST', '/factures', { MembreUUID: marc.PK_UUID, Type: 380, Lignes: [{ CodeActivite: 'YOGA', Description: 'Yoga', Quantite: 3, MontantHT: 100, TauxTVA: 20, MotifTVA: '' }], Remise: 10, RemiseCalculee: 0, Remarque: '' });
    await api('POST', `/factures/${f3.PK_UUID}/emission`, { TTC: 324, SansEmail: true });
    await rubrique('Factures'); await bouton('Graphique').click(); await fen.getByRole('img', { name: eu(`${SEPT}-${SEPT + 1} : Facturé 384,00 €, Payé 60,00 €, Reste à payer 324,00 €`) }).waitFor(); await page.waitForTimeout(500); await vue('103-factures');
    await fen.locator('.ant-segmented-item', { hasText: 'Par activité' }).click(); await fen.getByRole('img', { name: eu('YOGA : Facturé 324,00 €') }).waitFor(); await vue('104-factures-activites');
    await bouton('Imprimer').click(); const f = page.frameLocator('#impression'); await f.getByText(`Facturé TTC par activité, ${SEPT}-${SEPT + 1}`).waitFor({ state: 'attached' });
    await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
  });
  await etape('journal imprimé avec empreinte, clé des sceaux, code retrouvé', async () => {
    await rubrique('Caisse'); await l('Ballons').first().waitFor();
    await bouton('Imprimer le journal').click(); const f = page.frameLocator('#impression'); await f.getByText('Journal de caisse').first().waitFor({ state: 'attached' });
    await f.getByText(/Empreinte de la caisse au/).waitFor({ state: 'attached' });
    const code = await f.locator('span', { hasText: /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/ }).innerText();
    const dernier = (await api('GET', '/sceaux/empreintes')).Caisse; assert.equal(code, dernier.Code);
    assert.equal(await f.locator('tbody tr.ligne').count(), (await api('GET', '/caisse')).length);
    const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'journal.pdf', preferCSSPageSize: true }); await p2.close();
    await rubrique('Paramètres'); await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click();
    await bouton('Créer la clé des sceaux').click(); await page.locator('.ant-modal-confirm').getByRole('button', { name: 'Créer la clé' }).click();
    await page.getByText(/Clé en service depuis le/).waitFor(); assert.equal(await bouton('Créer la clé des sceaux').count(), 0);
    await page.getByLabel('Code de contrôle').fill(code.replace(/-/g, '').toLowerCase()); await bouton('Vérifier le code').click();
    await page.getByText(/Caisse : code retrouvé/).waitFor();
    await page.getByLabel('Code de contrôle').fill('0000-0000-0000'); await bouton('Vérifier le code').click();
    await page.getByText('Aucune pièce ne porte le code 0000-0000-0000').waitFor(); await vue('89b-empreinte');
    await rubrique('Caisse'); await l('Ballons').first().waitFor();
  });
  await etape('contrôle de la caisse', async () => {
    await rubrique('Paramètres'); await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click(); await bouton('Contrôler la caisse').click();
    await page.getByText('4 mouvement(s) : aucune anomalie').waitFor(); await vue('89-controle'); await rubrique('Caisse'); await l('Ballons').first().waitFor();
  });
  await etape('corrections de la caisse réservées : option, administrateur toujours autorisé', async () => {
    await rubrique('Paramètres'); await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click();
    const option = page.getByLabel('Réserver les corrections de la caisse');
    assert.equal(await option.isChecked(), false);
    await option.check(); await option.locator('xpath=ancestor::form').getByRole('button', { name: /Enregistrer/ }).click();
    await page.getByText('Paramètres enregistrés').waitFor(); await vue('89c-corrections-reservees');
    assert.equal((await api('GET', '/parametres/corrections')).Restreindre, true);
    // Administrateur : boutons de correction toujours là
    await rubrique('Caisse'); await l('Ballons').first().waitFor();
    assert.ok(await page.getByRole('button', { name: /Modifier|Inverser/ }).count() > 0);
    await api('PUT', '/parametres/corrections', { Restreindre: false });
  });
  await etape('association exonérée : recette sans TVA', async () => {
    await api('PUT', '/parametres/facturation', { ...(await api('GET', '/parametres/facturation')), ExonerationTVA: '293B' });
    await bouton('Nouveau mouvement').click(); await page.waitForTimeout(300);
    await fen.locator('.ant-segmented-item', { hasText: 'Recette' }).click();
    await fen.getByText("L'association est exonérée").waitFor(); assert.ok(await fen.getByLabel('Dont TVA').isDisabled()); assert.ok(await fen.getByLabel('Taux de TVA').isDisabled());
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
  });
  await etape('avertissement « aide au suivi » : seulement si l’association est soumise à la TVA', async () => {
    const avis = page.getByText('Une aide au suivi, pas une caisse certifiée');
    // 293B (étape précédente) : pas d'avertissement
    await rubrique('Factures'); await rubrique('Caisse'); await l('Ballons').first().waitFor();
    assert.equal(await avis.count(), 0);
    for (const ExonerationTVA of ['mixte', 'aucune']) {
      await api('PUT', '/parametres/facturation', { ...(await api('GET', '/parametres/facturation')), ExonerationTVA });
      await rubrique('Factures'); await rubrique('Caisse'); await avis.waitFor();
    }
    assert.match(await page.getByRole('link', { name: 'En savoir plus' }).getAttribute('href'), /caisse\.html#une-aide-au-suivi-pas-une-caisse-certifiee$/);
    await vue('90-aide-au-suivi');
    await api('PUT', '/parametres/facturation', { ...(await api('GET', '/parametres/facturation')), ExonerationTVA: '293B' });
    await rubrique('Factures'); await rubrique('Caisse'); await l('Ballons').first().waitFor();
  });
  await etape('petit écran', async () => { await page.setViewportSize({ width: 390, height: 800 }); await page.waitForTimeout(300); await vue('84-caisse-telephone');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); });
} catch (e) { process.exitCode = 1; console.log('ARRET', e.message.slice(0, 200)); }
console.log('JOURNAL', [...new Set(journal)]);
await nav.close(); process.exit();
