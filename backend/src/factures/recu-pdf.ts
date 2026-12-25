import PDFDocument from 'pdfkit';
import { GRAS, jour, montant, NORMAL } from './facture-pdf';
import { montantEnLettres } from './montant-lettres';

interface Personne {
  Nom: string;
  Adresse: string[];
}

/** Contenu d'un reçu ; montants en centimes, dates AAAA-MM-JJ. */
export interface DocumentRecu {
  Numero: string;
  Date: string;
  Facture: string;
  DateFacture: string;
  Association: Personne;
  Client: Personne;
  /** Somme reçue sur la facture elle-même (TTC, moins les factures d'acompte déduites). */
  Total: number;
  /** Numéros des factures d'acompte déduites (facture finale), citées sans leur montant. */
  AcomptesDeduits?: string[];
  Reglements: { Date: string; Nature: string; Montant: number }[];
  Logo?: Buffer;
}

const MARGE = 50;
const LARGEUR = 595.28 - 2 * MARGE;
const BAS = 841.89 - MARGE;

export async function construireRecu(r: DocumentRecu): Promise<Buffer> {
  const titre = `Reçu n° ${r.Numero}`;
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MARGE, left: MARGE, right: MARGE, bottom: 0 },
    lang: 'fr-FR',
    font: NORMAL,
    info: {
      Title: titre,
      Author: r.Association.Nom,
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

  if (r.Logo) {
    doc.image(r.Logo, MARGE, y, { fit: [150, 60] });
    y += 68;
  }

  ecrire(GRAS, 11).text(r.Association.Nom, MARGE, y, { width: 240 });
  ecrire(NORMAL, 9).text(r.Association.Adresse.join('\n'), { width: 240 });
  const finAssociation = doc.y;
  ecrire(GRAS, 18).text(titre, 310, MARGE, { width: 235 });
  ecrire(NORMAL, 9).text(`Date : ${jour(r.Date)}`, { width: 235 });
  ecrire(GRAS, 11).text(r.Client.Nom, 310, Math.max(doc.y + 14, 128), {
    width: 235,
  });
  ecrire(NORMAL, 9).text(r.Client.Adresse.join('\n'), { width: 235 });
  y = Math.max(finAssociation, doc.y) + 40;

  const date = r.DateFacture ? ` du ${jour(r.DateFacture)}` : '';
  ecrire(NORMAL, 11).text(
    `${r.Association.Nom} certifie avoir reçu de ${r.Client.Nom} la somme de ${montant(r.Total)} (${montantEnLettres(r.Total)}), en paiement de la facture ${r.Facture}${date}${
      r.AcomptesDeduits?.length
        ? `, déduction faite ${r.AcomptesDeduits.length > 1 ? 'des factures' : 'de la facture'} d'acompte ${r.AcomptesDeduits.join(', ')}`
        : ''
    }.`,
    MARGE,
    y,
    { width: LARGEUR, lineGap: 3 },
  );
  y = doc.y + 24;

  const rangee = (cellules: string[], police: string) => {
    ecrire(police, 9);
    const hauteur =
      doc.heightOfString(cellules[1], { width: LARGEUR - 200 }) + 8;

    if (y + hauteur > BAS) {
      doc.addPage();
      ecrire(police, 9);
      y = MARGE;
    }

    doc.text(cellules[0], MARGE + 4, y + 4, { width: 80 });
    doc.text(cellules[1], MARGE + 90, y + 4, { width: LARGEUR - 200 });
    doc.text(cellules[2], MARGE + LARGEUR - 104, y + 4, {
      width: 100,
      align: 'right',
    });
    y += hauteur;
    doc
      .moveTo(MARGE, y)
      .lineTo(MARGE + LARGEUR, y)
      .lineWidth(0.5)
      .stroke('#cccccc');
  };

  rangee(['Date', 'Paiement', 'Montant'], GRAS);

  for (const l of r.Reglements) {
    rangee([l.Date && jour(l.Date), l.Nature, montant(l.Montant)], NORMAL);
  }

  rangee(['', 'Total reçu', montant(r.Total)], GRAS);
  doc.end();
  return fini;
}
