import PDFDocument from 'pdfkit';
import { GRAS, jour, montant, NORMAL } from '../factures/facture-pdf';
import { montantEnLettres } from '../factures/montant-lettres';
import { INTERET_GENERAL } from '../parametres/organismes';
import type { FormeDon, NatureDon } from './dons.regles';

/** Adresse telle qu'imprimée. */
export interface AdresseRecu {
  Adresse1: string;
  Adresse2: string;
  CP: string;
  Ville: string;
  Pays: string;
}

/** Organisme bénéficiaire, commun aux deux modèles. */
export type OrganismeRecu = AdresseRecu & {
  Nom: string;
  /** « SIREN 123456789 » ou n° RNA. */
  Identifiant: string;
  Objet: string;
  InteretGeneral: boolean;
  /** Texte du type d'organisme, précisions et dates comprises. */
  Type: string;
};

/** Don couvert par le reçu (centimes, AAAA-MM-JJ). */
export interface DonRecu {
  PK_UUID: string;
  ID_Don: string;
  Date: string;
  Montant: number;
  /** Nature et paiement en clair, pour l'annexe d'un reçu de plusieurs dons. */
  Libelle?: string;
}

interface Commun {
  /** Vide : aperçu sans valeur, marqué « SPÉCIMEN ». */
  Numero: string;
  Date: string;
  Organisme: OrganismeRecu;
  Dons: DonRecu[];
  /** Total du reçu, en centimes. */
  Montant: number;
  Signataire: { Nom: string; Qualite: string };
}

/** Reçu des particuliers (modèle 11580*05) ; figé à l'émission. */
export interface ContenuRecuParticulier extends Commun {
  Modele: '11580*05';
  Donateur: AdresseRecu & { Nom: string; Prenom: string };
  /** Date du don (AAAA-MM-JJ), ou période en clair pour un reçu de plusieurs dons. */
  DateDon: string;
  Article200: boolean;
  Article978: boolean;
  /** Une case par forme, nature et paiement présents parmi les dons du reçu. */
  Formes: FormeDon[];
  Natures: NatureDon[];
  /** Précision des dons de nature « autres ». */
  Detail: string;
  /** Vide si aucun don n'est en numéraire. */
  Paiements: Exclude<FormeVersement, 'autre'>[];
  /**
   * Paiements sans case sur le modèle (chèques-vacances, coupons sport… d'une cotisation), écrits en clair ;
   * absent sinon (reçus émis avant le 25/12/2026 compris).
   */
  PaiementsAutres?: string;
}

export type FormeVersement = 'especes' | 'cheque' | 'virement' | 'autre';

/** Reçu des entreprises (modèle 16216*03) ; figé à l'émission. */
export interface ContenuRecuEntreprise extends Commun {
  Modele: '16216*03';
  Donateur: AdresseRecu & {
    Nom: string;
    FormeJuridique: string;
    SIREN: string;
  };
  /** Dons en nature : valeur donnée par l'entreprise (centimes) et description exhaustive. */
  Nature: number;
  Description: string;
  /** Versements en argent (centimes) et leurs formes. */
  Versements: number;
  Formes: FormeVersement[];
  /** Date (AAAA-MM-JJ) ou période des dons. */
  Periode: string;
}

export type ContenuRecu = ContenuRecuParticulier | ContenuRecuEntreprise;

const MARGE = 40;
const LARGEUR = 595.28 - 2 * MARGE;
const BAS = 841.89 - 40;
const NOIR = '#222222';
const BLEU = '#2a4a7f';

const TITRES: Record<ContenuRecu['Modele'], [string, string]> = {
  '11580*05': [
    'Reçu des dons et versements effectués par les particuliers au titre des articles 200 et 978 du code général des impôts',
    'Mentions du modèle 2041-RD (cerfa n° 11580*05)',
  ],
  '16216*03': [
    "Reçu des dons et versements effectués par les entreprises au titre de l'article 238 bis du code général des impôts",
    'Mentions du modèle 2041-MEC-SD (cerfa n° 16216*03)',
  ],
};

/** Reçu fiscal, présentation propre au logiciel, avec toutes les mentions du modèle officiel. */
export async function construireRecuFiscal(
  r: ContenuRecu,
  images: { Logo?: Buffer; Signature?: Buffer },
): Promise<Buffer> {
  const d = new Dessin(r, images);

  if (r.Modele === '11580*05') {
    particulier(d, r);
  } else {
    entreprise(d, r);
  }

  if (r.Dons.length > 1) {
    d.annexe(r);
  }

  return d.terminer(r.Numero);
}

function particulier(d: Dessin, r: ContenuRecuParticulier): void {
  d.organisme(r.Organisme, INTERET_GENERAL.Particuliers);
  d.bandeau('Donateur');
  d.champ('Nom', r.Donateur.Nom);
  d.champ('Prénoms', r.Donateur.Prenom);
  d.adresse(r.Donateur);
  d.y += 4;
  d.paragraphe(
    "Le bénéficiaire reconnaît avoir reçu des dons et versements ouvrant droit à réduction d'impôt d'un montant de (5) :",
  );
  d.montant(r.Montant);
  d.champ(
    'Date du versement ou du don',
    /^\d{4}-\d{2}-\d{2}$/.test(r.DateDon) ? jour(r.DateDon) : r.DateDon,
  );
  d.y += 4;
  d.paragraphe(
    "Le bénéficiaire certifie sur l'honneur que les dons et versements qu'il reçoit ouvrent droit à la réduction d'impôt prévue à l'article (6) :",
  );
  d.ligneCases([
    [r.Article200, '200 du CGI'],
    [r.Article978, '978 du CGI'],
  ]);
  d.sousTitre('Forme du don :');
  d.ligneCases([
    [r.Formes.includes('authentique'), 'Acte authentique'],
    [r.Formes.includes('seing'), 'Acte sous seing privé'],
    [r.Formes.includes('manuel'), 'Déclaration de don manuel'],
    [r.Formes.includes('autres'), 'Autres'],
  ]);
  d.sousTitre('Nature du don (7) :');
  d.ligneCases([
    [r.Natures.includes('numeraire'), 'Numéraire'],
    [r.Natures.includes('titres'), 'Titres de sociétés cotés'],
    [r.Natures.includes('abandon'), 'Abandon exprès de revenus ou de produits'],
  ]);
  d.ligneCases([
    [
      r.Natures.includes('frais'),
      'Frais engagés par les bénévoles, dont ils renoncent expressément au remboursement',
    ],
    [r.Natures.includes('autres'), `Autres (précisez) (8) : ${r.Detail}`],
  ]);
  d.sousTitre('En cas de don en numéraire, mode de versement du don :');
  d.ligneCases([
    [r.Paiements.includes('especes'), "Remise d'espèces"],
    [r.Paiements.includes('cheque'), 'Chèque'],
    [r.Paiements.includes('virement'), 'Virement, prélèvement, carte bancaire'],
  ]);
  if (r.PaiementsAutres) {
    d.champ('Autre mode de versement', r.PaiementsAutres);
  }
  d.signature(r);
  d.renvois([
    '(5) Pour les dons de titres de sociétés cotées et les dons en nature, mentionnez la valeur du don.',
    "(6) L'organisme bénéficiaire peut cocher une ou plusieurs cases, étant entendu que la fraction du montant donné qui ouvre droit pour son auteur à la réduction d'IFI prévue à l'article 978 du CGI ne peut ouvrir droit à la réduction d'IR prévue à l'article 200 du CGI et inversement. En application de l'article L. 80 C du livre des procédures fiscales, il peut demander à l'administration s'il relève de l'une des catégories d'organismes mentionnées à l'article 200 du code général des impôts. Il est rappelé que le fait de délivrer sciemment des documents permettant à un contribuable d'obtenir indûment une réduction d'impôt entraîne l'application de l'amende prévue à l'article 1740 A du code général des impôts.",
    "(7) La réduction d'IFI ne s'applique qu'aux dons en numéraire et aux dons en pleine propriété de titres de sociétés cotées.",
    '(8) Exemple : dons en nature.',
  ]);
}

function entreprise(d: Dessin, r: ContenuRecuEntreprise): void {
  d.organisme(r.Organisme, INTERET_GENERAL.Entreprises);
  d.bandeau('Entreprise donatrice');
  d.champ("Dénomination de l'entreprise", r.Donateur.Nom);
  d.deuxChamps(
    ['Forme juridique', r.Donateur.FormeJuridique],
    ['Numéro SIREN', r.Donateur.SIREN],
  );
  d.adresse(r.Donateur);
  d.bandeau("Dons et versements effectués par l'entreprise");
  d.paragraphe(
    "L'organisme bénéficiaire reconnaît avoir reçu, au titre de la réduction d'impôt prévue à l'article 238 bis du code général des impôts, des dons en nature pour une valeur en euros égale à (5) :",
    true,
  );
  d.montant(r.Nature, 'Valeur totale des dons en nature en toutes lettres');
  d.champ(
    'Description exhaustive des biens et prestations reçus et acceptés (6) (nature et quantité) (7) et détail des salariés mis à disposition',
    r.Description || 'néant',
  );
  d.y += 4;
  d.paragraphe(
    "L'organisme bénéficiaire reconnaît avoir reçu, au titre de la réduction d'impôt prévue à l'article 238 bis du code général des impôts, des versements pour une valeur totale égale à :",
    true,
  );
  d.montant(r.Versements, 'Total des versements en toutes lettres');
  d.sousTitre('Forme des versements (8) :');
  d.ligneCases([
    [r.Formes.includes('especes'), "Remise d'espèces"],
    [r.Formes.includes('cheque'), 'Chèque'],
    [r.Formes.includes('virement'), 'Virement, prélèvement ou carte bancaire'],
    [r.Formes.includes('autre'), 'Autre'],
  ]);
  d.y += 2;
  d.paragraphe(
    "Montant total des dons et versements reçus par l'organisme :",
    true,
  );
  d.montant(r.Montant, 'Montant total en toutes lettres');
  d.signature(r, [
    'Date ou période au cours de laquelle les dons et versements ont été effectués (9)',
    /^\d{4}-\d{2}-\d{2}$/.test(r.Periode) ? jour(r.Periode) : r.Periode,
  ]);
  d.renvois([
    "(5) L'organisme bénéficiaire des dons en nature reporte sur le reçu fiscal le montant indiqué par l'entreprise donatrice.",
    "(6) L'entreprise ne peut pas prétendre au bénéfice de la réduction d'impôt à raison des dons en nature refusés par l'organisme.",
    '(7) La description peut être établie par l’organisme bénéficiaire sur papier libre signé, daté et joint à la présente attestation.',
    "(8) L'organisme bénéficiaire des versements peut cocher une ou plusieurs cases.",
    "(9) L'organisme bénéficiaire peut établir un reçu unique pour plusieurs dons et versements effectués lors d'une période déterminée (à titre d'exemple, un mois, un trimestre, l'année civile ou encore l'exercice fiscal de l'entreprise donatrice). L'organisme bénéficiaire devra cependant s'assurer que la période sur laquelle porte le reçu fiscal n'est pas à cheval sur deux exercices fiscaux différents de l'entreprise donatrice, notamment dans le cas où l'exercice fiscal de l'entreprise donatrice ne coïncide pas avec l'année civile.",
  ]);
}

/** Outils de dessin d'une page A4, communs aux deux reçus. */
class Dessin {
  readonly doc: PDFKit.PDFDocument;
  y = MARGE;
  private readonly fini: Promise<Buffer>;

  constructor(
    r: ContenuRecu,
    private readonly images: { Logo?: Buffer; Signature?: Buffer },
  ) {
    const [titre, modele] = TITRES[r.Modele];
    this.doc = new PDFDocument({
      size: 'A4',
      margins: { top: MARGE, left: MARGE, right: MARGE, bottom: 0 },
      bufferPages: true,
      pdfVersion: '1.7',
      ...(r.Numero && { subset: 'PDF/A-3b' }),
      lang: 'fr-FR',
      font: NORMAL,
      info: {
        Title: r.Numero
          ? `Reçu fiscal n° ${r.Numero}`
          : 'Reçu fiscal (spécimen)',
        Author: r.Organisme.Nom,
        Creator: 'Simply Asso Web',
        Producer: 'Simply Asso Web',
      },
    } as PDFKit.PDFDocumentOptions);
    const morceaux: Buffer[] = [];
    this.fini = new Promise<Buffer>((resolve, reject) => {
      this.doc.on('data', (m: Buffer) => morceaux.push(m));
      this.doc.on('end', () => resolve(Buffer.concat(morceaux)));
      this.doc.on('error', reject);
    });
    this.entete(titre, modele, r.Numero);
  }

  ecrire(police: string, taille: number, couleur = NOIR) {
    return this.doc.font(police).fontSize(taille).fillColor(couleur);
  }

  /** Nouvelle page si la hauteur demandée ne tient plus. */
  place(hauteur: number): void {
    if (this.y + hauteur > BAS) {
      this.doc.addPage();
      this.y = MARGE;
    }
  }

  private entete(titre: string, modele: string, numero: string): void {
    const y = this.y;

    if (this.images.Logo) {
      this.doc.image(this.images.Logo, MARGE, y, { fit: [110, 50] });
    }

    this.ecrire(GRAS, 12, BLEU).text(titre, MARGE + 125, y, {
      width: LARGEUR - 250,
      align: 'center',
    });
    this.ecrire(NORMAL, 7.5).text(modele, MARGE + 125, this.doc.y + 2, {
      width: LARGEUR - 250,
      align: 'center',
    });
    const finTitre = this.doc.y;
    const x = MARGE + LARGEUR - 115;
    this.ecrire(NORMAL, 8).text("Numéro d'ordre du reçu", x, y, {
      width: 115,
      align: 'center',
    });
    this.doc
      .rect(x, y + 12, 115, 22)
      .lineWidth(0.7)
      .stroke(NOIR);
    this.ecrire(GRAS, 11).text(numero || 'SPÉCIMEN', x, y + 17, {
      width: 115,
      align: 'center',
    });
    this.y = Math.max(finTitre, y + 52) + 6;
  }

  bandeau(texte: string): void {
    this.place(40);
    this.y += 4;
    this.doc.rect(MARGE, this.y, LARGEUR, 16).fill('#e8edf3');
    this.ecrire(GRAS, 10, BLEU).text(texte, MARGE, this.y + 3, {
      width: LARGEUR,
      align: 'center',
    });
    this.y += 20;
  }

  /** Libellé et valeur ; `x` et `largeur` : pour deux zones sur une ligne. */
  champ(
    libelle: string,
    valeur: string,
    x = MARGE,
    largeur = LARGEUR,
    suite = false,
  ): void {
    this.ecrire(GRAS, 9, BLEU);
    const debut = `${libelle} : `;
    this.place(this.doc.heightOfString(debut + valeur, { width: largeur }));
    this.doc.text(debut, x, this.y, { width: largeur, continued: true });
    this.ecrire(NORMAL, 9).text(valeur || ' ');

    if (!suite) {
      this.y = this.doc.y + 1.5;
    }
  }

  /** Deux zones sur une ligne : 68 % et 30 % de la largeur. */
  deuxChamps(
    [libelle1, valeur1]: [string, string],
    [libelle2, valeur2]: [string, string],
  ): void {
    const debut = this.y;
    this.champ(libelle1, valeur1, MARGE, LARGEUR * 0.68, true);
    const fin = this.doc.y;
    this.y = debut;
    this.champ(libelle2, valeur2, MARGE + LARGEUR * 0.7, LARGEUR * 0.3, true);
    this.y = Math.max(fin, this.doc.y) + 1.5;
  }

  adresse(a: AdresseRecu): void {
    this.champ('Adresse', [a.Adresse1, a.Adresse2].filter(Boolean).join(', '));
    this.deuxChamps(
      ['Code postal et commune', `${a.CP} ${a.Ville}`.trim()],
      ['Pays', a.Pays],
    );
  }

  paragraphe(texte: string, gras = false): void {
    this.ecrire(gras ? GRAS : NORMAL, 9, gras ? BLEU : NOIR);
    this.place(this.doc.heightOfString(texte, { width: LARGEUR }) + 30);
    this.doc.text(texte, MARGE, this.y, { width: LARGEUR });
    this.y = this.doc.y + 4;
  }

  /** Montant encadré, puis en toutes lettres. */
  montant(centimes: number, libelle = 'Somme en toutes lettres'): void {
    this.place(40);
    this.doc.rect(MARGE, this.y, 150, 20).lineWidth(0.7).stroke(NOIR);
    this.ecrire(GRAS, 11).text(
      `***${montant(centimes).replace(/\u00a0€$/, '')}***`,
      MARGE,
      this.y + 4,
      { width: 150, align: 'center' },
    );
    this.ecrire(NORMAL, 9).text('euros', MARGE + 156, this.y + 5);
    // En toutes lettres, à droite du cadre
    const debut = this.y;
    this.y += 5;
    this.champ(
      libelle,
      montantEnLettres(centimes),
      MARGE + 190,
      LARGEUR - 190,
      true,
    );
    this.y = Math.max(debut + 24, this.doc.y + 3);
  }

  /** Case à cocher, puis son texte ; renvoie le bas du texte. */
  caseTexte(
    coche: boolean,
    texte: string,
    x: number,
    largeur: number,
    taille = 8.5,
  ): number {
    this.ecrire(NORMAL, taille);
    const hauteur = this.doc.heightOfString(texte, { width: largeur - 14 });
    this.place(hauteur + 2);
    this.doc
      .rect(x, this.y + 1.5, 8, 8)
      .lineWidth(0.7)
      .stroke(NOIR);

    if (coche) {
      this.doc
        .moveTo(x + 1.5, this.y + 3)
        .lineTo(x + 6.5, this.y + 8)
        .moveTo(x + 6.5, this.y + 3)
        .lineTo(x + 1.5, this.y + 8)
        .lineWidth(1.2)
        .stroke(NOIR);
    }

    this.ecrire(NORMAL, taille).text(texte, x + 13, this.y, {
      width: largeur - 14,
    });
    return this.y + hauteur;
  }

  /** Plusieurs cases sur une ligne, à largeur égale. */
  ligneCases(cases: [boolean, string][]): void {
    const largeur = LARGEUR / cases.length;
    const fin = cases.map(([coche, texte], i) =>
      this.caseTexte(coche, texte, MARGE + i * largeur, largeur - 6),
    );
    this.y = Math.max(...fin) + 3;
  }

  sousTitre(texte: string): void {
    this.place(30);
    this.ecrire(GRAS, 9, BLEU).text(texte, MARGE, this.y, { width: LARGEUR });
    this.y = this.doc.y + 3;
  }

  /** Organisme bénéficiaire et son type, coché. */
  organisme(o: OrganismeRecu, interetGeneral: string): void {
    this.bandeau('Organisme bénéficiaire des dons et versements');
    this.champ('Nom ou dénomination', o.Nom);
    this.champ('Numéro SIREN ou RNA', o.Identifiant);
    this.adresse(o);
    this.champ('Objet', o.Objet);
    this.y += 3;

    if (o.InteretGeneral) {
      this.y = this.caseTexte(true, `${interetGeneral} :`, MARGE, LARGEUR) + 2;
      this.ecrire(NORMAL, 8.5);
      this.place(this.doc.heightOfString(o.Type, { width: LARGEUR - 34 }));
      this.doc.circle(MARGE + 24, this.y + 5.5, 3).fill(NOIR);
      this.ecrire(NORMAL, 8.5).text(o.Type, MARGE + 32, this.y, {
        width: LARGEUR - 34,
      });
      this.y = this.doc.y + 4;
    } else {
      this.y = this.caseTexte(true, o.Type, MARGE, LARGEUR) + 4;
    }
  }

  /** Cadre de signature à droite ; `gauche` : zone imprimée à côté (période du reçu des entreprises). */
  signature(r: ContenuRecu, gauche?: [string, string]): void {
    this.place(90);
    this.y += 2;
    const x = MARGE + LARGEUR - 230;

    if (gauche) {
      const debut = this.y;
      this.champ(gauche[0], gauche[1], MARGE, LARGEUR - 250, true);
      this.y = debut;
    }

    this.ecrire(GRAS, 9, BLEU).text('Date et signature', x, this.y, {
      width: 230,
      align: 'center',
    });
    this.y += 14;
    this.doc.rect(x, this.y, 230, 66).lineWidth(0.7).stroke(NOIR);
    this.ecrire(NORMAL, 9).text(
      [`Le ${jour(r.Date)}`, r.Signataire.Nom, r.Signataire.Qualite].join('\n'),
      x + 8,
      this.y + 6,
      { width: 110 },
    );

    if (this.images.Signature) {
      this.doc.image(this.images.Signature, x + 120, this.y + 4, {
        fit: [104, 58],
      });
    }

    this.y += 74;
  }

  /** Page jointe au reçu de plusieurs dons : chaque don, puis le total. */
  annexe(r: ContenuRecu): void {
    this.doc.addPage();
    this.y = MARGE;
    const titre = r.Numero
      ? `Détail des dons et versements du reçu n° ${r.Numero}`
      : 'Détail des dons et versements du reçu (spécimen)';
    this.bandeau(titre);
    this.champ(
      'Donateur',
      r.Modele === '11580*05'
        ? `${r.Donateur.Nom} ${r.Donateur.Prenom}`.trim()
        : r.Donateur.Nom,
    );
    this.y += 6;
    // Colonnes : numéro, date, nature, montant
    const x = [MARGE, MARGE + 80, MARGE + 165, MARGE + LARGEUR - 110];
    const ligne = (valeurs: string[], police: string) => {
      this.place(16);
      this.ecrire(police, 9);
      valeurs.forEach((v, i) =>
        this.doc.text(v, x[i], this.y, {
          width: i === 3 ? 110 : x[i + 1] - x[i] - 6,
          align: i === 3 ? 'right' : 'left',
          lineBreak: false,
        }),
      );
      this.y += 14;
      this.doc
        .moveTo(MARGE, this.y - 2)
        .lineTo(MARGE + LARGEUR, this.y - 2)
        .lineWidth(0.3)
        .stroke('#bbbbbb');
    };
    ligne(['N° du don', 'Date', 'Nature', 'Montant'], GRAS);

    for (const don of r.Dons) {
      ligne(
        [don.ID_Don, jour(don.Date), don.Libelle ?? '', montant(don.Montant)],
        NORMAL,
      );
    }

    ligne(['', '', `Total (${r.Dons.length} dons)`, montant(r.Montant)], GRAS);
  }

  renvois(lignes: string[]): void {
    const texte = lignes.join('\n');
    this.ecrire(NORMAL, 6.5);
    this.place(this.doc.heightOfString(texte, { width: LARGEUR }) + 6);
    this.doc
      .moveTo(MARGE, this.y)
      .lineTo(MARGE + 150, this.y)
      .lineWidth(0.5)
      .stroke('#999999');
    this.ecrire(NORMAL, 6.5, '#555555').text(texte, MARGE, this.y + 4, {
      width: LARGEUR,
    });
  }

  /** Marque « SPÉCIMEN » sur chaque page d'un aperçu, puis ferme le document. */
  terminer(numero: string): Promise<Buffer> {
    if (!numero) {
      const pages = this.doc.bufferedPageRange();

      for (let i = pages.start; i < pages.start + pages.count; i++) {
        this.doc.switchToPage(i);
        this.doc
          .save()
          .rotate(-35, { origin: [297, 420] })
          .font(GRAS)
          .fontSize(80)
          .fillColor('#d0d0d0')
          .fillOpacity(0.5)
          .text('SPÉCIMEN', 40, 380, { width: 515, align: 'center' })
          .restore();
      }
    }

    this.doc.end();
    return this.fini;
  }
}
