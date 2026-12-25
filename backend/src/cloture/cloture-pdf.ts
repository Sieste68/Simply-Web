import PDFDocument from 'pdfkit';
import { GRAS, jour, montant, NORMAL } from '../factures/facture-pdf';
import type { Exercice } from './cloture.regles';

/** Contenu du dossier de clôture, figé et scellé. Montants en centimes ; aucun nom de personne. */
export interface ContenuCloture extends Exercice {
  Caisse: {
    Recettes: number;
    Depenses: number;
    Resultat: number;
    Mouvements: number;
    /** Mouvements de l'exercice non vérifiés à la clôture (figés quand même). */
    NonVerifies: number;
    Imputations: { Code: string; Recettes: number; Depenses: number }[];
  };
  Factures: {
    Emises: number;
    TotalEmis: number;
    Avoirs: number;
    TotalAvoirs: number;
    /** Factures émises jusqu'à la fin de l'exercice, non soldées le jour de la clôture. */
    NonSoldees: { Numero: string; Date: string; TTC: number; Reste: number }[];
    TotalNonSolde: number;
  };
  Dons: {
    Nombre: number;
    Total: number;
    Particuliers: number;
    Entreprises: number;
    /** Dons sans reçu fiscal en vigueur le jour de la clôture. */
    SansRecu: number;
    TotalSansRecu: number;
  };
}

/** Dossier de clôture d'un exercice (A4) : caisse par imputation, factures, dons. */
export async function construireDossier(
  c: ContenuCloture,
  association: string,
  cloture: { Le: string; Par: string },
): Promise<Buffer> {
  const MARGE = 50;
  const LARGEUR = 595.28 - 2 * MARGE;
  const BAS = 841.89 - MARGE;
  const titre = `Clôture de l'exercice ${c.Libelle}`;
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MARGE, left: MARGE, right: MARGE, bottom: 0 },
    lang: 'fr-FR',
    font: NORMAL,
    info: {
      Title: titre,
      Author: association,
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
  const ecrire = (police: string, taille: number) =>
    doc.font(police).fontSize(taille).fillColor('#222222');
  let y = MARGE;
  const place = (hauteur: number) => {
    if (y + hauteur > BAS) {
      doc.addPage();
      y = MARGE;
    }
  };
  /** Ligne de tableau : libellé à gauche, colonnes de montants à droite. */
  const ligne = (
    cellules: string[],
    police = NORMAL,
    largeurs = [100, 100],
  ) => {
    place(16);
    ecrire(police, 9);
    const gauche = LARGEUR - largeurs.reduce((a, b) => a + b, 0);
    doc.text(cellules[0], MARGE, y, {
      width: gauche - 8,
      lineBreak: false,
      ellipsis: true,
    });
    let x = MARGE + gauche;
    largeurs.forEach((l, i) => {
      doc.text(cellules[i + 1] ?? '', x, y, { width: l, align: 'right' });
      x += l;
    });
    y += 16;
  };
  const section = (texte: string) => {
    place(40);
    y += 14;
    ecrire(GRAS, 12).text(texte, MARGE, y);
    y = doc.y + 6;
  };

  ecrire(GRAS, 11).text(association, MARGE, y, { width: LARGEUR });
  y = doc.y + 16;
  ecrire(GRAS, 16).text(titre, MARGE, y, { width: LARGEUR });
  y = doc.y + 4;
  ecrire(NORMAL, 10).text(
    `Du ${jour(c.Du)} au ${jour(c.Au)} — clôturé le ${jour(cloture.Le)} par ${cloture.Par}.`,
    MARGE,
    y,
    { width: LARGEUR },
  );
  y = doc.y + 4;
  ecrire(NORMAL, 9).text(
    'Montants TTC. Les pièces datées dans cet exercice ne se créent, ne se corrigent ni ne se retirent plus ; une correction se fait dans l’exercice suivant.',
    MARGE,
    y,
    { width: LARGEUR },
  );
  y = doc.y;

  section('Caisse');
  ligne(['Imputation', 'Recettes', 'Dépenses'], GRAS);
  for (const i of c.Caisse.Imputations) {
    ligne([
      i.Code || '(sans imputation)',
      montant(i.Recettes),
      montant(i.Depenses),
    ]);
  }
  ligne(
    ['Total', montant(c.Caisse.Recettes), montant(c.Caisse.Depenses)],
    GRAS,
  );
  ligne(
    ['Résultat (recettes moins dépenses)', '', montant(c.Caisse.Resultat)],
    GRAS,
  );
  ligne([
    `${c.Caisse.Mouvements} mouvement(s), dont ${c.Caisse.NonVerifies} non vérifié(s) à la clôture`,
  ]);

  section('Factures');
  ligne([
    `Factures émises dans l'exercice : ${c.Factures.Emises}`,
    '',
    montant(c.Factures.TotalEmis),
  ]);
  ligne([
    `Avoirs émis dans l'exercice : ${c.Factures.Avoirs}`,
    '',
    montant(-c.Factures.TotalAvoirs),
  ]);
  if (c.Factures.NonSoldees.length) {
    y += 6;
    ligne(['Non soldées le jour de la clôture', 'TTC', 'Reste dû'], GRAS);
    for (const f of c.Factures.NonSoldees) {
      ligne([
        `${f.Numero} du ${jour(f.Date)}`,
        montant(f.TTC),
        montant(f.Reste),
      ]);
    }
    ligne(['Total restant dû', '', montant(c.Factures.TotalNonSolde)], GRAS);
  } else {
    ligne(['Aucune facture de l’exercice non soldée le jour de la clôture']);
  }

  section('Dons');
  ligne([
    `Dons de l'exercice (annulés exclus) : ${c.Dons.Nombre}`,
    '',
    montant(c.Dons.Total),
  ]);
  ligne(['dont particuliers', '', montant(c.Dons.Particuliers)]);
  ligne(['dont entreprises', '', montant(c.Dons.Entreprises)]);
  ligne([
    `Sans reçu fiscal le jour de la clôture : ${c.Dons.SansRecu}`,
    '',
    montant(c.Dons.TotalSansRecu),
  ]);

  doc.end();
  return fini;
}
