// Copies d'écran du guide d'utilisation, sur une base fictive (aucune donnée réelle) : vues/guide/*.png.
// Lancer par captures-guide.sh, qui les recopie dans frontend/guide/images.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR', deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
mkdirSync('vues/guide', { recursive: true });
/** Capture de la fenêtre, après la fin des animations. */
const capture = async (nom) => { await page.waitForTimeout(400); await page.screenshot({ path: `vues/guide/${nom}.png` }); ok(`capture ${nom}`); };
const rubrique = async (nom, titre = nom) => { await page.getByRole('menuitem', { name: nom }).click(); await page.getByRole('heading', { name: titre, level: 1 }).first().waitFor(); };
const iso = (d) => d.toISOString().slice(0, 10);
const ilYa = (jours) => iso(new Date(Date.now() - jours * 86400000));
const dans = (jours) => iso(new Date(Date.now() + jours * 86400000));

try {
  // --- Connexion et assistant ---
  await page.goto(base + '/');
  await page.getByText('Premier utilisateur', { exact: true }).waitFor();
  await api('POST', '/premier-utilisateur', { ConditionsAcceptees: true, Initiales: 'MD', Nom: 'Dupont', Prenom: 'Marie', Email: 'presidence@exemple.fr', MotDePasse: 'Secret-guide-2026!', Confirmation: 'Secret-guide-2026!' });
  await page.reload();
  await page.getByRole('heading', { name: 'Connexion' }).waitFor();
  await page.getByRole('textbox', { name: 'Initiales' }).fill('MD');
  await capture('connexion');
  await api('POST', '/connexion', { Initiales: 'MD', MotDePasse: 'Secret-guide-2026!' });
  await page.reload();
  const assistant = page.getByRole('dialog', { name: 'Premiers pas avec Simply Asso Web' });
  await assistant.getByRole('button', { name: 'Commencer' }).click();
  await assistant.getByLabel("Nom de l'association").fill('Association sportive des Tilleuls');
  await capture('assistant');
  await api('PUT', '/parametres/association', { Nom: 'Association sportive des Tilleuls', Adresse1: '12 rue des Tilleuls', Adresse2: '', CP: '68000', Ville: 'Colmar', Email: 'contact@exemple.fr', SIRET: '73282932000074', APE: '9312Z' });
  await api('PUT', '/assistant', { Etat: 'termine' });
  await api('PUT', '/parametres/facturation', { ...(await api('GET', '/parametres/facturation')), IBAN: 'FR7630006000011234567890189', Banque: 'Banque des Tilleuls', BIC: 'AGRIFRPP' });
  await api('PUT', '/parametres/options', { ...(await api('GET', '/parametres/options')), DevisActif: true, DonActif: true, BureauActif: true, PostItActifs: true, PostItAuDemarrage: false, DebutSaison: 9 });
  await api('PUT', '/parametres/recus-fiscaux', { NumeroRNA: '', Pays: 'France', Objet: 'Pratique et enseignement du yoga et des activités physiques', TypeOrganisme: 'utilitePublique', TypeAutre: '', DateDecret: '2020-01-02', DatePublication: '2020-01-10', DateArrete: '', DateAgrement: '', Article200: true, Article978: false, Article238: false, SignataireNom: 'Marie Dupont', SignataireQualite: 'Présidente', DroitConfirme: true });

  // --- Données fictives ---
  const fiches = [
    ['Dupont', 'Marie', false, '1972-03-14', '6 rue des Lilas'],
    ['Martin', 'Paul', true, '1980-06-02', '3 place du Marché'],
    ['Martin', 'Léa', false, '2014' + dans(5).slice(4), null],
    ['Bernard', 'Sophie', false, '1991-09-21', '18 avenue de la Gare'],
    ['Petit', 'Hugo', true, '1988-11-30', '7 impasse des Vignes'],
    ['Robert', 'Camille', false, '1995-05-08', '25 rue du Moulin'],
    ['Richard', 'Lucas', true, '1979-02-17', '2 chemin des Prés'],
    ['Durand', 'Emma', false, '2001-07-04', '11 rue de l’Église'],
    ['Moreau', 'Nicolas', true, '1969-12-12', '9 rue des Écoles'],
    ['Laurent', 'Julie', false, '1985-04-26', '4 allée des Pins'],
  ];
  const m = {};
  for (const [nom, prenom, monsieur, naissance, rue] of fiches) {
    const f = await api('POST', '/membres', { Actif: true, Nom: nom, Prenom: prenom, Civilite: monsieur, DatedeNaissance: naissance, DateInscription: ilYa(400), Licence: 'L' + Math.floor(100000 + Math.random() * 899999), CM: true, Assurance: true, DroitImage: nom !== 'Robert' });
    m[prenom] = f.PK_UUID;
    if (rue) {
      await api('POST', `/membres/${f.PK_UUID}/adresses`, { Adresse1: rue, Adresse2: '', CP: '68000', Ville: 'Colmar', Pays: 'France' });
      await api('POST', `/membres/${f.PK_UUID}/contacts`, { Nature: 'Tél mobile', Coordonnee: '06 ' + String(10 + fiches.findIndex((x) => x[1] === prenom)).padStart(2, '0') + ' 23 45 67', Principal: true });
      await api('POST', `/membres/${f.PK_UUID}/contacts`, { Nature: 'Mail perso', Coordonnee: `${prenom}.${nom}@exemple.fr`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), Principal: true });
    }
  }
  await api('PATCH', `/membres/${m['Léa']}`, { Regroupement: m.Paul, Famille: m.Paul });
  await api('PATCH', `/membres/${m.Julie}`, { Actif: false });
  const mairie = await api('POST', '/membres', { Actif: true, EstUnProspect: true, Entreprise: 'Mairie de Belleville', TypeProspect: 'Collectivité' });
  await api('POST', `/membres/${mairie.PK_UUID}/adresses`, { Adresse1: '1 place de la Mairie', Adresse2: '', CP: '68000', Ville: 'Colmar', Pays: 'France' });
  await api('POST', `/membres/${mairie.PK_UUID}/contacts`, { Nature: 'Mail travail', Coordonnee: 'comptabilite@exemple.fr', Principal: true });
  await api('POST', '/groupes', { Nom: 'Bénévoles' });

  const yoga = await api('POST', '/activites', { Code: 'YOGA', Description: 'Cours de yoga, saison 2026-2027', Tarif: 150, TauxTVA: 20, Prestation: false, DateDebut: '2026-09-14', DateFin: '2027-06-28', Duree: 1 });
  await api('POST', '/activites', { Code: 'STAGE-ETE', Description: 'Stage d’été', Tarif: 100, TauxTVA: 20, Prestation: false, DateDebut: '2027-07-05', DateFin: '2027-07-09', Duree: 1 });
  await api('POST', '/activites', { Code: 'COTIS', Description: 'Cotisation annuelle', Tarif: 25, TauxTVA: 20, Prestation: true, DateDebut: null, DateFin: null, Duree: 1 });
  await api('POST', '/activites', { Code: 'LOC-TAPIS', Description: 'Location de tapis', Tarif: 5, TauxTVA: 20, Prestation: true, DateDebut: null, DateFin: null, Duree: 1 });
  await api('POST', `/activites/${yoga.PK_UUID}/participations`, { Membres: [m.Marie, m.Paul, m['Léa'], m.Sophie, m.Hugo, m.Camille, m.Emma] });
  const inscrits = await api('GET', `/activites/${yoga.PK_UUID}/participations`);
  await api('PUT', `/activites/${yoga.PK_UUID}/participations/presence`, { Participations: inscrits.slice(0, 5).map((p) => p.PK_UUID), Present: true });

  const ligne = (Code, Description, MontantHT, Quantite = 1) => ({ CodeActivite: Code, Description, Quantite, MontantHT, TauxTVA: 20, MotifTVA: '' });
  const facture = async (membre, lignes, emettre) => {
    const f = await api('POST', '/factures', { MembreUUID: membre, Type: 380, Lignes: lignes, Remise: 0, RemiseCalculee: 0, Remarque: '' });
    return emettre ? api('POST', `/factures/${f.PK_UUID}/emission`, { TTC: f.TTC, SansEmail: false }) : f;
  };
  const f1 = await facture(m.Marie, [ligne('YOGA', 'Cours de yoga, saison 2026-2027', 150), ligne('COTIS', 'Cotisation annuelle', 25)], true);
  await api('POST', `/factures/${f1.PK_UUID}/reglements`, { Montant: f1.TTC, DateEmission: ilYa(20), TypePaiement: 'Chèque', NumeroCheque: '1234567', Banque: 'Banque Populaire', CodeImputation: 'COTISATIONS', CotisationSociale: false });
  const f2 = await facture(m.Paul, [ligne('YOGA', 'Cours de yoga, saison 2026-2027', 150, 2), ligne('COTIS', 'Cotisation annuelle', 25, 2)], true);
  await api('POST', `/factures/${f2.PK_UUID}/reglements`, { Montant: 150, DateEmission: ilYa(10), TypePaiement: 'Virement', NumeroCheque: '', Banque: '', CodeImputation: 'COTISATIONS', CotisationSociale: false });
  await facture(m.Sophie, [ligne('YOGA', 'Cours de yoga, saison 2026-2027', 150)], true);
  const brouillon = await facture(m.Hugo, [ligne('STAGE-ETE', 'Stage d’été', 100), ligne('LOC-TAPIS', 'Location de tapis', 5, 5)], false);
  const d1 = await api('POST', '/devis', { MembreUUID: mairie.PK_UUID, ValidTo: dans(60), Remise: 0, RemiseCalculee: 0, Remarque: '', Lignes: [ligne('STAGE-ETE', 'Stage d’été pour le centre de loisirs', 100, 12)] });
  await api('POST', `/devis/${d1.PK_UUID}/emission`, { TTC: d1.TTC });
  await api('POST', '/devis', { MembreUUID: m.Camille, ValidTo: dans(90), Remise: 0, RemiseCalculee: 0, Remarque: '', Lignes: [ligne('LOC-TAPIS', 'Location de tapis', 5, 10)] });

  const mouvement = (Recette, jours, Description, MontantTTC, TypePaiement, CodeImputation) => api('POST', '/caisse', { Recette, DateEmission: ilYa(jours), Description, MontantTTC, MontantTVA: 0, TypePaiement, NumeroCheque: '', CodeImputation, PieceNumero: '', CotisationSociale: false });
  const v1 = await mouvement(true, 40, 'Subvention municipale', 800, 'Virement', 'SUBVENTIONS');
  const v2 = await mouvement(false, 35, 'Achat de tapis de yoga', 240, 'CB', 'ACHATS');
  await mouvement(false, 12, 'Location de la salle (novembre)', 180, 'Chèque', 'LOCATIONS');
  await mouvement(true, 5, 'Buvette du tournoi', 126.5, 'Espèce', 'BUVETTE');
  await api('POST', '/caisse/verification', { Mouvements: [v1.PK_UUID, v2.PK_UUID], Total: 800 - 240 });

  const don = (Nom, Prenom, Civilite, Montant, jours) => api('POST', '/dons', { MembreUUID: null, Entreprise: false, Civilite, Nom, Prenom, FormeJuridique: '', SIREN: '', Email: '', Adresse1: '5 rue des Roses', Adresse2: '', CP: '68000', Ville: 'Colmar', Pays: 'France', DateDuDon: ilYa(jours), Montant, Nature: 'numeraire', Forme: 'manuel', Detail: '', TypePaiement: 'Chèque', NumeroCheque: '7654321', CodeImputation: 'DONS' });
  await don('Lefèvre', 'Anne', 'Madame', 100, 30);
  await don('Garnier', 'Michel', 'Monsieur', 50, 15);

  const mandat = (await api('POST', '/bureau', { DateDebut: '2026-11-28', DateAG: '2026-11-28', Description: 'Bureau élu par l’assemblée générale du 28 novembre 2026' })).PK_UUID;
  for (const [qui, fonction] of [['Marie', 'Président'], ['Hugo', 'Trésorier'], ['Sophie', 'Secrétaire'], ['Nicolas', 'Vice-président']]) await api('POST', `/bureau/${mandat}/personnes`, { MembreUUID: m[qui], Fonction: fonction });

  await api('POST', '/post-it', { Texte: 'Pensez à rapporter les clés de la salle avant vendredi.' });
  await api('POST', '/post-it', { Texte: 'Tournoi du 15 : il manque encore deux bénévoles pour la buvette.' });
  ok('base fictive créée');

  // --- Membres ---
  await page.reload();
  await page.getByRole('heading', { name: 'Membres', level: 1 }).waitFor();
  await page.getByRole('cell', { name: /DUPONT/ }).first().waitFor();
  // Bandeau de la période d'essai fermé : il n'apprend rien au lecteur du guide
  await page.locator('.ant-alert').filter({ hasText: 'Version d’évaluation' }).or(page.locator('.ant-alert').filter({ hasText: "Version d'évaluation" })).first().locator('.ant-alert-close-icon').click();
  await capture('membres-liste');
  await page.getByRole('cell', { name: /DUPONT Marie/ }).first().click();
  await page.getByRole('tab', { name: 'Fiche' }).waitFor();
  await capture('membre-fiche');
  await page.getByRole('tab', { name: 'Coordonnées' }).click();
  await page.getByText('6 rue des Lilas').first().waitFor();
  await capture('membre-coordonnees');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Imprimer' }).click();
  await page.getByRole('menuitem', { name: "Étiquettes d'adresses…" }).click();
  await page.getByRole('dialog').getByText('Planche').first().waitFor();
  await capture('membres-etiquettes');
  await page.keyboard.press('Escape');

  // --- Activités ---
  await rubrique('Activités', 'Activités et prestations');
  await page.getByRole('cell', { name: 'YOGA', exact: true }).waitFor();
  await capture('activites-liste');
  await page.getByRole('row', { name: /YOGA/ }).getByRole('button', { name: 'Participants' }).click();
  await page.getByRole('button', { name: 'Imprimer la feuille de présence' }).waitFor();
  await capture('activite-participants');
  await page.keyboard.press('Escape');

  // --- Devis ---
  await rubrique('Devis');
  await page.getByRole('cell', { name: /Mairie de Belleville/ }).first().waitFor();
  await capture('devis-liste');

  // --- Factures ---
  await rubrique('Factures');
  await page.getByRole('cell', { name: /DUPONT Marie/ }).first().waitFor();
  await capture('factures-liste');
  await page.getByRole('row', { name: /PETIT Hugo/ }).getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: 'Enregistrer le brouillon' }).waitFor();
  await capture('facture-saisie');
  await page.keyboard.press('Escape');
  assert.ok(brouillon.PK_UUID);

  // --- Caisse ---
  await rubrique('Caisse');
  await page.getByText('Subvention municipale').first().waitFor();
  await capture('caisse-liste');
  await page.getByRole('button', { name: 'Nouveau mouvement' }).click();
  await page.getByLabel('Montant TTC').waitFor();
  await capture('caisse-mouvement');
  await page.keyboard.press('Escape');

  // --- Dons ---
  await rubrique('Dons');
  await page.getByRole('cell', { name: /LEFÈVRE|Lefèvre/i }).first().waitFor();
  await capture('dons-liste');

  // --- Bureau ---
  await rubrique('Bureau', 'Bureau et comité de direction');
  await page.getByRole('button', { name: 'Ouvrir' }).first().click();
  await page.getByRole('button', { name: 'Feuille d\'émargement' }).waitFor();
  await capture('bureau-mandat');
  await page.keyboard.press('Escape');

  // --- Post-it ---
  await page.getByRole('button', { name: /^Post-it/ }).click();
  await page.getByText('Pensez à rapporter les clés').waitFor();
  await capture('postit');
  await page.keyboard.press('Escape');

  // --- Paramètres ---
  await rubrique('Paramètres');
  await page.getByRole('tab', { name: 'Options' }).click();
  await page.getByText('Gestion des devis').waitFor();
  await capture('parametres-options');
  await page.getByRole('tab', { name: 'Sauvegardes' }).click();
  await page.getByText('Phrase secrète').first().waitFor();
  await capture('sauvegardes');
  await page.getByRole('tab', { name: 'Contrôle des sceaux' }).click();
  await page.getByText('Empreinte imprimée').first().waitFor();
  await capture('controle-sceaux');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  console.log('ECHEC ' + (e.stack ?? e).toString().split('\n').slice(0, 3).join(' | '));
  await page.screenshot({ path: 'vues/captures-echec.png' }).catch(() => {});
  process.exitCode = 1;
} finally {
  await nav.close();
}
