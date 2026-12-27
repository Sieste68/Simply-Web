/**
 * Conditions d'utilisation (décision H) : acceptées à la création du premier utilisateur, relisibles dans
 * Paramètres, Version. Texte adapté le 24/12/2026 du « Disclaimer » de Simply Asso (4D,
 * `Resources/divers/disclaimer.txt`) : mêmes clauses, français corrigé, installation chez l'association, essai et
 * licence de la version web. **À faire relire par un juriste** avant la vente.
 *
 * Changer le texte : changer aussi VERSION_CONDITIONS (la version acceptée est enregistrée).
 */
export const VERSION_CONDITIONS = '2026-12-27';

export interface SectionConditions {
  Titre: string;
  Paragraphes: string[];
}

export const CONDITIONS: SectionConditions[] = [
  {
    Titre: 'Important',
    Paragraphes: [
      "Lisez attentivement ces conditions avant d'utiliser Simply Asso Web. En créant le premier utilisateur, " +
        "l'association accepte l'ensemble de ces conditions et reconnaît être liée par elles. Si elles ne lui " +
        'conviennent pas, elle ne doit pas utiliser ce logiciel.',
    ],
  },
  {
    Titre: 'Contrat de licence',
    Paragraphes: [
      'Le logiciel Simply Asso Web (« le LOGICIEL ») est fourni « tel quel », sans garantie d’aucune sorte. ' +
        "Son installation et son utilisation se font aux seuls risques de l'association.",
      "Le LOGICIEL peut être utilisé gratuitement pendant une période d'évaluation de 60 jours. Au-delà, sans " +
        'licence, les données restent consultables, imprimables et sauvegardables, mais ne sont plus modifiables.',
      'La licence est accordée à une association, pour une installation, sans limite de durée, pour la série de ' +
        'versions qu’elle indique (par exemple 0.x). Elle autorise tous les utilisateurs de cette installation.',
    ],
  },
  {
    Titre: 'Dispositions générales',
    Paragraphes: [
      "L'association n'enlève ni ne modifie aucune identification du produit, mention de droit d'auteur ou autre " +
        'mention de propriété du LOGICIEL.',
      "L'association ne pratique ni ne permet la rétro-ingénierie, le démontage ou la décompilation du LOGICIEL, " +
        'ni le contournement de son contrôle de licence.',
      'Toute cession, à titre onéreux ou gratuit, de tout ou partie du LOGICIEL ou de sa licence à un tiers est ' +
        "soumise à l'autorisation écrite de l'Association QualiSoft.",
      "La responsabilité de l'Association QualiSoft se limite aux seules fonctionnalités décrites dans la " +
        'documentation fournie.',
    ],
  },
  {
    Titre: 'Données de l’association',
    Paragraphes: [
      "Le LOGICIEL est installé sur le matériel de l'association (NAS, ordinateur ou serveur), qui en assure la " +
        "garde, la sécurité et les sauvegardes. L'Association QualiSoft n'a pas accès à ces données.",
      "Le LOGICIEL n'envoie aucune donnée à l'Association QualiSoft. Il lit seulement, au plus une fois par jour, " +
        'la liste publique de ses versions et son tarif, ce qui peut être coupé. Une commande de licence par e-mail ' +
        "n'est envoyée qu'à la demande d'un administrateur.",
    ],
  },
  {
    Titre: 'Caisse',
    Paragraphes: [
      "La rubrique Caisse est une aide au suivi des recettes et des dépenses. Elle n'est ni certifiée ni attestée " +
        "par l'Association QualiSoft au sens du 3° bis du I de l'article 286 du code général des impôts " +
        '(logiciels de caisse sécurisés).',
      'Une association assujettie à la TVA qui enregistre les règlements de clients particuliers, autrement que par ' +
        "l'intermédiaire d'une banque, doit utiliser pour ces encaissements un logiciel ou système de caisse certifié " +
        "ou attesté. Il appartient à l'association de vérifier si cette obligation la concerne ; elle en reste seule " +
        'responsable.',
    ],
  },
  {
    Titre: 'Droit d’auteur et propriété du logiciel',
    Paragraphes: [
      "Le LOGICIEL est la propriété de l'Association QualiSoft et de ses concédants. Il est protégé par le droit " +
        "d'auteur, le secret de fabrication et les autres lois sur la propriété intellectuelle.",
      "L'association acquiert seulement le droit d'utiliser le LOGICIEL, et aucun autre droit, exprès ou implicite, " +
        'que ceux indiqués dans ces conditions.',
      "L'Association QualiSoft, ou ses concédants, conservent à tout moment tous les droits, titres et intérêts sur " +
        'le LOGICIEL, y compris les droits de propriété intellectuelle.',
      'Le LOGICIEL contient des composants libres, chacun soumis à sa propre licence.',
    ],
  },
  {
    Titre: 'Limitation de responsabilité',
    Paragraphes: [
      "Ni l'Association QualiSoft, ni aucun de ses développeurs, salariés ou concédants ne sont responsables des " +
        'dommages causés par le LOGICIEL, y compris les dommages indirects liés à son utilisation, les dommages ' +
        "fortuits, spéciaux ou consécutifs, ou les pertes de bénéfices, d'économies, de revenus ou de données, subis " +
        "par l'association ou par un tiers, même si l'Association QualiSoft a été informée de la possibilité de tels " +
        'dommages. Les dommages sont en tout cas limités au prix payé pour la licence.',
    ],
  },
];
