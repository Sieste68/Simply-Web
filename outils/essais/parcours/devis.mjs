import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR' });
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

  const an = new Date().getFullYear();
  await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '1 rue du Test', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Email: 'club@exemple.fr', SIRET: '73282932000074', APE: '9312Z' });
  await api('PUT', '/parametres/lettres-types', { MailFacture: '', MailDevis: '', MailRecu: '', ConditionsSpecifiques: 'Acompte de 30 % à la commande.\nAnnulation gratuite jusqu’à 7 jours avant.' });
  await api('POST', '/membres', { Actif: true, Nom: 'Sansadresse', Prenom: 'Luc' });
  const l = (t) => page.getByRole('row').filter({ hasText: t });
  await api('PUT', '/parametres/options', { ...(await api('GET', '/parametres/options')), DevisValiditeMois: 1 });
  await etape('nouveau devis, totaux, aperçu', async () => {
    await rubrique('Devis');
    await page.getByText('Aucun devis dans cette liste').waitFor();
    await bouton('Nouveau devis').click();
    await zone('Client').fill('lea');
    await page.locator('.ant-select-item-option', { hasText: 'ÉLOI Léa (facturation à ÉLOI Marc)' }).click();
    const d1 = new Date(); d1.setMonth(d1.getMonth() + 1); assert.equal(await zone("Valable jusqu'au").inputValue(), d1.toLocaleDateString('fr-FR'));
    const ajout = tiroir.getByLabel('Ajouter une activité au devis');
    await choisir(ajout, 'YOGA'); await choisir(ajout, 'YOGA');
    await page.getByText('YOGA est déjà dans le devis : quantité portée à 2').waitFor();
    await zone('Remise HT').fill('10');
    await zone('Remarque').fill('Selon votre demande');
    await totaux.getByText(eu('71,99 €')).waitFor();
    const [onglet] = await Promise.all([ctx.waitForEvent('page'), bouton('Aperçu PDF').click()]);
    await onglet.close();
    await tiroir.getByText('Brouillon de devis').waitFor();
    await vue('60-devis-brouillon');
  });
  await etape('émission, puis figé', async () => {
    await bouton('Émettre le devis').click();
    const m = page.locator('.ant-modal-confirm'); await m.getByText('Il recevra son numéro').waitFor();
    await page.waitForTimeout(300); await vue('61-devis-emission');
    await bouton('Émettre').click();
    await tiroir.getByText(`Devis D${an}-00001`, { exact: true }).waitFor();
    await tiroir.getByText('En attente').waitFor();
    assert.ok(await zone('Remarque').isDisabled());
    await page.waitForTimeout(300); await vue('62-devis-emis');
    await page.locator('.ant-drawer-close').click(); await ferme();
  });
  await etape('liste : accepté sans ouvrir, brouillon de facture montré', async () => {
    await vue('63-devis-liste');
    const x = await page.locator('.ant-table-content, .ant-table-body').first().evaluate((e) => e.scrollWidth - e.clientWidth); assert.ok(x <= 0, `défilement ${x}`);
    await l(`D${an}-00001`).getByRole('button', { name: 'Accepté' }).click();
    await bouton('Devis accepté').click();
    await tiroir.getByText('Brouillon de facture').waitFor();
    await page.waitForFunction((v) => [...document.querySelectorAll('textarea')].some((t) => t.value === v), `Conforme au devis D${an}-00001`);
    await totaux.getByText(eu('71,99 €')).waitFor();
    await page.waitForTimeout(300); await vue('64-facture-du-devis');
    await page.locator('.ant-drawer-close').click(); await ferme();
    await l(`D${an}-00001`).getByText('Accepté').waitFor();
    await l(`D${an}-00001`).getByRole('button', { name: 'Afficher' }).click();
    await tiroir.getByText('la facture est en brouillon').waitFor();
    await page.waitForTimeout(300); await vue('65-devis-accepte');
  });
  await etape('duplication, contrôle, refus', async () => {
    await bouton('Dupliquer').click();
    await tiroir.getByText('Brouillon de devis').waitFor();
    await bouton('Émettre le devis').click(); await bouton('Émettre').click();
    await tiroir.getByText(`Devis D${an}-00002`, { exact: true }).waitFor();
    await tiroir.getByRole('button', { name: 'Refusé' }).click();
    await bouton('Devis refusé').click();
    await tiroir.locator('.ant-tag', { hasText: 'Refusé' }).waitFor();
    await page.locator('.ant-drawer-close').click(); await ferme();
    await page.locator('.ant-segmented-item', { hasText: 'Refusés' }).click();
    await l(`D${an}-00002`).waitFor(); await l(`D${an}-00001`).waitFor({ state: 'hidden' });
    await bouton('Nouveau devis').click();
    await zone('Client').fill('sansadresse'); await page.locator('.ant-select-item-option', { hasText: 'SANSADRESSE Luc' }).click();
    await bouton('Émettre le devis').click();
    await page.locator('.ant-modal-confirm-title', { hasText: 'Devis non émis : à corriger' }).waitFor();
    await page.getByText('Le devis ne contient aucune ligne').waitFor();
    await page.waitForTimeout(300); await vue('66-devis-problemes');
    await page.locator('.ant-modal-confirm').getByRole('button').click();
    await page.locator('.ant-drawer-close').click(); await ferme();
  });
  await etape('fiche membre, puis option désactivée', async () => {
    await rubrique('Membres');
    await page.getByRole('cell', { name: 'ÉLOI Marc' }).first().click();
    await tiroir.getByRole('tab', { name: 'Devis' }).click();
    await tiroir.getByText(`D${an}-00002`).waitFor();
    await page.waitForTimeout(300); await vue('67-devis-membre');
    const y = await tiroir.locator('.ant-table-content').evaluate((e) => e.scrollWidth - e.clientWidth); assert.ok(y <= 0, `défilement ${y}`);
    await page.locator('.ant-drawer-close').click(); await ferme();
    const o = await api('GET', '/parametres/options');
    await api('PUT', '/parametres/options', { ...o, DevisActif: false });
    await rubrique('Factures');
    await page.getByRole('menuitem', { name: 'Devis' }).waitFor({ state: 'hidden' });
    await rubrique('Paramètres'); await page.getByRole('tab', { name: 'Options' }).or(page.getByRole('menuitem', { name: 'Options' })).first().click(); await page.getByLabel("Durée de validité d'un devis").waitFor(); await page.waitForTimeout(300); await vue('69-options');
    await api('PUT', '/parametres/options', o);
  });
  await etape('PDF pour contrôle', async () => {
    const liste = await api('GET', '/devis');
    const { PK_UUID } = liste.find((d) => d.IDDevis.endsWith('1'));
    const m = liste[0].MembreUUID;
    const long = await api('POST', '/devis', { MembreUUID: m, ValidTo: '2099-12-31', Remise: 0, RemiseCalculee: 0, Remarque: '', Lignes: Array.from({ length: 45 }, (_, i) => ({ CodeActivite: 'L' + i, Description: 'Ligne ' + i, Quantite: 1, MontantHT: 10, TauxTVA: i % 2 ? 20 : 5.5, MotifTVA: '' })) });
    for (const [nom, id] of [['devis', PK_UUID], ['devis-brouillon-long', long.PK_UUID]]) {
      const o = await page.evaluate(async (u) => [...new Uint8Array(await (await fetch(u)).arrayBuffer())], `/api/devis/${id}/pdf`);
      writeFileSync(`vues/${nom}.pdf`, Buffer.from(o));
    }
  });
  await etape('petit écran', async () => {
    await page.setViewportSize({ width: 390, height: 800 }); await page.reload();
    await page.getByRole('button', { name: 'Menu' }).click(); await rubrique('Devis');
    await page.locator('.ant-table-row').first().waitFor(); await vue('67-liste-devis-telephone');
    // Liste : aucun débordement de la page (le tableau défile dans son propre cadre)
    const trop = await page.evaluate(() => { const l = document.documentElement.clientWidth; return { ecart: document.documentElement.scrollWidth - l, elements: [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > l + 1 && !e.closest('.ant-table-content, .ant-table-body')).slice(0, 8).map((e) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')} ${Math.round(e.getBoundingClientRect().right)}`) }; });
    assert.ok(trop.ecart <= 0, `liste des devis : débordement ${trop.ecart} px ${JSON.stringify(trop.elements)}`);
    // Dernier filtre, hors de l'écran au départ : atteint en faisant défiler la barre
    await page.locator('.ant-segmented-item', { hasText: 'Refusés' }).click();
    await page.locator('.ant-segmented-item-selected', { hasText: 'Refusés' }).waitFor();
    await page.locator('.ant-segmented-item', { hasText: 'Tous' }).click();
    await bouton('Nouveau devis').click(); await page.waitForTimeout(300); await vue('68-devis-telephone');
    const large = await tiroir.locator('.ant-drawer-body').evaluate((e) => e.scrollWidth - e.clientWidth); assert.ok(large <= 0, `débordement ${large}`);
  });
} catch (e) { process.exitCode = 1; console.log('ARRET', e.message.slice(0, 200)); }
console.log('JOURNAL', [...new Set(journal)]);
await nav.close();
