/** Zones propres à un type d'organisme, imprimées sur le reçu. */
export const PRECISIONS = [
  'TypeAutre',
  'DateDecret',
  'DatePublication',
  'DateArrete',
  'DateAgrement',
] as const;

export type Precision = (typeof PRECISIONS)[number];

export interface TypeOrganisme {
  Code: string;
  /** Rubrique des deux modèles qui réunit les organismes d'intérêt général. */
  InteretGeneral: boolean;
  /** Texte du modèle 11580*05 (particuliers) ; null si l'organisme n'y figure pas. */
  Particuliers: string | null;
  /** Texte du modèle 16216*03 (entreprises) ; null si l'organisme n'y figure pas. */
  Entreprises: string | null;
  Obligatoires: Precision[];
  /** « Le cas échéant » sur les modèles. */
  Facultatives: Precision[];
  /** Réduction d'IFI (article 978) : permise, interdite, ou selon l'organisme (`ConditionIFI`). */
  IFI: 'oui' | 'non' | 'selon';
  ConditionIFI: string;
}

const type = (
  Code: string,
  Particuliers: string | null,
  Entreprises: string | null = Particuliers,
  autres: Partial<TypeOrganisme> = {},
): TypeOrganisme => ({
  Code,
  InteretGeneral: false,
  Particuliers,
  Entreprises,
  Obligatoires: [],
  Facultatives: [],
  IFI: 'non',
  ConditionIFI: '',
  ...autres,
});

const general = { InteretGeneral: true };

/** Texte commun aux types d'intérêt général, avant la précision de l'organisme. */
export const INTERET_GENERAL = {
  Particuliers:
    "Œuvre ou organisme d'intérêt général ayant un caractère philanthropique, éducatif, scientifique, social, humanitaire, sportif, familial, culturel ou concourant à la mise en valeur du patrimoine artistique, à la défense de l'environnement naturel ou à la diffusion de la culture, de la langue et des connaissances scientifiques françaises",
  Entreprises:
    "Œuvre ou organisme d'intérêt général ayant un caractère philanthropique, éducatif, scientifique, social, humanitaire, sportif, familial, culturel ou concourant à l'égalité entre les femmes et les hommes, à la mise en valeur du patrimoine artistique, à la défense de l'environnement naturel ou à la diffusion de la culture, de la langue et des connaissances scientifiques françaises",
};

/**
 * Types d'organisme des modèles 11580*05 (2023) et 16216*03 (2026), lus sur impots.gouv.fr le 21/12/2026.
 * Absents, car ce ne sont pas des associations : sociétés d'État, Agence nationale de la recherche, projets de thèse.
 */
const TYPES: TypeOrganisme[] = [
  type('loi1901', 'Association loi 1901', undefined, general),
  type(
    'utilitePublique',
    "Association ou fondation reconnue d'utilité publique",
    undefined,
    { ...general, Obligatoires: ['DateDecret', 'DatePublication'] },
  ),
  type(
    'alsaceMoselle',
    "Association située dans le département de la Moselle, du Bas-Rhin ou du Haut-Rhin dont la mission a été reconnue d'utilité publique",
    undefined,
    { ...general, Obligatoires: ['DateArrete'] },
  ),
  type(
    'fondationUniversitaire',
    "Fondation universitaire ou fondation partenariale mentionnées respectivement aux articles L. 719-12 et L. 719-13 du code de l'éducation",
    undefined,
    general,
  ),
  type('fondationEntreprise', "Fondation d'entreprise", undefined, general),
  type('museeFrance', 'Musée de France', undefined, general),
  type(
    'aidePersonnes',
    'Organisme sans but lucratif fournissant gratuitement une aide alimentaire ou des soins médicaux à des personnes en difficultés ou favorisant leur logement',
    'Organismes sans but lucratif fournissant gratuitement une aide alimentaire, des soins médicaux ou des produits de première nécessité à des personnes en difficulté ou favorisant leur logement',
    general,
  ),
  type('autre', 'Autre organisme', undefined, {
    ...general,
    Obligatoires: ['TypeAutre'],
  }),
  type(
    'cultuelle',
    "Association cultuelle et établissement public reconnus d'Alsace-Moselle",
    "Association cultuelle ou établissement public des cultes reconnus d'Alsace-Moselle",
  ),
  type('fondsDotation', 'Fonds de dotation'),
  type(
    'presse',
    "Association d'intérêt général exerçant des actions concrètes en faveur du pluralisme de la presse, par la prise de participations minoritaires, l'octroi de subventions ou encore de prêts bonifiés à des entreprises de presse",
    null,
  ),
  type(
    'enseignement',
    "Établissement d'enseignement supérieur ou d'enseignement artistique public ou privé, d'intérêt général, à but non lucratif",
  ),
  type(
    'enseignementConsulaire',
    "Établissement d'enseignement supérieur consulaire prévu à l'article L. 711-17 du code de commerce",
    "Établissement d'enseignement supérieur consulaire mentionné à l'article L. 711-17 du code de commerce",
  ),
  type(
    'aidePME',
    "Organisme agréé ayant pour objectif exclusif d'accorder des aides financières ou de fournir des prestations d'accompagnement à des petites et moyennes entreprises",
    "Organisme agréé ayant pour objet exclusif d'accorder des aides financières ou de fournir des prestations d'accompagnement à des petites et moyennes entreprises (4 de l'article 238 bis du CGI)",
    { Obligatoires: ['DateAgrement'] },
  ),
  type(
    'federationPME',
    null,
    "Fédération ou union d'organismes ayant pour objet exclusif de fédérer, d'organiser, de représenter et de promouvoir les organismes agréés en application du 4 de l'article 238 bis du code général des impôts",
    { Obligatoires: ['DateAgrement'] },
  ),
  type(
    'spectacle',
    "Organisme public ou privé dont la gestion est désintéressée et qui a pour activité principale la présentation au public d'œuvres dramatiques, lyriques, musicales, chorégraphiques, cinématographiques, audiovisuelles et de cirque ou l'organisation d'expositions d'art contemporain",
  ),
  type(
    'patrimoine',
    "Fondation du patrimoine ou fondation ou association reconnue d'utilité publique qui subventionnent des travaux sur des monuments historiques dans le cadre de conventions prévues aux articles L. 143-2-1 et L. 143-15 du code du patrimoine",
    undefined,
    { Facultatives: ['DateAgrement'] },
  ),
  type(
    'biensCulturels',
    "Organisme ayant pour objet la sauvegarde, contre les effets d'un conflit armé, des biens culturels mentionnés à l'article 1er de la Convention du 14 mai 1954 pour la protection des biens culturels en cas de conflit armé",
  ),
  type(
    'recherche',
    "Établissement de recherche public ou privé, d'intérêt général, à but non lucratif",
    null,
  ),
  type(
    'rechercheAgreee',
    null,
    "Société ou organisme public ou privé agréé par le ministre chargé du budget en vertu de l'article 4 de l'ordonnance n° 58-882 du 25 septembre 1958 relative à la fiscalité en matière de recherche scientifique et technique",
    { Obligatoires: ['DateAgrement'] },
  ),
  type(
    'insertion',
    "Entreprise d'insertion ou entreprise de travail temporaire d'insertion (articles L. 5132-5 et L. 5132-6 du code du travail)",
    null,
  ),
  type(
    'intermediaire',
    'Association intermédiaire (article L. 5132-7 du code du travail)',
    null,
  ),
  type(
    'chantierInsertion',
    "Ateliers et chantiers d'insertion (article L. 5132-15 du code du travail)",
    null,
  ),
  type(
    'entrepriseAdaptee',
    'Entreprises adaptées (article L. 5213-13 du code du travail)',
    null,
  ),
  type(
    'groupementEmployeurs',
    "Groupement d'employeurs pour l'insertion et la qualification mentionné à l'article L. 1253-1 du code du travail",
    null,
  ),
  type(
    'creationEntreprises',
    "Association reconnue d'utilité publique de financement et d'accompagnement de la création et de la reprise d'entreprises",
    null,
  ),
  type(
    'unionEuropeenne',
    "Organisme établi dans un État membre de l'Union européenne autre que la France, ou en Norvège, Islande ou Liechtenstein, poursuivant des objectifs et présentant des caractéristiques similaires aux organismes précités",
    undefined,
    { Facultatives: ['DateAgrement'] },
  ),
];

/**
 * Organismes qui peuvent recevoir des dons ouvrant droit à la réduction d'IFI : liste limitative de l'article 978 du CGI,
 * lue dans le BOFiP (BOI-PAT-IFI-40-20-10, 08/06/2018) le 22/12/2026. « selon » : le type réunit des organismes qui y ont droit
 * et d'autres qui n'y ont pas droit.
 */
const REGLES_IFI: Record<
  string,
  Pick<TypeOrganisme, 'IFI' | 'ConditionIFI'>
> = {
  ...Object.fromEntries(
    [
      'enseignement',
      'enseignementConsulaire',
      'recherche',
      'fondationUniversitaire',
      'insertion',
      'intermediaire',
      'chantierInsertion',
      'entrepriseAdaptee',
      'groupementEmployeurs',
    ].map((code) => [code, { IFI: 'oui', ConditionIFI: '' }]),
  ),
  utilitePublique: {
    IFI: 'selon',
    ConditionIFI:
      "Seules les fondations reconnues d'utilité publique y ont droit, pas les associations reconnues d'utilité publique.",
  },
  patrimoine: {
    IFI: 'selon',
    ConditionIFI:
      "Seules la Fondation du patrimoine et les fondations reconnues d'utilité publique y ont droit, pas les associations.",
  },
  creationEntreprises: {
    IFI: 'selon',
    ConditionIFI:
      "Seulement si l'association figure sur la liste fixée par l'arrêté du 24 avril 2018.",
  },
  unionEuropeenne: {
    IFI: 'selon',
    ConditionIFI:
      "Seulement si l'organisme est agréé (article 1649 nonies du code général des impôts) ou comparable à un organisme français qui y a droit.",
  },
};

export const TYPES_ORGANISME: TypeOrganisme[] = TYPES.map((t) => ({
  ...t,
  ...REGLES_IFI[t.Code],
}));
