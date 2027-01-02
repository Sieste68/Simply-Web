import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR' });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const journal = [];
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && journal.push(m.text().slice(0, 300)));
page.on('pageerror', (e) => journal.push('EXCEPTION ' + e.message));
const vue = (n) => page.screenshot({ path: `vues/${n}.png`, animations: 'disabled', fullPage: true });
const bouton = (n, dans = page) => dans.getByRole('button', { name: new RegExp(`(^|loading )${n}$`) });
const etape = async (nom, f) => { try { await f(); console.log('OK   ', nom); } catch (e) { process.exitCode = 1; console.log('ECHEC', nom, '\n', e.message.slice(0, 2500)); await vue('echec'); throw e; } };
const date = async (dans, label, texte) => { const c = dans.getByLabel(label, { exact: true }); await c.click(); await c.fill(texte); await c.press('Enter'); };
const choisir = async (liste, texte) => { await liste.click(); await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: texte }).first().click(); };
try {
  await page.goto('http://localhost:5199');
  const api = (m, c, data) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, data]);
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'JD', Nom: 'Dupont', Prenom: 'Jean', Email: 'jd@exemple.fr', MotDePasse: 'Secret-2026!x', Confirmation: 'Secret-2026!x' });
  await api('POST', '/connexion', { Initiales: 'JD', MotDePasse: 'Secret-2026!x' });
  // Depuis le 25/12/2026 : assistant de première ouverture écarté (il couvrirait les écrans)
  await api('GET', '/assistant'); await api('PUT', '/parametres/association', { Nom: 'Club Essai', Adresse1: '', Adresse2: '', CP: '', Ville: '', Email: '', SIRET: '', APE: '' }); await api('PUT', '/assistant', { Etat: 'ecarte' });
  const marie = await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Marie', Civilite: false, DatedeNaissance: '1975-04-12' });
  await api('POST', `/membres/${marie.PK_UUID}/adresses`, { Adresse1: '3 rue Haute', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France', DefautCourrier: true });
  await api('PUT', '/parametres/association', { Nom: 'Club des Lilas', Adresse1: '1 rue du Stade', Adresse2: '', CP: '67100', Ville: 'Strasbourg', Email: '', SIRET: '', APE: '' });
  await api('POST', '/membres', { Actif: true, Nom: 'Durand', Prenom: 'Paul', Civilite: true });
  await api('POST', '/membres', { Actif: true, Entreprise: 'ACME' });
  await api('POST', '/membres', { Actif: false, Nom: 'Bernard', Prenom: 'Luc' });
  await api('POST', '/membres', { Actif: true, Nom: 'Prospect', Prenom: 'Pierre', EstUnProspect: true });
  await api('POST', '/membres', { Actif: false, Nom: 'Ancien', Prenom: 'Alain', DateSortie: '2025-01-01' });
  await page.reload();

  await etape('rubrique Bureau, liste vide', async () => {
    await page.getByRole('menuitem', { name: 'Bureau' }).click();
    await page.getByText('Aucun mandat enregistré').waitFor();
    assert.equal(await bouton('Nouveau mandat').isDisabled(), true);
  });

  await etape('mandat vide : fin avant début refusée, puis créé', async () => {
    await bouton('Mandat vide').click();
    const fen = page.getByRole('dialog');
    await fen.getByText('Nouveau mandat vide').waitFor();
    assert.equal(await bouton('Ajouter une personne', fen).isDisabled(), true);
    await date(fen, 'Début du mandat', '01/09/2024');
    await date(fen, 'Fin du mandat', '31/08/2024');
    await bouton('Créer le mandat', fen).click();
    await fen.getByText('La fin ne peut pas précéder le début').waitFor();
    await date(fen, 'Fin du mandat', '31/08/2027');
    await date(fen, 'AG qui a élu ce bureau', '07/09/2024');
    await fen.getByLabel('Description').fill('Bureau élu en 2024');
    await bouton('Créer le mandat', fen).click();
    await fen.getByText('Mandat 01/09/2024 - 31/08/2027').waitFor();
  });

  await etape('personnes : ajout, accord féminin, ordre, entreprise absente', async () => {
    const fen = page.getByRole('dialog').first();
    await bouton('Ajouter une personne', fen).click();
    const ajout = page.getByRole('dialog').filter({ hasText: 'Ajouter une personne' }).last();
    await ajout.getByLabel('Membre').click();
    const options = await page.locator('.ant-select-dropdown:visible .ant-select-item-option').allTextContents();
    assert.equal(options.some((o) => o.includes('ACME')), false, 'entreprise proposée');
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'DURAND' }).click();
    await ajout.getByLabel('Fonction').fill('trésorier');
    await bouton('Ajouter', ajout).click();
    await fen.getByRole('cell', { name: 'Trésorier', exact: true }).waitFor();

    await bouton('Ajouter une personne', fen).click();
    const ajout2 = page.getByRole('dialog').filter({ hasText: 'Ajouter une personne' }).last();
    await choisir(ajout2.getByLabel('Membre'), 'MARTIN');
    await ajout2.getByLabel('Fonction').fill('Prési');
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'Président' }).first().click();
    await bouton('Ajouter', ajout2).click();
    await fen.getByRole('cell', { name: 'Présidente', exact: true }).waitFor();
    const lignes = await fen.locator('.ant-table-tbody tr.ant-table-row').allTextContents();
    assert.match(lignes[0], /Présidente.*Madame MARTIN Marie/);
    assert.match(lignes[1], /Trésorier.*Monsieur DURAND Paul/);
    await vue('b1-fiche');
  });

  await etape('fonction libre modifiée', async () => {
    const fen = page.getByRole('dialog').first();
    await fen.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DURAND' }).getByRole('button', { name: 'Fonction' }).click();
    const f = page.getByRole('dialog').filter({ hasText: 'Fonction de Paul DURAND' });
    await f.getByLabel('Fonction').fill('chargé de communication');
    await bouton('Enregistrer', f).click();
    await fen.getByRole('cell', { name: 'Chargé de communication', exact: true }).waitFor();
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    await page.getByRole('row', { name: /01\/09\/2024 - 31\/08\/2027.*En cours/ }).waitFor();
  });

  await etape('nouveau mandat recopié : chevauchement puis clôture', async () => {
    await bouton('Nouveau mandat').click();
    const n = page.getByRole('dialog').filter({ hasText: 'Recopie du mandat' });
    await n.getByText('2 personne(s) reprise(s)').waitFor();
    // fin connue : pas de case de clôture
    assert.equal(await n.getByText('Terminer le mandat précédent').count(), 0);
    await date(n, "Date de l'AG qui élit le nouveau bureau", '06/09/2025');
    await bouton('Créer le mandat', n).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat depuis le 06/09/2025' });
    await fen.getByText("Les dates de ce mandat chevauchent celles d'un autre mandat.").waitFor();
    await fen.getByRole('cell', { name: 'Présidente', exact: true }).waitFor();
    await vue('b2-chevauchement');
    // fin du mandat précédent corrigée : plus de chevauchement
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Ouvrir' }).click();
    const ancien = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await ancien.getByText('chevauchent').waitFor();
    await date(ancien, 'Fin du mandat', '05/09/2025');
    await bouton('Enregistrer', ancien).click();
    await page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024 - 05/09/2025' }).waitFor();
    assert.equal(await page.getByRole('dialog').getByText('chevauchent').count(), 0);
    await page.getByRole('dialog').locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    const lignes = await page.locator('.ant-table-tbody tr.ant-table-row').allTextContents();
    assert.match(lignes[0], /depuis le 06\/09\/2025.*En cours/);
    assert.equal(lignes.some((l) => l.includes('Chevauchement')), false);
    await vue('b3-liste');
  });

  await etape('retrait puis suppression du mandat', async () => {
    await page.getByRole('row', { name: /06\/09\/2025/ }).getByRole('button', { name: 'Ouvrir' }).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat depuis le 06/09/2025' });
    await fen.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DURAND' }).getByRole('button', { name: 'Retirer' }).click();
    await page.getByRole('dialog').filter({ hasText: 'Retirer Paul DURAND de ce mandat ?' }).getByRole('button', { name: 'Retirer' }).click();
    await fen.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'DURAND' }).waitFor({ state: 'detached' });
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    await page.getByRole('row', { name: /06\/09\/2025/ }).getByRole('button', { name: 'Supprimer' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click();
    await page.getByText('Mandat supprimé').waitFor();
    await page.getByRole('row', { name: /06\/09\/2025/ }).waitFor({ state: 'detached' });
    assert.equal(await page.locator('.ant-table-tbody tr.ant-table-row').count(), 1);
  });

  await etape('feuille d’émargement : réunion du bureau', async () => {
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Ouvrir' }).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await fen.getByRole('cell', { name: 'Présidente', exact: true }).waitFor();
    await bouton("Feuille d'émargement", fen).click();
    const e = page.getByRole('dialog').filter({ hasText: 'Titre de la feuille' });
    await e.getByText('Les 2 personne(s) du mandat').waitFor();
    await date(e, 'Date de la réunion', '14/03/2026');
    await e.getByLabel('Lignes vides en plus').fill('1');
    await bouton('Imprimer', e).click();
    await page.frameLocator('#impression').getByText('Réunion du bureau').first().waitFor({ state: 'attached' });
    const html = await page.locator('#impression').evaluate((x) => x.srcdoc);
    assert.match(html, /Madame MARTIN Marie<\/td><td>Présidente/);
    assert.equal(html.includes('ACME'), false);
    assert.equal((html.match(/<tr class="ligne">/g) || []).length, 3);
  });

  await etape('feuille d’émargement : assemblée générale, tous les membres', async () => {
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await bouton("Feuille d'émargement", fen).click();
    const e = page.getByRole('dialog').filter({ hasText: 'Titre de la feuille' });
    await e.getByLabel('Titre de la feuille').fill('Assemblée générale extraordinaire');
    await e.getByText('Assemblée générale : tous les membres signent (4).').waitFor();
    await e.getByText('Avec les membres inactifs (1)').waitFor();
    await vue('b5-reglages-ag');
    await bouton('Imprimer', e).click();
    await page.frameLocator('#impression').getByText('Assemblée générale extraordinaire').waitFor({ state: 'attached' });
    let html = await page.locator('#impression').evaluate((x) => x.srcdoc);
    const noms = [...html.matchAll(/<tr class="ligne"><td>([^<]*)<\/td><td>([^<]*)</g)].map((m) => m[1] + '|' + m[2]);
    assert.deepEqual(noms, ['ACME|', 'BERNARD Luc|', 'DURAND Paul|Chargé de communication', 'MARTIN Marie|Présidente']);
    assert.equal(html.includes('PROSPECT'), false);
    assert.equal(html.includes('ANCIEN'), false);
    const p2 = await ctx.newPage(); await p2.setContent(html); await p2.waitForTimeout(300);
    await p2.pdf({ path: 'emargement-ag.pdf', preferCSSPageSize: true }); await p2.close();

    await bouton("Feuille d'émargement", fen).click();
    const e2 = page.getByRole('dialog').filter({ hasText: 'Titre de la feuille' });
    await e2.getByLabel('Titre de la feuille').fill('AG ordinaire 2026');
    await e2.getByText('Avec les membres inactifs (1)').click();
    await e2.getByText('Assemblée générale : tous les membres signent (3).').waitFor();
    await bouton('Imprimer', e2).click();
    await page.frameLocator('#impression').getByText('AG ordinaire 2026').waitFor({ state: 'attached' });
    html = await page.locator('#impression').evaluate((x) => x.srcdoc);
    assert.equal(html.includes('BERNARD'), false);
    assert.equal((html.match(/<tr class="ligne">/g) || []).length, 3);
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
  });

  await etape('déclaration : reprise de la fiche membre, saisie', async () => {
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Ouvrir' }).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await fen.locator('.ant-table-tbody tr.ant-table-row', { hasText: 'MARTIN' }).getByRole('button', { name: 'Déclaration' }).click();
    const d = page.getByRole('dialog').filter({ hasText: 'À déclarer : Marie MARTIN' });
    await d.getByText('Loi 1901 : prénoms, profession, nationalité et domicile.').waitFor();
    assert.equal(await d.getByLabel('Prénoms').inputValue(), 'Marie');
    await d.getByRole('button', { name: 'Reprendre le domicile et la naissance de la fiche membre' }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('.ant-modal input')].some((i) => i.value === '3 Rue Haute'));
    assert.equal(await d.getByLabel('Date de naissance').inputValue(), '12/04/1975');
    await d.getByLabel('Prénoms').fill('Marie Louise');
    await d.getByLabel('Profession').fill('Infirmière');
    await d.getByLabel('Nationalité').fill('Française');
    await vue('b7-declaration');
    await bouton('Enregistrer', d).click();
    await d.waitFor({ state: 'detached' });
  });

  await etape('liste des dirigeants : manques, impression loi 1901', async () => {
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await bouton('Liste des dirigeants', fen).click();
    const l = page.getByRole('dialog').filter({ hasText: 'Liste des dirigeants à déclarer' });
    await l.getByText(/DURAND Paul : profession, nationalité, domicile/).waitFor();
    assert.equal(await l.getByText(/MARTIN Marie Louise :/).count(), 0);
    await l.getByText('Numéro RNA absent').waitFor();
    await vue('b8-liste-dirigeants');
    await bouton('Imprimer', l).click();
    await page.frameLocator('#impression').getByText("Liste des personnes chargées de l'administration").waitFor({ state: 'attached' });
    const html = await page.locator('#impression').evaluate((x) => x.srcdoc);
    console.log('      ', html.match(/<tr class="ligne">.*?<\/tr>/)?.[0]);
    assert.match(html, /<td>Présidente<\/td><td>MARTIN<\/td><td>Marie Louise<\/td><td>Infirmière<\/td><td>Française<\/td><td>3 Rue Haute, 67000 Strasbourg<\/td>/);
    assert.match(html, /Siège : 1 Rue Du Stade, 67100 STRASBOURG/);
    assert.match(html, /<th>Profession<\/th>/);
    const p2 = await ctx.newPage(); await p2.setContent(html); await p2.waitForTimeout(300);
    await p2.pdf({ path: 'dirigeants.pdf', preferCSSPageSize: true }); await p2.close();
  });

  await etape('droit local : naissance exigée', async () => {
    const a = await api('GET', '/parametres/association');
    const { SIREN, ...reste } = a;
    await api('PUT', '/parametres/association', { ...reste, DroitLocal: true });
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await bouton('Liste des dirigeants', fen).click();
    const l = page.getByRole('dialog').filter({ hasText: 'Liste des dirigeants à déclarer' });
    await l.getByText(/MARTIN Marie Louise : lieu de naissance/).waitFor();
    await bouton('Imprimer', l).click();
    await page.frameLocator('#impression').getByText('Liste des membres de la direction').waitFor({ state: 'attached' });
    const html = await page.locator('#impression').evaluate((x) => x.srcdoc);
    assert.match(html, /<th>Date et lieu de naissance<\/th>/);
    assert.match(html, /<td>12\/04\/1975<\/td>/);
    const p2 = await ctx.newPage(); await p2.setContent(html); await p2.waitForTimeout(300);
    await p2.pdf({ path: 'dirigeants-local.pdf', preferCSSPageSize: true }); await p2.close();
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
  });

  await etape('documents du mandat : dépôt, ouverture, suppression', async () => {
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Ouvrir' }).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await fen.getByText('Aucun document').waitFor();
    await fen.locator('input[type=file]').first().setInputFiles([
      { name: 'PV AG 2024.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 essai') },
      { name: 'Récépissé.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.from('PK essai') },
    ]);
    await fen.getByRole('link', { name: 'PV AG 2024.pdf' }).waitFor();
    await fen.getByRole('link', { name: 'Récépissé.docx' }).waitFor();
    // Nombre dans le titre, et un ZIP de tous les documents
    await fen.getByRole('heading', { name: 'Documents (2)' }).waitFor();
    const attenteZip = page.waitForEvent('download');
    await fen.getByRole('link', { name: 'Tout télécharger' }).click();
    assert.equal((await attenteZip).suggestedFilename(), 'Documents du mandat 2024-09-01.zip');
    const href = await fen.getByRole('link', { name: 'PV AG 2024.pdf' }).getAttribute('href');
    const r = await page.request.get('http://localhost:5199' + href);
    assert.equal(r.headers()['content-type'], 'application/pdf');
    await vue('b9-documents');
    await fen.getByRole('button', { name: 'Supprimer Récépissé.docx' }).click();
    await page.locator('.ant-popconfirm').getByRole('button', { name: 'Supprimer' }).click();
    await fen.getByRole('link', { name: 'Récépissé.docx' }).waitFor({ state: 'detached' });
    await fen.getByRole('heading', { name: 'Documents (1)' }).waitFor();
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    // Mandat avec un document : suppression refusée
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Supprimer' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click();
    await page.getByText('Suppression impossible : 1 document(s) joint(s) à ce mandat').waitFor();
  });

  await etape('fiche membre : onglet Bureau', async () => {
    await page.getByRole('menuitem', { name: 'Membres' }).click();
    await page.getByRole('row').filter({ hasText: 'MARTIN Marie' }).first().click();
    const fiche = page.locator('.ant-drawer');
    await fiche.getByLabel('Prénom').waitFor();
    await page.waitForTimeout(400);
    await fiche.getByRole('tab', { name: 'Bureau' }).click();
    const ligne = fiche.getByRole('row').filter({ hasText: '01/09/2024 - 05/09/2025' });
    await ligne.waitFor();
    await ligne.getByText('Présidente').waitFor();
    await vue('b10-fiche-membre');
    await page.locator('.ant-drawer-close').click();
    await page.locator('.ant-drawer').waitFor({ state: 'hidden' });
    await page.getByRole('row').filter({ hasText: 'BERNARD Luc' }).first().click();
    await page.locator('.ant-drawer').getByLabel('Prénom').waitFor();
    await page.waitForTimeout(400);
    await page.locator('.ant-drawer').getByRole('tab', { name: 'Bureau' }).click();
    await page.locator('.ant-drawer').getByText('Aucune fonction dans le bureau').waitFor();
    await page.locator('.ant-drawer-close').click();
    await page.locator('.ant-drawer').waitFor({ state: 'hidden' });
    await page.getByRole('menuitem', { name: 'Bureau' }).click();
  });

  await etape('suivi de la déclaration', async () => {
    const alerte = page.locator('.ant-alert').filter({ hasText: "n'est pas déclaré : le délai de 3 mois est passé (07/12/2024)" });
    await alerte.waitFor();
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByText('Déclaration en retard (délai : 07/12/2024)').waitFor();
    await alerte.getByRole('button', { name: 'Ouvrir le mandat' }).click();
    const fen = page.getByRole('dialog').filter({ hasText: 'Mandat 01/09/2024' });
    await date(fen, 'Récépissé du', '20/10/2024');
    await bouton('Enregistrer', fen).click();
    await fen.getByText('Indiquez d’abord la date de déclaration').waitFor();
    await date(fen, 'Déclaré le', '10/10/2024');
    await fen.getByText('Indiquez d’abord la date de déclaration').waitFor({ state: 'detached' });
    await bouton('Enregistrer', fen).click();
    await fen.getByText('Récépissé du 20/10/2024', { exact: true }).waitFor();
    await vue('b11-suivi');
    await fen.locator('.ant-modal-footer').getByRole('button', { name: 'Fermer' }).click();
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByText('Récépissé du 20/10/2024').waitFor();
    assert.equal(await page.locator('.ant-alert').filter({ hasText: 'pas déclaré' }).count(), 0);
  });

  await etape('téléphone', async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole('row', { name: /01\/09\/2024/ }).getByRole('button', { name: 'Ouvrir' }).click();
    await page.waitForTimeout(400);
    await vue('b4-telephone');
  });
} finally {
  console.log('journal:', journal.length ? journal : 'vide');
  await nav.close();
}
