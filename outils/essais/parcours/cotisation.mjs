// Reçu fiscal d'une cotisation : case sur l'activité, facture payée et vérifiée, don préparé, reçu délivré, protection.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = 'http://localhost:5199';
const nav = await chromium.launch();
const page = await (await nav.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'fr-FR' })).newPage();
page.setDefaultTimeout(15000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.message));
const api = (m, c, d) => page.evaluate(async ([m, c, d]) => { const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) }); const t = await r.text(); if (!r.ok) throw new Error(c + ' ' + r.status + t); return t && JSON.parse(t); }, [m, c, d]);
const ok = (t) => console.log('OK    ' + t);
const jour = new Date().toLocaleDateString('sv-SE');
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
  await api('PUT', '/parametres/recus-fiscaux', { NumeroRNA: '', Pays: 'France', Objet: 'Pratique du yoga', TypeOrganisme: 'utilitePublique', TypeAutre: '', DateDecret: '2020-01-02', DatePublication: '2020-01-10', DateArrete: '', DateAgrement: '', Article200: true, Article978: false, Article238: false, SignataireNom: 'Jean Dupont', SignataireQualite: 'Président', DroitConfirme: true });

  // Activité : case et avertissement
  await page.getByRole('menuitem', { name: 'Activités' }).click();
  await page.getByRole('button', { name: 'Nouvelle activité' }).click();
  const fiche = page.getByRole('dialog').last();
  await fiche.getByText('Prestation sans date').click();
  await fiche.getByLabel('Code').fill('COTIS');
  await fiche.getByLabel('Description').fill('Cotisation de membre bienfaiteur');
  await fiche.getByLabel('Tarif HT').fill('30');
  await fiche.getByText('Ouvre droit à reçu fiscal').click();
  await fiche.getByText('Seulement si la cotisation ne donne aucune contrepartie réelle').waitFor();
  await page.screenshot({ path: 'vues/cotisation-1-activite.png' });
  await fiche.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('row').filter({ hasText: 'COTIS' }).waitFor();
  const activite = (await api('GET', '/activites')).find((a) => a.Code === 'COTIS');
  assert.equal(activite.CotisationRecu, true);
  ok('activité : case « Ouvre droit à reçu fiscal » et avertissement');

  const m = (await api('POST', '/membres', { Actif: true, Nom: 'Martin', Prenom: 'Anne', Civilite: false })).PK_UUID;
  await api('POST', `/membres/${m}/adresses`, { Adresse1: '2 rue basse', Adresse2: '', CP: '67000', Ville: 'Strasbourg', Pays: 'France' });
  await api('POST', `/membres/${m}/contacts`, { Nature: 'Mail perso', Coordonnee: 'anne@exemple.fr', Principal: true });
  const taux = activite.TauxTVA;
  const f = await api('POST', '/factures', { MembreUUID: m, Type: 380, Lignes: [{ MotifTVA: activite.MotifTVA, CodeActivite: 'COTIS', Description: 'Cotisation', Quantite: 1, MontantHT: 30, TauxTVA: taux }], Remise: 0, RemiseCalculee: 0, Remarque: '' });
  const ttc = f.TTC;
  assert.ok(ttc > 0);
  const emise = await api('POST', `/factures/${f.PK_UUID}/emission`, { TTC: ttc, SansEmail: false });
  await api('POST', `/factures/${f.PK_UUID}/reglements`, { Montant: ttc, DateEmission: jour, TypePaiement: 'Chèque', NumeroCheque: '12', Banque: '', CodeImputation: '', CotisationSociale: false });

  // Facture payée mais pas vérifiée en caisse : refus expliqué
  await page.getByRole('menuitem', { name: 'Factures' }).click();
  await page.getByRole('row').filter({ hasText: emise.IDFacture }).first().getByRole('button', { name: 'Afficher' }).click();
  const tiroir = page.locator('.ant-drawer');
  await tiroir.getByRole('button', { name: 'Reçu fiscal de la cotisation' }).click();
  const fenetre = page.getByRole('dialog', { name: 'Reçu fiscal de la cotisation' });
  await fenetre.getByText('pas encore vérifiés en caisse').waitFor();
  assert.equal(await fenetre.getByRole('button', { name: 'Enregistrer le don' }).isDisabled(), true);
  ok('règlement non vérifié en caisse : enregistrement refusé, raison affichée');
  await fenetre.getByRole('button', { name: 'Fermer' }).last().click();

  const mvts = (await api('GET', '/caisse')).filter((x) => !x.Verifie);
  await api('POST', '/caisse/verification', { Mouvements: mvts.map((x) => x.PK_UUID), Total: mvts.reduce((s, x) => s + x.MontantTTC, 0) });
  await tiroir.getByRole('button', { name: 'Reçu fiscal de la cotisation' }).click();
  await fenetre.getByText(jour.slice(0, 4), { exact: true }).waitFor();
  assert.match(await fenetre.innerText(), new RegExp(`Part de la cotisation dans cette facture : ${ttc.toFixed(2).replace('.', ',')}`));
  await page.screenshot({ path: 'vues/cotisation-2-analyse.png' });
  await fenetre.getByRole('button', { name: 'Enregistrer le don' }).click();
  await page.getByText('Don enregistré').waitFor();
  await fenetre.getByRole('button', { name: 'Délivrer le reçu' }).click();
  const recu = page.getByRole('dialog', { name: 'Délivrer le reçu fiscal ?' });
  await recu.getByTitle('Spécimen du reçu fiscal').waitFor();
  await recu.getByRole('button', { name: 'Délivrer le reçu' }).click();
  await page.getByText(/Reçu fiscal n° \d{4}-00001 délivré/).waitFor();
  await fenetre.getByText('Délivré').waitFor();
  await page.screenshot({ path: 'vues/cotisation-3-recu.png' });
  ok('don enregistré depuis la facture, reçu délivré (spécimen vu)');
  await fenetre.getByRole('button', { name: 'Fermer' }).last().click();
  await page.keyboard.press('Escape');

  // Liste des dons : marqué « Cotisation », encaissé par la facture
  await page.getByRole('menuitem', { name: 'Dons' }).click();
  const ligne = page.getByRole('row').filter({ hasText: 'MARTIN' });
  await ligne.getByText('Cotisation', { exact: true }).waitFor();
  await ligne.getByText('Par la facture').waitFor();
  await page.screenshot({ path: 'vues/cotisation-4-dons.png' });
  ok('liste des dons : « Cotisation », « Par la facture », reçu délivré');

  assert.deepEqual(erreurs, []);
  ok('aucune erreur dans la page');
} catch (e) {
  process.exitCode = 1; console.log('ECHEC', e.message.slice(0, 600));
  await page.screenshot({ path: 'vues/cotisation-echec.png', fullPage: true });
} finally {
  await nav.close();
}
