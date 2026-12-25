import { ibanValide, siretValide } from '../parametres/parametres.regles';
import { tvaApplicable, tvaIncomplete } from '../parametres/tva.regles';
import { TYPE_AVOIR } from './factures.regles';
import type { DocumentFacture, Partie } from './document-facture';
import { dejaPaye } from './document-facture';
import { caracteresAbsents, problemeImage } from './facture-pdf';

/** Moyens de paiement qui exigent un IBAN (règle BR-61). */
const VIREMENTS = ['30', '58'];

/**
 * Problèmes qui interdisent l'émission (Facture_controleCoherence dans 4D) ; liste vide si tout est correct.
 * Chaque message dit où corriger.
 */
export function problemes(f: DocumentFacture): string[] {
  const liste: string[] = [];
  const refuser = (condition: boolean, message: string) => {
    if (condition) liste.push(message);
  };
  const { Vendeur, Client, Totaux } = f;
  const regime = f.Regime.ExonerationTVA;
  // Un avoir reprend la TVA de la facture annulée, même si le régime a changé depuis
  const avoir = f.Type === TYPE_AVOIR;
  const nom = f.Devis ? 'Le devis' : 'La facture';
  const taxable = avoir
    ? f.Lignes.some((l) => l.TauxTVA > 0)
    : regime === 'aucune' || regime === 'mixte';

  // Association
  refuser(
    !Vendeur.Nom,
    "Nom de l'association absent (Paramètres, Association)",
  );
  refuser(
    !siretValide(f.SIRET),
    "SIRET de l'association absent ou incorrect (Paramètres, Association)",
  );
  refuser(
    !Vendeur.Adresse1 || !Vendeur.CP || !Vendeur.Ville,
    "Adresse de l'association incomplète : adresse, code postal et ville (Paramètres, Association)",
  );
  refuser(
    // Exigé par la facture électronique, pas par un devis
    !f.Devis && !Vendeur.Email,
    "E-mail de l'association absent (Paramètres, Association)",
  );
  refuser(
    taxable && !Vendeur.NumTVA,
    "N° de TVA absent alors que l'association est soumise à la TVA (Paramètres, Association ou Facturation)",
  );
  refuser(
    VIREMENTS.includes(f.MoyenPaiement) && !f.IBAN,
    'IBAN absent alors que le moyen de paiement est le virement (Paramètres, Facturation)',
  );
  refuser(
    f.IBAN !== '' && !ibanValide(f.IBAN),
    "L'IBAN de l'association est incorrect (Paramètres, Facturation)",
  );

  for (const [nom, image] of [
    ['Le logo', f.Logo],
    ["L'image du RIB", f.ImageRib],
  ] as const) {
    const probleme = image && problemeImage(image);
    refuser(!!probleme, `${nom} ${probleme} (Paramètres, Logo et RIB)`);
  }

  // Client
  refuser(!Client.Nom, 'Nom du client absent (fiche du client)');
  refuser(
    !(Client.Adresse1 || Client.Adresse2) ||
      !Client.Ville ||
      (Client.CodePays === 'FR' && !Client.CP),
    'Adresse de facturation du client absente ou incomplète (fiche du client)',
  );
  refuser(
    Client.CodePays === null,
    `Pays du client non reconnu : « ${Client.Pays} » (fiche du client)`,
  );

  // Facture
  refuser(f.Lignes.length === 0, `${nom} ne contient aucune ligne`);
  refuser(
    f.Devis !== undefined && f.Devis.ValidTo < f.Date,
    'Date de fin de validité absente ou déjà passée',
  );
  refuser(
    f.Lignes.length > 0 && Totaux.Lignes === 0,
    'Le total des lignes est nul',
  );
  f.Lignes.forEach((l, i) => {
    const ligne = `Ligne ${i + 1}, « ${l.Description} »`;
    refuser(!l.Description, `Ligne ${i + 1} : description absente`);
    refuser(
      l.Quantite < 1 || l.PrixUnitaire < 0,
      `${ligne} : quantité nulle ou montant négatif`,
    );
    const attendue = tvaApplicable(f.Regime, l);
    refuser(
      !avoir &&
        (attendue.TauxTVA !== l.TauxTVA || attendue.MotifTVA !== l.MotifTVA),
      `${ligne} : le régime de TVA a changé ; vérifier la ligne et enregistrer de nouveau le brouillon`,
    );
    refuser(
      tvaIncomplete(l),
      `${ligne} : TVA à 0 % sans motif ; ${
        regime === 'mixte'
          ? "choisir un taux ou un motif d'exonération"
          : 'choisir un taux, ou un régime de TVA avec exonération (Paramètres, Facturation)'
      }`,
    );
  });
  refuser(Totaux.Remise > Totaux.Lignes, 'La remise dépasse le total HT');
  refuser(
    f.Acompte < 0 || f.Acompte > Totaux.TTC,
    "L'acompte dépasse le total TTC",
  );
  refuser(
    !!f.AcomptesDeduits?.length &&
      f.Acompte <= Totaux.TTC &&
      dejaPaye(f) > Totaux.TTC,
    "Les factures d'acompte déduites dépassent le total TTC, acompte compris",
  );
  refuser(
    !!f.AcomptesDeduits?.length && f.Type === 386,
    "Une facture d'acompte ne peut pas en déduire d'autres : retirer les factures d'acompte déduites",
  );

  // Caractères que le PDF ne sait pas écrire
  const partie = (p: Partie) =>
    [p.Nom, p.Adresse1, p.Adresse2, p.CP, p.Ville, p.Pays, p.Email].join('');
  const textes: [string, string][] = [
    ["les coordonnées de l'association", partie(Vendeur) + f.APE],
    ['les coordonnées du client', partie(Client)],
    ...f.Lignes.map((l, i): [string, string] => [
      `la ligne ${i + 1}`,
      l.CodeActivite + l.Description,
    ]),
    ['la remarque', f.Remarque],
    [
      "le code service et le numéro d'engagement",
      f.CodeService + f.NumeroEngagement,
    ],
    ['les conditions des devis (Lettres types)', f.Devis?.Conditions ?? ''],
    [
      'les paramètres de facturation',
      f.Banque + f.BIC + f.Assurance + f.Mentions.map((m) => m.Texte).join(''),
    ],
  ];

  for (const [lieu, texte] of textes) {
    const absents = caracteresAbsents(texte);
    refuser(
      absents.length > 0,
      `Caractère impossible à écrire dans le PDF, à retirer dans ${lieu} : ${absents.join(' ')}`,
    );
  }

  return liste;
}
