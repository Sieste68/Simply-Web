// Facture finale S4 (deux factures d'acompte déduites) écrite par le serveur compilé (../compiler.sh), pour validation.
const d = require('node:path').join(process.env.TRAVAIL, 'serveur/dist/factures/');
const { construireXml } = require(d + 'facturx-xml.js');
const { calculer } = require(d + 'factures.regles.js');
const { mentions } = require(d + 'document-facture.js');
const partie = { Nom: 'Club Essai', SIREN: '732829320', NumTVA: 'FR44732829320', Adresse1: '1 rue haute', Adresse2: '', CP: '68000', Ville: 'Colmar', Pays: '', CodePays: 'FR', Email: 'club@exemple.fr' };
const Lignes = [{ CodeActivite: 'YOGA', Description: 'Yoga', Quantite: 3, PrixUnitaire: 3333, TauxTVA: 20, MotifTVA: '' }];
const doc = {
  Numero: '2026-00003', Type: 380, Date: '2026-12-25', Echeance: '2027-01-24',
  Vendeur: partie, SIRET: '73282932000074', APE: '', Assurance: '',
  Client: { ...partie, Nom: 'MARTIN Anne', NumTVA: '', SIREN: '', Email: 'anne@exemple.fr', Adresse1: '2 rue basse', CP: '67000', Ville: 'Strasbourg', Pays: 'France' },
  Lignes, Totaux: calculer(Lignes, 0), Acompte: 1000,
  AcomptesDeduits: [
    { Numero: '2026-00001', Date: '2026-11-02', TTC: 3000, TVA: 500 },
    { Numero: '2026-00002', Date: '2026-11-20', TTC: 2000, TVA: 333 },
  ],
  Regime: { ExonerationTVA: 'aucune', MotifExoneration: '261-7' }, MoyenPaiement: '30', Banque: 'Banque', IBAN: 'FR7630006000011234567890189', BIC: 'AGRIFRPP', Remarque: '', Mentions: mentions(''),
};
// CHORUS=oui : client public (SIRET en BT-46, code service BT-10, n° d'engagement BT-13)
if (process.env.CHORUS === 'oui') {
  Object.assign(doc.Client, { Nom: 'COMMUNE DE COLMAR', SIREN: '732829320', SIRET: '73282932000074' });
  Object.assign(doc, { CodeService: 'SERVICE-SPORTS', NumeroEngagement: 'EJ-2026-0042' });
}
process.stdout.write(construireXml(doc));
