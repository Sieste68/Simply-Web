import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';

// Dates du jour : les essais ne dépendent pas de l'année (jamais de date future)
const AUJ = new Date().toLocaleDateString('sv-SE');
// Faux serveur de messagerie : garde chaque message reçu
const partis = [];
const smtp = createServer((k) => { let t = '', d = false; const r = (x) => k.write(x + '\r\n'); k.on('error', () => {}); r('220 essai ESMTP');
  k.on('data', (m) => { t += m; for (;;) { const f = t.indexOf(d ? '\r\n.\r\n' : '\r\n'); if (f < 0) return; const l = t.slice(0, f); t = t.slice(f + (d ? 5 : 2));
    if (d) { d = false; partis.push(l); r('250 OK'); } else if (/^EHLO/.test(l)) r('250 essai'); else if (/^DATA/.test(l)) { d = true; r('354 OK'); } else if (/^QUIT/.test(l)) { r('221 OK'); k.end(); } else r('250 OK'); } }); });
await new Promise((ok) => smtp.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR', acceptDownloads: true });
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
  const marc = await api('POST', '/membres', { Actif: true, Nom: 'Éloi', Prenom: 'Marc' });
  await api('POST', `/membres/${marc.PK_UUID}/adresses`, { Adresse1: '1 rue haute', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France' });
  await api('POST', `/membres/${marc.PK_UUID}/contacts`, { Nature: 'Mail perso', Coordonnee: 'marc@exemple.fr', Principal: true });
  await page.reload();
  const fen = page.locator('.ant-modal:visible').last();
  const l = (t) => page.getByRole('row').filter({ hasText: t });
  const choisir = async (liste, texte) => { await liste.click(); await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: texte }).first().click(); };
  const rubrique = (n) => page.getByRole('menuitem', { name: n }).click();

  await etape('nom, menu Dons sans débordement', async () => {
    await page.getByText('Simply Asso Web').first().waitFor();
    assert.equal(await page.title(), 'Simply Asso Web');
    await page.getByRole('menuitem', { name: 'Dons' }).waitFor();
    assert.equal(await page.locator('.ant-menu-overflow-item-rest:visible').count(), 0, 'menu replié');
  });
  await etape('réglages des reçus : manques, type, confirmation', async () => {
    await rubrique('Paramètres');
    await page.getByRole('tab', { name: 'Reçus fiscaux' }).click();
    await page.getByText('Aucun reçu fiscal ne pourra').waitFor();
    await page.getByLabel('Objet de l\'association').fill('Pratique et enseignement du yoga');
    await choisir(page.getByLabel("Type d'organisme"), "Association ou fondation reconnue d'utilité publique");
    await page.getByText("Date du décret de reconnaissance").waitFor();
    await page.getByText(/Seules les fondations reconnues d'utilité publique y ont droit/).waitFor();
    await page.getByText("Réductions d'impôt auxquelles ouvrent droit les dons reçus par l'association").waitFor();
    await page.getByText(/Chaque don n'en utilise qu'une, selon son donateur/).waitFor();
    assert.equal(await page.getByLabel('Article 978').isEnabled(), true, 'IFI selon le cas');
    // Liste longue, ouverte sur le choix précédent : on filtre en tapant
    await page.getByLabel("Type d'organisme").click(); await page.getByLabel("Type d'organisme").fill('loi 1901');
    await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: 'Association loi 1901' }).first().click();
    await page.keyboard.press('Escape');
    // Attend le rafraîchissement de l'écran (3 s au plus)
    for (let i = 0; i < 30 && !(await page.getByLabel('Article 978').isDisabled()); i++) await page.waitForTimeout(100);
    assert.equal(await page.getByLabel('Article 978').isDisabled(), true, 'IFI interdite à une association loi 1901');
    await choisir(page.getByLabel("Type d'organisme"), "Association ou fondation reconnue d'utilité publique");
    await page.getByLabel('Article 200').check();
    assert.equal(await page.getByLabel('Article 238 bis').isEnabled(), true);
    await page.getByLabel('Signataire', { exact: true }).fill('Jean Dupont');
    await page.getByLabel('Qualité du signataire').fill('Président');
    await page.getByLabel("L'association certifie").check();
    await bouton('Enregistrer').click();
    await page.getByText('Paramètres enregistrés').waitFor();
    await page.getByText(/Confirmé le .* par JD/).waitFor();
    await page.getByText(/la date du décret, la date de publication/).waitFor();
    await page.getByRole('heading', { name: 'Signature' }).waitFor();
    await vue('90-recus-fiscaux');
  });
  await etape('nouveau don d’un membre, chèque, en caisse', async () => {
    await rubrique('Dons');
    await page.getByText('Aucun don enregistré').waitFor();
    await bouton('Nouveau don').click();
    await choisir(fen.getByLabel('Membre donateur'), 'Éloi Marc');
    await fen.getByLabel('Ville').and(page.locator('input')).first().waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll('.ant-modal input')].some((i) => i.value === '1 Rue Haute'));
    assert.equal(await fen.getByLabel('Adresse e-mail').inputValue(), 'marc@exemple.fr');
    await fen.getByLabel('Montant').fill('150,50');
    await choisir(fen.getByLabel('Mode de paiement'), 'Chèque');
    await fen.getByLabel('Numéro du chèque').fill('4521');
    assert.equal(await fen.getByLabel("Code d'imputation").inputValue(), 'DONS', 'imputation proposée');
    await fen.getByLabel("Code d'imputation").fill('DONS');
    await vue('91-saisie-don');
    await bouton('Enregistrer').click();
    await l('00001').waitFor();
    await l('00001').getByText('À vérifier').waitFor();
    await l('00001').getByText('Membre').waitFor();
    await page.getByRole('group', { name: 'Totaux de la liste' }).getByText(/150,50/).first().waitFor();
  });
  await etape('don en nature d’une entreprise, hors caisse', async () => {
    await bouton('Nouveau don').click();
    await fen.getByText('Entreprise', { exact: true }).click();
    await fen.getByLabel('Dénomination').fill('Sport Plus');
    await fen.getByLabel('SIREN').fill('732 829 320');
    await fen.getByLabel('Valeur du don').waitFor({ state: 'detached' }).catch(() => {});
    await choisir(fen.getByLabel('Nature du don'), 'En nature ou autre');
    await fen.getByLabel('Valeur du don').fill('300');
    await bouton('Enregistrer').click();
    await fen.getByText('Décrivez ce qui a été reçu').waitFor();
    await fen.getByLabel('Biens ou prestations reçus').fill('Vingt tapis de yoga');
    await bouton('Enregistrer').click();
    await l('SPORT PLUS').or(l('Sport Plus')).getByText('Entreprise').waitFor();
    const caisse = await api('GET', '/caisse');
    assert.equal(caisse.length, 1);
    await vue('92-liste-dons');
  });
  await etape('caisse : lien vers le don, sans le nom', async () => {
    await rubrique('Caisse');
    await l('Don n° 00001').first().waitFor();
    assert.equal(await page.getByText('Éloi').count(), 0);
    await l('Don n° 00001').getByRole('button', { name: 'Don n° 00001', exact: true }).click();
    await fen.getByText('Don n° 00001').first().waitFor();
    await page.keyboard.press('Escape');
    await fen.waitFor({ state: 'hidden' });
  });
  await etape('don vérifié : figé, puis annulé', async () => {
    const [m] = await api('GET', '/caisse');
    await api('POST', '/caisse/verification', { Mouvements: [m.PK_UUID], Total: 150.5 });
    await rubrique('Dons');
    await l('00001').getByText('Vérifié').waitFor();
    await l('00001').getByRole('button', { name: 'Modifier' }).click();
    await fen.getByText('Mouvement de caisse vérifié').waitFor();
    assert.equal(await fen.getByLabel('Montant').isDisabled(), true);
    await vue('93-don-fige');
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    await l('00001').getByRole('button', { name: 'Annuler' }).click();
    await fen.getByLabel('Motif').fill('Chèque refusé');
    await bouton('Annuler le don').click();
    await l('00001').getByText('Annulé').waitFor();
    await page.getByRole('group', { name: 'Totaux de la liste' }).getByText('300,00').first().waitFor();
  });
  await etape('reçu fiscal : délivré, figé, annulé, refait', async () => {
    const AN = new Date().getFullYear();
    await api('PUT', '/parametres/association', { Nom: 'Club Test', Adresse1: '1 rue du Test', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Email: '', SIRET: '73282932000074', APE: '' });
    await api('PUT', '/parametres/recus-fiscaux', { NumeroRNA: '', Pays: 'France', Objet: 'Yoga', TypeOrganisme: 'loi1901', TypeAutre: '', DateDecret: '', DatePublication: '', DateArrete: '', DateAgrement: '', Article200: true, Article978: false, Article238: false, SignataireNom: 'Jean Dupont', SignataireQualite: 'Président', DroitConfirme: true });
    await api('POST', '/dons', { MembreUUID: null, Entreprise: false, Civilite: 'Madame', Nom: 'Martin', Prenom: 'Lucie', FormeJuridique: '', SIREN: '', Email: '', Adresse1: '3 rue Basse', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France', DateDuDon: AUJ, Montant: 80, Nature: 'frais', Forme: 'manuel', Detail: '', TypePaiement: '', NumeroCheque: '', CodeImputation: '' });
    await page.reload();
    await rubrique('Dons');
    await l('MARTIN').getByRole('button', { name: 'Délivrer' }).click();
    await fen.locator('iframe[title="Spécimen du reçu fiscal"]').waitFor();
    await fen.getByText('Vérifier le spécimen ci-dessus').waitFor();
    await page.waitForTimeout(800);
    await vue('94-delivrer-recu');
    await bouton('Délivrer le reçu').click();
    await page.getByText(`Reçu fiscal n° ${AN}-00001 délivré`).waitFor();
    await l('MARTIN').getByRole('link', { name: `${AN}-00001` }).waitFor();
    assert.equal(await l('MARTIN').getByRole('button', { name: 'Retirer' }).count(), 0);
    await l('MARTIN').getByRole('button', { name: 'Voir' }).click();
    await fen.getByText(`Reçu fiscal n° ${AN}-00001 délivré`).waitFor();
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    await vue('95-liste-recus');
    await l('MARTIN').getByRole('button', { name: 'Annuler le reçu' }).click();
    await fen.getByLabel('Motif').fill('Prénom mal écrit');
    await fen.getByRole('button', { name: /Annuler le reçu/ }).click();
    await page.getByText('Reçu annulé').waitFor();
    await l('MARTIN').getByText(`Annulé : ${AN}-00001`).waitFor();
    await l('MARTIN').getByRole('button', { name: 'Délivrer' }).click();
    await bouton('Délivrer le reçu').click();
    await l('MARTIN').getByRole('link', { name: `${AN}-00002` }).waitFor();
    // Entreprise : modèle 16216, même bouton ; problème montré avant, bouton grisé
    await l('00002').getByRole('button', { name: 'Délivrer' }).click();
    await fen.getByText("Reçu impossible pour l'instant").waitFor();
    assert.equal(await bouton('Délivrer le reçu').isDisabled(), true, 'bouton grisé');
    await vue('94b-recu-impossible');
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
  });
  await etape('reçus annuels : un reçu pour deux dons, refus expliqué', async () => {
    const AN = new Date().getFullYear();
    const base = { MembreUUID: null, Entreprise: false, Civilite: 'Monsieur', Nom: 'Lefèvre', Prenom: 'Paul', FormeJuridique: '', SIREN: '', Email: '', Adresse1: '5 rue Neuve', Adresse2: '', CP: '67100', Ville: 'Strasbourg', Pays: 'France', Montant: 40, Nature: 'numeraire', Forme: 'manuel', Detail: '', TypePaiement: 'Virement', NumeroCheque: '', CodeImputation: 'DONS' };
    await api('POST', '/dons', { ...base, DateDuDon: AUJ });
    await api('POST', '/dons', { ...base, DateDuDon: AUJ, Montant: 60 });
    await page.reload();
    await rubrique('Dons');
    await bouton('Reçus annuels').click();
    await fen.getByRole('row').filter({ hasText: 'LEFÈVRE' }).getByText(/pas encore vérifiés en caisse/).waitFor();
    await page.keyboard.press('Escape'); await page.locator('.ant-modal').first().waitFor({ state: 'hidden' });
    const attente = (await api('GET', '/caisse')).filter((m) => !m.Verifie && !m.Fige);
    await api('POST', '/caisse/verification', { Mouvements: attente.map((m) => m.PK_UUID), Total: attente.reduce((t, m) => t + m.MontantTTC, 0) });
    await bouton('Reçus annuels').click();
    await fen.getByText('Reçus fiscaux annuels ou par période').waitFor();
    await fen.getByRole('row').filter({ hasText: 'LEFÈVRE' }).getByText('Prêt').waitFor();
    await fen.getByRole('row').filter({ hasText: 'LEFÈVRE' }).getByText('2 dons').waitFor();
    await fen.getByRole('row').filter({ hasText: 'SPORT PLUS' }).or(fen.getByRole('row').filter({ hasText: 'Sport Plus' })).getByText(/Adresse du donateur incomplète/).waitFor();
    assert.equal(await fen.getByRole('row').filter({ hasText: 'MARTIN' }).count(), 0, 'don avec reçu exclu');
    const [specimen] = await Promise.all([ctx.waitForEvent('page'), fen.getByRole('row').filter({ hasText: 'LEFÈVRE' }).getByRole('link', { name: 'Spécimen' }).click()]);
    await specimen.close();
    await fen.getByRole('button', { name: 'Tout cocher' }).click();
    await vue('96-recus-annuels');
    const largeur = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(largeur <= 1280, 'défilement horizontal ' + largeur);
    await fen.getByRole('button', { name: 'Délivrer le reçu' }).click();
    await page.locator('.ant-modal-confirm').getByRole('button', { name: 'Délivrer' }).click();
    await page.getByText(`Reçu n° ${AN}-00003 délivré`).waitFor();
    await fen.getByText('Aucun don').or(fen.getByRole('row').filter({ hasText: /Adresse du donateur/ })).first().waitFor();
    assert.equal(await fen.getByRole('row').filter({ hasText: 'LEFÈVRE' }).count(), 0);
    await page.keyboard.press('Escape'); await page.locator('.ant-modal').first().waitFor({ state: 'hidden' });
    assert.equal(await l('LEFÈVRE').getByRole('link', { name: `${AN}-00003` }).count(), 2);
  });
  await etape('récapitulatif de la déclaration', async () => {
    await bouton('Récapitulatif').click();
    await fen.getByText('Récapitulatif pour la déclaration des dons').waitFor();
    await fen.getByRole('group', { name: 'Chiffres à déclarer' }).waitFor();
    await fen.getByLabel('Période des dons').first().click();
    await page.locator('.ant-picker-presets:visible').getByText('Cette année').click();
    const chiffres = fen.getByRole('group', { name: 'Chiffres à déclarer' });
    await chiffres.getByText('180 €').waitFor();
    await chiffres.getByText('2', { exact: true }).waitFor();
    await fen.getByText(/1 don de la période \(300,00/).waitFor();
    assert.equal(await fen.getByText(/MARTIN|LEFÈVRE|Sport Plus/i).count(), 0, 'aucun nom');
    await vue('97-recapitulatif');
    await fen.getByRole('button', { name: 'Imprimer' }).click();
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape'); await page.locator('.ant-modal').first().waitFor({ state: 'hidden' });
  });
  await etape('registre des dons et des reçus, filtre de reçu', async () => {
    const AN = new Date().getFullYear();
    await bouton('Registre').click();
    await fen.getByText('Registre des dons et des reçus').waitFor();
    const recus = fen.getByRole('group', { name: 'Registre des reçus' });
    await recus.waitFor();
    assert.equal(await recus.locator('.ant-statistic-content').first().innerText(), '3');
    assert.equal(await recus.locator('.ant-statistic-content').nth(1).innerText(), '1');
    assert.equal(await fen.getByText(/absent.* de la suite/).count(), 0, 'pas de trou');
    await vue('98-registre');
    await fen.getByRole('button', { name: 'Imprimer le registre des dons' }).click();
    await fen.getByRole('button', { name: 'Imprimer le registre des reçus' }).click();
    { const f = page.frameLocator('#impression'); await f.getByText(/Empreinte des reçus fiscaux au/).waitFor({ state: 'attached' });
      const { Recus } = await api('GET', '/sceaux/empreintes'); await f.getByText(Recus.Code, { exact: true }).waitFor({ state: 'attached' });
      const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'registre-recus.pdf', preferCSSPageSize: true }); await p2.close(); }
    const [dl] = await Promise.all([page.waitForEvent('download'), fen.getByRole('button', { name: 'Exporter les reçus' }).click()]);
    const t = readFileSync(await dl.path(), 'utf8');
    assert.match(t, new RegExp(`"${AN}-00001";.*"Prénom mal écrit"`));
    await page.keyboard.press('Escape'); await page.locator('.ant-modal').first().waitFor({ state: 'hidden' });
    await choisir(page.getByRole('combobox', { name: 'Reçu fiscal', exact: true }), 'Sans reçu');
    await l('00002').waitFor();
    assert.equal(await l('MARTIN').count(), 0);
    await choisir(page.getByRole('combobox', { name: 'Reçu fiscal', exact: true }), 'Reçu délivré');
    await l('MARTIN').waitFor();
    await page.getByRole('combobox', { name: 'Reçu fiscal', exact: true }).locator('..').locator('..').hover();
    await page.locator('.ant-select-clear:visible').first().click();
  });
  await etape('envoi du reçu par e-mail : message proposé', async () => {
    const AN = new Date().getFullYear();
    // Dans la colonne Actions, loin de « Annuler le reçu »
    const envoyer = l('MARTIN').getByRole('button', { name: 'Envoyer' });
    const annuler = l('MARTIN').getByRole('button', { name: 'Annuler le reçu' });
    const [be, ba] = [await envoyer.boundingBox(), await annuler.boundingBox()];
    assert.ok(be.x - (ba.x + ba.width) > 100, `boutons trop proches : ${be.x} / ${ba.x + ba.width}`);
    await envoyer.click();
    await fen.getByText(`Reçu fiscal ${AN}-00002 : envoyer par e-mail`).waitFor();
    await fen.getByText("La messagerie n'est pas réglée").waitFor();
    await fen.getByText("Le donateur n'a pas d'adresse e-mail dans le don.").waitFor();
    assert.match(await fen.getByLabel('Message').inputValue(), new RegExp(`votre reçu fiscal n° ${AN}-00002`));
    await fen.getByText(`Pièce jointe : Reçu fiscal ${AN}-00002.pdf`).waitFor();
    await vue('99b-envoi-recu');
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
  });
  await etape('contrôle des sceaux des reçus', async () => {
    await rubrique('Paramètres');
    await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click();
    await bouton('Contrôler les reçus fiscaux').click();
    await page.getByText('3 reçu(s) : aucune anomalie').waitFor();
    await vue('99-sceaux-recus');
    await rubrique('Dons');
    await bouton('Nouveau don').waitFor();
  });
  await etape('export CSV', async () => {
    const [dl] = await Promise.all([page.waitForEvent('download'), bouton('Exporter la liste').click()]);
    const t = readFileSync(await dl.path(), 'utf8');
    assert.match(t, /"00001";.*"ÉLOI";"Marc"/);
    assert.match(t, /150,50 €/);
    assert.match(t, /Vingt tapis de yoga/);
  });
  await etape('graphique des dons par saison et par nature', async () => {
    const t = await api('GET', '/dons/totaux-saisons'); const s = t.Saisons.at(-1); console.log('totaux', JSON.stringify(t));
    await bouton('Graphique').click(); await fen.getByText('Graphique des dons').waitFor();
    const img = fen.getByRole('img', { name: new RegExp(`^${s.Annee} : Particuliers`) }); await img.waitFor(); console.log('libellé :', await img.getAttribute('aria-label'));
    await fen.getByRole('cell', { name: 'Particuliers' }).first().waitFor({ state: 'attached' }).catch(() => {});
    await page.waitForTimeout(600); await vue('99g-graphique-dons');
    await fen.locator('.ant-segmented-item', { hasText: 'Par nature' }).click(); await fen.getByRole('img', { name: /^Numéraire/ }).waitFor(); await fen.getByRole('img', { name: /^Frais de bénévole/ }).waitFor();
    await page.mouse.move(5, 5); await page.waitForTimeout(400); await vue('99h-graphique-natures');
    await bouton('Imprimer').click(); const f = page.frameLocator('#impression'); await f.getByText(/Dons reçus/).first().waitFor({ state: 'attached' });
    const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'graphique-dons.pdf', preferCSSPageSize: true }); await p2.close();
    await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
  });
  await etape('envoi groupé des reçus par e-mail', async () => {
    const base = { MembreUUID: null, Entreprise: false, Civilite: 'Monsieur', Prenom: 'Jean', FormeJuridique: '', SIREN: '', Adresse1: '1 rue Haute', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France', DateDuDon: AUJ, Montant: 40, Nature: 'frais', Forme: 'manuel', Detail: '', TypePaiement: '', NumeroCheque: '', CodeImputation: '' };
    for (const [Nom, Email] of [['Arnold', 'arnold@exemple.fr'], ['Bernard', 'bernard@exemple.fr']]) {
      const d = await api('POST', '/dons', { ...base, Nom, Email }); await api('POST', `/dons/${d.PK_UUID}/recu`);
    }
    await page.reload(); await rubrique('Dons');
    // Compteur de la liste : les deux reçus avec adresse ne sont pas partis
    await page.getByText('2 reçus fiscaux pas encore envoyés par e-mail').waitFor(); await vue('99e-compteur');
    await bouton('Envoyer les reçus').first().click();
    await fen.getByText('Envoyer les reçus fiscaux par e-mail').waitFor();
    await fen.getByText("La messagerie n'est pas réglée").waitFor(); assert.ok(await fen.getByRole('button', { name: /Envoyer \d+ reçus/ }).isDisabled());
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    await api('PUT', '/parametres/messagerie', { Hote: '127.0.0.1', Port: smtp.address().port, Utilisateur: '', Expediteur: 'club@exemple.fr', NomExpediteur: 'Club' });
    await bouton('Envoyer les reçus').first().click(); await fen.getByText('arnold@exemple.fr').waitFor();
    // Sans adresse : non cochable ; avec adresse, jamais envoyé : coché
    assert.ok(await fen.getByRole('checkbox', { name: /Choisir le reçu .*/ }).first().isVisible());
    const sansAdresse = fen.getByRole('row').filter({ hasText: 'MARTIN Lucie' }).first();
    assert.ok(await sansAdresse.getByRole('checkbox').isDisabled());
    await vue('99c-envoi-groupe');
    await fen.getByRole('button', { name: 'Envoyer 2 reçus' }).click();
    await page.locator('.ant-modal-confirm').getByRole('button', { name: 'Envoyer' }).click();
    await fen.getByText(/Envoi en cours : [01] sur 2/).waitFor();
    await fen.getByRole('row').filter({ hasText: 'arnold@exemple.fr' }).getByText("Envoyé à l'instant").waitFor();
    await page.getByText('2 reçus envoyés').waitFor({ timeout: 15000 });
    assert.equal(partis.length, 2); assert.ok(partis.every((m) => /application\/pdf/.test(m)));
    await fen.getByRole('row').filter({ hasText: 'arnold@exemple.fr' }).getByText(/Envoyé le/).waitFor();
    assert.ok(await fen.getByRole('button', { name: /^Envoyer/ }).last().isDisabled());
    await vue('99d-envoi-groupe-fait');
    await page.keyboard.press('Escape'); await fen.waitFor({ state: 'hidden' });
    await page.getByText(/pas encore envoyé/).waitFor({ state: 'detached' });
  });
  await etape('graphique des membres : nombres, effectif sans total', async () => {
    for (const m of [{ Nom: 'Ancien', DateInscription: '2024-03-01' }, { Nom: 'Parti', Actif: false, DateInscription: '2024-05-01', DateSortie: '2025-06-01' }, { Nom: 'Nouveau', DateInscription: '2026-02-01' }]) await api('POST', '/membres', { Actif: true, ...m });
    const t = await api('GET', '/membres/totaux-saisons'); console.log('membres', JSON.stringify(t));
    await rubrique('Membres'); await bouton('Graphique').click(); await fen.getByText('Graphique des membres').waitFor();
    const s = t.Saisons.at(-1);
    const img = fen.getByRole('img', { name: `${s.Annee} : Nouveaux ${s.Nouveaux}, Départs ${s.Departs}, Effectif ${s.Effectif}` }); await img.waitFor();
    assert.equal(await fen.getByText(/ €/).count(), 0, 'aucun euro');
    const total = fen.locator('.ant-table-summary tr'); await total.waitFor();
    const cellules = await total.locator('td').allInnerTexts(); console.log('total :', cellules); assert.equal(cellules.at(-1).trim(), '', 'effectif sans total');
    await page.mouse.move(5, 5); await page.waitForTimeout(500); await vue('99i-graphique-membres');
    // La liste des membres a aussi son bouton Imprimer : celui de la fenêtre du graphique
    await fen.getByRole('button', { name: 'Imprimer' }).click(); const f = page.frameLocator('#impression'); await f.getByText(/^Membres par année/).waitFor({ state: 'attached' });
    const p2 = await ctx.newPage(); await p2.setContent(await page.locator('#impression').evaluate((e) => e.srcdoc)); await p2.pdf({ path: 'graphique-membres.pdf', preferCSSPageSize: true }); await p2.close();
    await page.locator('.ant-modal-close').last().click(); await fen.waitFor({ state: 'hidden' });
  });
  await etape('pas de défilement horizontal à 1280 px', async () => {
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(debord <= 0, `débordement ${debord}`);
    const tableau = await page.evaluate(() => { const t = document.querySelector('.ant-table-content'); return t ? t.scrollWidth - t.clientWidth : 0; });
    assert.ok(tableau <= 0, `tableau ${tableau}`);
  });
} finally {
  console.log('journal:', journal.filter((j) => !/Download the React DevTools/.test(j)).slice(0, 10));
  smtp.close(); await nav.close();
}
