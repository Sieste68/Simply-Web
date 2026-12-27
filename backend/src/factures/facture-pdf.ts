import PDFDocument from 'pdfkit';
import {
  dejaPaye,
  DocumentFacture,
  libelleMoyen,
  MENTION_RECONSTITUTION,
  mentionsTVA,
  Partie,
  TITRES,
} from './document-facture';
import { montantEnLettres } from './montant-lettres';

/** Police Open Sans (licence libre OFL), incorporée au PDF comme l'exige PDF/A. */
export const NORMAL =
  require.resolve('@expo-google-fonts/open-sans/400Regular/OpenSans_400Regular.ttf');
export const GRAS =
  require.resolve('@expo-google-fonts/open-sans/700Bold/OpenSans_700Bold.ttf');
const HAUTEUR_PAGE = 841.89;
const MARGE = 42;
const LARGEUR = 595.28 - 2 * MARGE;
/** Au-dessous : pied de page. */
const BAS = HAUTEUR_PAGE - 82;
const COLONNE_DROITE = 310;
const LARGEUR_DROITE = MARGE + LARGEUR - COLONNE_DROITE;
const NOIR = '#222222';

const COLONNES = [
  { titre: 'Code', largeur: 70 },
  { titre: 'Désignation', largeur: LARGEUR - 70 - 45 - 75 - 50 - 85 },
  { titre: 'Qté', largeur: 45, droite: true },
  { titre: 'PU HT', largeur: 75, droite: true },
  { titre: 'TVA', largeur: 50, droite: true },
  { titre: 'Total HT', largeur: 85, droite: true },
];

const nombre = (valeur: number, options: Intl.NumberFormatOptions) =>
  // Espace fine absente de la police
  valeur.toLocaleString('fr-FR', options).replace(/\u202f/g, '\u00a0');
export const montant = (centimes: number) =>
  `${nombre(centimes / 100, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
const pourcent = (taux: number) =>
  `${nombre(taux, { maximumFractionDigits: 4 })}\u00a0%`;
export const jour = (date: string) => date.split('-').reverse().join('/');
const lignes = (...textes: (string | false)[]) =>
  textes.filter(Boolean).join('\n');
const adresse = (p: Partie) =>
  lignes(
    p.Adresse1,
    p.Adresse2,
    `${p.CP} ${p.Ville}`.trim(),
    p.CodePays !== 'FR' && p.Pays,
  );

/** Ce que les types de pdfkit ne décrivent pas. */
interface ComplementPdf {
  _font: { font: { hasGlyphForCodePoint(code: number): boolean } };
  openImage(image: Buffer): { colorSpace?: string };
  appendXML(xml: string): void;
}
const complement = (doc: PDFKit.PDFDocument) => doc as unknown as ComplementPdf;

let police: ComplementPdf['_font']['font'] | undefined;

/** Caractères que la police ne sait pas écrire : ils rendraient le PDF non conforme. */
export function caracteresAbsents(texte: string): string[] {
  const lue = (police ??= complement(new PDFDocument({ font: NORMAL }))._font
    .font);
  return [...new Set(texte)].filter(
    (c) => c !== '\n' && !lue.hasGlyphForCodePoint(c.codePointAt(0) ?? 0),
  );
}

/** Problème d'une image à placer dans le PDF, ou null. */
export function problemeImage(image: Buffer): string | null {
  try {
    const doc = new PDFDocument();
    const { colorSpace } = complement(doc).openImage(image);

    // Couleurs d'imprimerie interdites avec le profil sRVB du PDF/A
    if (colorSpace === 'DeviceCMYK') {
      return 'est en couleurs CMJN : enregistrer une image en couleurs RVB';
    }

    doc.image(image, 0, 0);
    return null;
  } catch {
    return "n'est pas lisible : enregistrer une autre image";
  }
}

const PROPRIETES_XMP = [
  ['DocumentFileName', 'name of the embedded XML invoice file'],
  ['DocumentType', 'INVOICE'],
  ['Version', 'version of the Factur-X XML schema'],
  ['ConformanceLevel', 'conformance level of the embedded Factur-X data'],
]
  .map(
    ([nom, description]) =>
      `<rdf:li rdf:parseType="Resource"><pdfaProperty:name>${nom}</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>${description}</pdfaProperty:description></rdf:li>`,
  )
  .join('');

/** Métadonnées Factur-X, avec la déclaration du schéma d'extension exigée par PDF/A. */
const XMP = `
<rdf:Description rdf:about="" xmlns:pdfaExtension="http://www.aiim.org/pdfa/ns/extension/" xmlns:pdfaSchema="http://www.aiim.org/pdfa/ns/schema#" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#">
<pdfaExtension:schemas><rdf:Bag><rdf:li rdf:parseType="Resource">
<pdfaSchema:schema>Factur-X PDFA Extension Schema</pdfaSchema:schema>
<pdfaSchema:namespaceURI>urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#</pdfaSchema:namespaceURI>
<pdfaSchema:prefix>fx</pdfaSchema:prefix>
<pdfaSchema:property><rdf:Seq>${PROPRIETES_XMP}</rdf:Seq></pdfaSchema:property>
</rdf:li></rdf:Bag></pdfaExtension:schemas></rdf:Description>
<rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#">
<fx:DocumentType>INVOICE</fx:DocumentType><fx:DocumentFileName>factur-x.xml</fx:DocumentFileName><fx:Version>1.0</fx:Version><fx:ConformanceLevel>EN 16931</fx:ConformanceLevel>
</rdf:Description>`;

/**
 * Avec `xml` : facture définitive, PDF/A-3b au format Factur-X, XML joint.
 * Sans `xml` : devis (PDF/A-3b lui aussi), ou épreuve à vérifier.
 * Sans numéro : épreuve, marquée « BROUILLON », sans valeur.
 */
export async function construirePdf(
  f: DocumentFacture,
  xml?: string,
): Promise<Buffer> {
  const t = f.Totaux;
  const titre = TITRES[f.Type] ?? 'Facture';
  const reference = f.Numero ? `${titre} ${f.Numero}` : `${titre} (brouillon)`;
  const doc = new PDFDocument({
    size: 'A4',
    // Pas de marge basse : les sauts de page sont décidés ici, jamais par pdfkit
    margins: { top: MARGE, left: MARGE, right: MARGE, bottom: 0 },
    pdfVersion: '1.7',
    ...(f.Numero && { subset: 'PDF/A-3b' }),
    lang: 'fr-FR',
    bufferPages: true,
    font: NORMAL,
    info: {
      Title: reference,
      Author: f.Vendeur.Nom,
      Subject: reference,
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
  doc.registerFont('normal', NORMAL);
  doc.registerFont('gras', GRAS);

  if (xml) {
    const maintenant = new Date();
    doc.file(Buffer.from(xml, 'utf8'), {
      name: 'factur-x.xml',
      type: 'text/xml',
      description: 'Factur-X',
      relationship: 'Alternative',
      creationDate: maintenant,
      modifiedDate: maintenant,
    } as PDFKit.Mixins.PDFAttachmentOptions);
    complement(doc).appendXML(XMP);
  }

  const ecrire = (nom: 'normal' | 'gras', taille: number) =>
    doc.font(nom).fontSize(taille).fillColor(NOIR);

  // En-tête : association à gauche, facture et client à droite
  let y = MARGE;

  if (f.Logo) {
    doc.image(f.Logo, MARGE, y, { fit: [150, 60] });
    y += 68;
  }

  ecrire('gras', 11).text(f.Vendeur.Nom, MARGE, y, { width: 240 });
  ecrire('normal', 9).text(lignes(adresse(f.Vendeur), f.Vendeur.Email), {
    width: 240,
  });
  const finVendeur = doc.y;
  ecrire('gras', 18).text(titre, COLONNE_DROITE, MARGE, {
    width: LARGEUR_DROITE,
  });
  ecrire('normal', 9).text(
    lignes(
      f.Numero ? `N° ${f.Numero}` : 'Brouillon à vérifier, sans valeur',
      f.Reconstitution ? MENTION_RECONSTITUTION : '',
      `Date : ${jour(f.Date)}`,
      f.Origine
        ? `Annule la facture ${f.Origine.Numero} du ${jour(f.Origine.Date)}`
        : f.Devis
          ? `Valable jusqu'au ${jour(f.Devis.ValidTo)}`
          : `Échéance : ${jour(f.Echeance)}`,
    ),
    { width: LARGEUR_DROITE },
  );
  const yClient = Math.max(doc.y + 14, 128);
  ecrire('gras', 11).text(f.Client.Nom, COLONNE_DROITE, yClient, {
    width: LARGEUR_DROITE,
  });
  ecrire('normal', 9).text(
    lignes(
      adresse(f.Client),
      f.Client.SIRET
        ? `SIRET : ${f.Client.SIRET}`
        : f.Client.SIREN && `SIREN : ${f.Client.SIREN}`,
      f.Client.NumTVA && `N° TVA : ${f.Client.NumTVA}`,
      f.CodeService && `Code service : ${f.CodeService}`,
      f.NumeroEngagement && `N° d'engagement : ${f.NumeroEngagement}`,
    ),
    { width: LARGEUR_DROITE },
  );
  y = Math.max(finVendeur, doc.y) + 22;

  // Lignes
  const rangee = (cellules: string[], nom: 'normal' | 'gras', haut: number) => {
    let x = MARGE;
    ecrire(nom, 9);
    COLONNES.forEach((c, i) => {
      doc.text(cellules[i], x + 4, y + 4, {
        width: c.largeur - 8,
        align: c.droite ? 'right' : 'left',
      });
      x += c.largeur;
    });
    y += haut;
  };
  const entete = () => {
    doc.rect(MARGE, y, LARGEUR, 20).fill('#e8edf3');
    rangee(
      COLONNES.map((c) => c.titre),
      'gras',
      20,
    );
  };
  const reserver = (hauteur: number, avecEntete = false) => {
    if (y + hauteur <= BAS) return;
    doc.addPage();
    y = MARGE;
    if (avecEntete) entete();
  };

  const motifs = mentionsTVA(f.Lignes);
  /** Colonne TVA : taux, ou renvoi à la mention s'il y en a plusieurs. */
  const tva = (l: DocumentFacture['Lignes'][number]) => {
    if (!l.MotifTVA.startsWith('261')) return pourcent(l.TauxTVA);
    const rang = motifs.findIndex((m) => m.Motif === l.MotifTVA) + 1;
    return motifs.length > 1 ? `Exo. (${rang})` : 'Exonéré';
  };

  entete();

  for (const l of f.Lignes) {
    const cellules = [
      l.CodeActivite,
      l.Description,
      nombre(l.Quantite, {}),
      montant(l.PrixUnitaire),
      tva(l),
      montant(l.Quantite * l.PrixUnitaire),
    ];
    ecrire('normal', 9);
    const hauteurs = COLONNES.map((c, i) =>
      doc.heightOfString(cellules[i], { width: c.largeur - 8 }),
    );
    const hauteur = Math.max(...hauteurs) + 8;
    reserver(hauteur, true);
    rangee(cellules, 'normal', hauteur);
    doc
      .moveTo(MARGE, y)
      .lineTo(MARGE + LARGEUR, y)
      .lineWidth(0.5)
      .stroke('#cccccc');
  }

  // Totaux, jamais coupés entre deux pages
  const recap: [string, string, boolean?][] = [
    ['Total des lignes HT', montant(t.Lignes)],
  ];

  if (t.Remise > 0) {
    recap.push(['Remise', montant(-t.Remise)], ['Total HT', montant(t.HT)]);
  }

  for (const g of t.Groupes.filter((g) => g.TauxTVA > 0)) {
    recap.push([
      `TVA ${pourcent(g.TauxTVA)} sur ${montant(g.Base)}`,
      montant(g.TVA),
    ]);
  }

  // Facture en partie taxée : la part exonérée est dite aussi
  const exonere = t.Groupes.find((g) => g.TauxTVA === 0);

  if (exonere && t.Groupes.length > 1) {
    recap.push([`Exonéré de TVA sur ${montant(exonere.Base)}`, montant(0)]);
  }

  recap.push(['Total TTC', montant(t.TTC), true]);

  if (f.Acompte > 0) {
    recap.push(['Acompte versé', montant(-f.Acompte)]);
  }

  // Facture finale : chaque facture d'acompte déduite, par son TTC (sa TVA y est déjà facturée)
  for (const a of f.AcomptesDeduits ?? []) {
    recap.push([
      `Facture d'acompte ${a.Numero} du ${a.Date.split('-').reverse().join('/')}`,
      montant(-a.TTC),
    ]);
  }

  if (f.Devis) {
    // Rien à payer sur un devis : le total TTC suffit
  } else if (!f.Origine) {
    recap.push(['Net à payer', montant(t.TTC - dejaPaye(f)), true]);
  } else {
    // Dit aussi quand il n'y a rien : l'avoir annule alors seulement la dette du client
    recap.push([
      f.ARembourser ? 'Déjà versé, à vous rembourser' : 'À rembourser',
      montant(f.ARembourser ?? 0),
      true,
    ]);
  }
  y += 12;
  reserver(recap.length * 16 + 10);

  for (const [libelle, valeur, important] of recap) {
    ecrire(important ? 'gras' : 'normal', important ? 10 : 9);
    doc.text(libelle, MARGE + LARGEUR - 310, y, { width: 200, align: 'right' });
    doc.text(valeur, MARGE + LARGEUR - 104, y, { width: 100, align: 'right' });
    y += 16;
  }

  // Remarque, paiement et mentions
  y += 10;
  const paragraphe = (texte: string, taille: number) => {
    if (!texte) return;

    // Une ligne à la fois : une remarque de nombreuses lignes peut continuer page suivante
    for (const ligne of texte.split('\n')) {
      ecrire('normal', taille);
      const hauteur = doc.heightOfString(ligne || ' ', { width: LARGEUR });
      reserver(hauteur);
      doc.text(ligne, MARGE, y, { width: LARGEUR });
      y += hauteur;
    }

    y += 5;
  };

  if (f.Devis) {
    paragraphe(`Soit la somme de ${montantEnLettres(t.TTC)}.`, 9);
  }

  paragraphe(f.Remarque, 9);

  motifs.forEach((m, i) =>
    paragraphe(motifs.length > 1 ? `(${i + 1}) ${m.Texte}` : m.Texte, 9),
  );

  if (!f.Origine && f.MoyenPaiement !== '1') {
    paragraphe(`Paiement : ${libelleMoyen(f.MoyenPaiement)}`, 9);
  }

  if (f.IBAN) {
    paragraphe(
      [
        f.Banque,
        `IBAN : ${f.IBAN.replace(/(.{4})(?=.)/g, '$1 ')}`,
        f.BIC && `BIC : ${f.BIC}`,
      ]
        .filter(Boolean)
        .join(' - '),
      9,
    );
  }

  if (f.ImageRib) {
    reserver(125);
    doc.image(f.ImageRib, MARGE, y, { fit: [300, 115] });
    y += 125;
  }

  // Retard de paiement et escompte : sans objet sur un avoir, gardés dans le XML qui les exige
  for (const m of f.Origine || f.Devis ? [] : f.Mentions) {
    paragraphe(m.Texte, 7.5);
  }

  if (f.Assurance) {
    paragraphe(`Assurance : ${f.Assurance}`, 7.5);
  }

  if (f.Devis) {
    paragraphe(f.Devis.Conditions, 7.5);

    // Cadre à signer par le client, jamais coupé entre deux pages
    const largeur = 260;
    const hauteur = 125;
    const x = MARGE + LARGEUR - largeur;
    y += 10;
    reserver(hauteur);
    doc.rect(x, y, largeur, hauteur).lineWidth(0.5).stroke('#888888');
    ecrire('gras', 9).text('Acceptation du client', x + 10, y + 8);
    ecrire('normal', 8).text(
      'Date, nom et signature, précédés de la mention manuscrite « Bon pour accord » :',
      x + 10,
      y + 24,
      { width: largeur - 20 },
    );
    y += hauteur;
  }

  // Pied de chaque page
  const identite = [
    f.Vendeur.Nom,
    f.SIRET && `SIRET ${f.SIRET}`,
    f.APE && `APE ${f.APE}`,
    f.Vendeur.NumTVA && `N° TVA ${f.Vendeur.NumTVA}`,
  ]
    .filter(Boolean)
    .join(' - ');
  const { count } = doc.bufferedPageRange();

  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    doc.font('normal').fontSize(7.5).fillColor('#555555');
    doc.text(identite, MARGE, HAUTEUR_PAGE - 62, {
      width: LARGEUR,
      // Un nom très long tient sur deux lignes, au-dessus de la référence
      height: 22,
      align: 'center',
      ellipsis: true,
    });
    doc.text(
      `${reference} - page ${i + 1}/${count}`,
      MARGE,
      HAUTEUR_PAGE - 38,
      {
        width: LARGEUR,
        align: 'center',
      },
    );

    const filigrane = !f.Numero
      ? 'BROUILLON'
      : f.Reconstitution
        ? 'RECONSTITUTION'
        : '';

    if (filigrane) {
      doc.save();
      doc.rotate(-45, { origin: [595.28 / 2, HAUTEUR_PAGE / 2] });
      doc
        .font('gras')
        .fontSize(filigrane === 'BROUILLON' ? 90 : 64)
        .fillColor('#888888', 0.18)
        .text(filigrane, 0, HAUTEUR_PAGE / 2 - 60, {
          width: 595.28,
          align: 'center',
          lineBreak: false,
        });
      doc.restore();
      doc.fillOpacity(1);
    }
  }

  doc.end();
  return fini;
}
