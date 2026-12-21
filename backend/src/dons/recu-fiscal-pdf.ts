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

/** Tout ce qu'imprime un reçu des particuliers ; figé à l'émission (montants en centimes, dates AAAA-MM-JJ). */
export interface ContenuRecu {
  Modele: '11580*05';
  /** Vide : aperçu sans valeur, marqué « SPÉCIMEN ». */
  Numero: string;
  Date: string;
  Organisme: AdresseRecu & {
    Nom: string;
    /** « SIREN 123456789 » ou n° RNA. */
    Identifiant: string;
    Objet: string;
    InteretGeneral: boolean;
    /** Texte du type d'organisme, précisions et dates comprises. */
    Type: string;
  };
  Donateur: AdresseRecu & { Nom: string; Prenom: string };
  Dons: { PK_UUID: string; ID_Don: string; Date: string; Montant: number }[];
  Montant: number;
  /** Date du don, ou « cumul 2026 » pour un reçu annuel. */
  DateDon: string;
  Article200: boolean;
  Article978: boolean;
  Forme: FormeDon;
  Nature: NatureDon;
  Detail: string;
  /** Vide si le don n'est pas en numéraire. */
  Paiement: 'especes' | 'cheque' | 'virement' | '';
  Signataire: { Nom: string; Qualite: string };
}

const MARGE = 40;
const LARGEUR = 595.28 - 2 * MARGE;
const BAS = 841.89 - 40;
const NOIR = '#222222';
const BLEU = '#2a4a7f';

/** Reçu des dons des particuliers : toutes les mentions du modèle 11580*05, présentation propre. */
export async function construireRecuFiscal(
  r: ContenuRecu,
  images: { Logo?: Buffer; Signature?: Buffer },
): Promise<Buffer> {
  const titre = r.Numero
    ? `Reçu fiscal n° ${r.Numero}`
    : 'Reçu fiscal (spécimen)';
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MARGE, left: MARGE, right: MARGE, bottom: 0 },
    bufferPages: true,
    pdfVersion: '1.7',
    ...(r.Numero && { subset: 'PDF/A-3b' }),
    lang: 'fr-FR',
    font: NORMAL,
    info: {
      Title: titre,
      Author: r.Organisme.Nom,
      Creator: 'Simply Asso Web',
      Producer: 'Simply Asso Web',
    },
  } as PDFKit.PDFDocumentOptions);
  const morceaux: Buffer[] = [];
  const fini = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (m: Buffer) => morceaux.push(m));
    doc.on('end', () => resolve(Buffer.concat(morceaux)));
    doc.on('error', reject);
  });
  const ecrire = (police: string, taille: number, couleur = NOIR) =>
    doc.font(police).fontSize(taille).fillColor(couleur);
  let y = MARGE;

  const place = (hauteur: number) => {
    if (y + hauteur > BAS) {
      doc.addPage();
      y = MARGE;
    }
  };

  /** Case à cocher, puis son texte ; renvoie le bas du texte. */
  const caseTexte = (
    coche: boolean,
    texte: string,
    x: number,
    largeur: number,
    taille = 8.5,
  ) => {
    ecrire(NORMAL, taille);
    const hauteur = doc.heightOfString(texte, { width: largeur - 14 });
    place(hauteur + 2);
    doc
      .rect(x, y + 1.5, 8, 8)
      .lineWidth(0.7)
      .stroke(NOIR);

    if (coche) {
      doc
        .moveTo(x + 1.5, y + 3)
        .lineTo(x + 6.5, y + 8)
        .moveTo(x + 6.5, y + 3)
        .lineTo(x + 1.5, y + 8)
        .lineWidth(1.2)
        .stroke(NOIR);
    }

    ecrire(NORMAL, taille).text(texte, x + 13, y, { width: largeur - 14 });
    return y + hauteur;
  };

  /** Plusieurs cases sur une ligne, à largeur égale. */
  const ligneCases = (cases: [boolean, string][]) => {
    const largeur = LARGEUR / cases.length;
    const fin = cases.map(([coche, texte], i) =>
      caseTexte(coche, texte, MARGE + i * largeur, largeur - 6),
    );
    y = Math.max(...fin) + 3;
  };

  const bandeau = (texte: string) => {
    place(40);
    y += 4;
    doc.rect(MARGE, y, LARGEUR, 16).fill('#e8edf3');
    ecrire(GRAS, 10, BLEU).text(texte, MARGE, y + 3, {
      width: LARGEUR,
      align: 'center',
    });
    y += 20;
  };

  /** Libellé et valeur ; `x` et `largeur` : pour deux zones sur une ligne. */
  const champ = (
    libelle: string,
    valeur: string,
    x = MARGE,
    largeur = LARGEUR,
    suite = false,
  ) => {
    ecrire(GRAS, 9, BLEU);
    const debut = `${libelle} : `;
    const hauteur = doc.heightOfString(debut + valeur, { width: largeur });
    place(hauteur);
    doc.text(debut, x, y, { width: largeur, continued: true });
    ecrire(NORMAL, 9).text(valeur || ' ');

    if (!suite) {
      y = doc.y + 1.5;
    }
  };

  const adresse = (a: AdresseRecu) => {
    champ('Adresse', [a.Adresse1, a.Adresse2].filter(Boolean).join(', '));
    const debut = y;
    champ(
      'Code postal et commune',
      `${a.CP} ${a.Ville}`.trim(),
      MARGE,
      LARGEUR * 0.68,
      true,
    );
    const fin = doc.y;
    y = debut;
    champ('Pays', a.Pays, MARGE + LARGEUR * 0.7, LARGEUR * 0.3, true);
    y = Math.max(fin, doc.y) + 1.5;
  };

  // En-tête
  if (images.Logo) {
    doc.image(images.Logo, MARGE, y, { fit: [110, 50] });
  }

  ecrire(GRAS, 12, BLEU).text(
    'Reçu des dons et versements effectués par les particuliers au titre des articles 200 et 978 du code général des impôts',
    MARGE + 125,
    y,
    { width: LARGEUR - 250, align: 'center' },
  );
  ecrire(NORMAL, 7.5).text(
    'Mentions du modèle 2041-RD (cerfa n° 11580*05)',
    MARGE + 125,
    doc.y + 2,
    { width: LARGEUR - 250, align: 'center' },
  );
  const finTitre = doc.y;
  ecrire(NORMAL, 8).text("Numéro d'ordre du reçu", MARGE + LARGEUR - 115, y, {
    width: 115,
    align: 'center',
  });
  doc
    .rect(MARGE + LARGEUR - 115, y + 12, 115, 22)
    .lineWidth(0.7)
    .stroke(NOIR);
  ecrire(GRAS, 11).text(r.Numero || 'SPÉCIMEN', MARGE + LARGEUR - 115, y + 17, {
    width: 115,
    align: 'center',
  });
  y = Math.max(finTitre, y + 52) + 6;

  // Organisme
  bandeau('Organisme bénéficiaire des dons et versements');
  champ('Nom ou dénomination', r.Organisme.Nom);
  champ('Numéro SIREN ou RNA', r.Organisme.Identifiant);
  adresse(r.Organisme);
  champ('Objet', r.Organisme.Objet);
  y += 3;

  if (r.Organisme.InteretGeneral) {
    y =
      caseTexte(true, `${INTERET_GENERAL.Particuliers} :`, MARGE, LARGEUR) + 2;
    ecrire(NORMAL, 8.5);
    const hauteur = doc.heightOfString(r.Organisme.Type, {
      width: LARGEUR - 34,
    });
    place(hauteur);
    doc.circle(MARGE + 24, y + 5.5, 3).fill(NOIR);
    ecrire(NORMAL, 8.5).text(r.Organisme.Type, MARGE + 32, y, {
      width: LARGEUR - 34,
    });
    y = doc.y + 4;
  } else {
    y = caseTexte(true, r.Organisme.Type, MARGE, LARGEUR) + 4;
  }

  // Donateur
  bandeau('Donateur');
  champ('Nom', r.Donateur.Nom);
  champ('Prénoms', r.Donateur.Prenom);
  adresse(r.Donateur);

  // Don
  y += 4;
  place(120);
  ecrire(NORMAL, 9).text(
    "Le bénéficiaire reconnaît avoir reçu des dons et versements ouvrant droit à réduction d'impôt d'un montant de (5) :",
    MARGE,
    y,
    { width: LARGEUR },
  );
  y = doc.y + 4;
  doc.rect(MARGE, y, 150, 20).lineWidth(0.7).stroke(NOIR);
  ecrire(GRAS, 11).text(
    `***${montant(r.Montant).replace(/\u00a0€$/, '')}***`,
    MARGE,
    y + 4,
    {
      width: 150,
      align: 'center',
    },
  );
  ecrire(NORMAL, 9).text('euros', MARGE + 156, y + 5);
  y += 26;
  champ('Somme en toutes lettres', montantEnLettres(r.Montant));
  champ(
    'Date du versement ou du don',
    /^\d{4}-\d{2}-\d{2}$/.test(r.DateDon) ? jour(r.DateDon) : r.DateDon,
  );
  y += 4;
  ecrire(NORMAL, 9).text(
    "Le bénéficiaire certifie sur l'honneur que les dons et versements qu'il reçoit ouvrent droit à la réduction d'impôt prévue à l'article (6) :",
    MARGE,
    y,
    { width: LARGEUR },
  );
  y = doc.y + 4;
  ligneCases([
    [r.Article200, '200 du CGI'],
    [r.Article978, '978 du CGI'],
  ]);

  const sousTitre = (texte: string) => {
    place(30);
    ecrire(GRAS, 9, BLEU).text(texte, MARGE, y, { width: LARGEUR });
    y = doc.y + 3;
  };

  sousTitre('Forme du don :');
  ligneCases([
    [r.Forme === 'authentique', 'Acte authentique'],
    [r.Forme === 'seing', 'Acte sous seing privé'],
    [r.Forme === 'manuel', 'Déclaration de don manuel'],
    [r.Forme === 'autres', 'Autres'],
  ]);
  sousTitre('Nature du don (7) :');
  ligneCases([
    [r.Nature === 'numeraire', 'Numéraire'],
    [r.Nature === 'titres', 'Titres de sociétés cotés'],
    [r.Nature === 'abandon', 'Abandon exprès de revenus ou de produits'],
  ]);
  ligneCases([
    [
      r.Nature === 'frais',
      'Frais engagés par les bénévoles, dont ils renoncent expressément au remboursement',
    ],
    [
      r.Nature === 'autres',
      `Autres (précisez) (8) : ${r.Nature === 'autres' ? r.Detail : ''}`,
    ],
  ]);
  sousTitre('En cas de don en numéraire, mode de versement du don :');
  ligneCases([
    [r.Paiement === 'especes', "Remise d'espèces"],
    [r.Paiement === 'cheque', 'Chèque'],
    [r.Paiement === 'virement', 'Virement, prélèvement, carte bancaire'],
  ]);

  // Date et signature
  place(90);
  y += 2;
  const xSignature = MARGE + LARGEUR - 230;
  ecrire(GRAS, 9, BLEU).text('Date et signature', xSignature, y, {
    width: 230,
    align: 'center',
  });
  y += 14;
  doc.rect(xSignature, y, 230, 66).lineWidth(0.7).stroke(NOIR);
  ecrire(NORMAL, 9).text(
    [`Le ${jour(r.Date)}`, r.Signataire.Nom, r.Signataire.Qualite].join('\n'),
    xSignature + 8,
    y + 6,
    { width: 110 },
  );

  if (images.Signature) {
    doc.image(images.Signature, xSignature + 120, y + 4, { fit: [104, 58] });
  }

  y += 74;

  // Renvois du modèle
  const renvois = [
    '(5) Pour les dons de titres de sociétés cotées et les dons en nature, mentionnez la valeur du don.',
    "(6) L'organisme bénéficiaire peut cocher une ou plusieurs cases, étant entendu que la fraction du montant donné qui ouvre droit pour son auteur à la réduction d'IFI prévue à l'article 978 du CGI ne peut ouvrir droit à la réduction d'IR prévue à l'article 200 du CGI et inversement. En application de l'article L. 80 C du livre des procédures fiscales, il peut demander à l'administration s'il relève de l'une des catégories d'organismes mentionnées à l'article 200 du code général des impôts. Il est rappelé que le fait de délivrer sciemment des documents permettant à un contribuable d'obtenir indûment une réduction d'impôt entraîne l'application de l'amende prévue à l'article 1740 A du code général des impôts.",
    "(7) La réduction d'IFI ne s'applique qu'aux dons en numéraire et aux dons en pleine propriété de titres de sociétés cotées.",
    '(8) Exemple : dons en nature.',
  ].join('\n');
  ecrire(NORMAL, 6.5);
  place(doc.heightOfString(renvois, { width: LARGEUR }) + 6);
  doc
    .moveTo(MARGE, y)
    .lineTo(MARGE + 150, y)
    .lineWidth(0.5)
    .stroke('#999999');
  ecrire(NORMAL, 6.5, '#555555').text(renvois, MARGE, y + 4, {
    width: LARGEUR,
  });

  if (!r.Numero) {
    const pages = doc.bufferedPageRange?.() ?? { start: 0, count: 1 };

    for (let i = pages.start; i < pages.start + pages.count; i++) {
      doc.switchToPage?.(i);
      doc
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

  doc.end();
  return fini;
}
