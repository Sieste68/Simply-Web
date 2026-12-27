import { problemes } from './controles';
import {
  DocumentFacture,
  echeance,
  mentions,
  nettoyerTexte,
} from './document-facture';
import { numeroSuivant } from './emission.service';
import { caracteresAbsents, construirePdf, problemeImage } from './facture-pdf';
import { calculer } from './factures.regles';
import { construireXml } from './facturx-xml';
import { codePays } from './pays';

const partie = {
  Nom: "Éclats d'Œuvre & Cie",
  SIREN: '732829320',
  NumTVA: 'FR44732829320',
  Adresse1: '1 rue des Essais',
  Adresse2: '',
  CP: '68000',
  Ville: 'Colmar',
  Pays: '',
  CodePays: 'FR',
  Email: 'contact@exemple.fr',
};
const Lignes = [
  {
    CodeActivite: 'A',
    Description: 'Atelier <1>',
    Quantite: 3,
    PrixUnitaire: 3333,
    TauxTVA: 20,
    MotifTVA: '',
  },
];
const facture = (corps: Partial<DocumentFacture> = {}): DocumentFacture => ({
  Numero: '2026-00001',
  Type: 380,
  Date: '2026-12-21',
  Echeance: '2027-01-20',
  Vendeur: partie,
  SIRET: '73282932000074',
  APE: '',
  Assurance: '',
  Client: { ...partie, NumTVA: '', SIREN: '' },
  Lignes,
  Totaux: calculer(corps.Lignes ?? Lignes, 0),
  Acompte: 0,
  Regime: { ExonerationTVA: 'aucune', MotifExoneration: '261-7' },
  MoyenPaiement: '20',
  Banque: '',
  IBAN: '',
  BIC: '',
  Remarque: '',
  CodeService: '',
  NumeroEngagement: '',
  Mentions: mentions(''),
  ...corps,
});

describe('Émission des factures', () => {
  it('numérote sans trou, repart à 1 chaque année', () => {
    const apres = (IDFacture: string, Date: string, jour: string) =>
      numeroSuivant({ IDFacture, Date }, jour);
    expect(numeroSuivant(undefined, '2026-12-21')).toBe('2026-00001');
    expect(apres('2026-00009', '2026-12-21', '2026-12-21')).toBe('2026-00010');
    expect(apres('2026-00123', '2026-12-31', '2027-01-01')).toBe('2027-00001');
    // Horloge en retard, d'un jour ou d'une année
    expect(() => apres('2026-00001', '2026-12-22', '2026-12-21')).toThrow(
      'date',
    );
    expect(() => apres('2027-00001', '2027-01-01', '2026-12-31')).toThrow(
      'date',
    );
    expect(() => apres('2026-99999', '2026-12-21', '2026-12-21')).toThrow(
      'Plus aucun',
    );
  });

  it('calcule l’échéance à 30 jours', () => {
    expect(echeance('2026-12-21')).toBe('2027-01-20');
    expect(echeance('2028-01-31')).toBe('2028-03-01');
  });

  it('reconnaît les pays écrits en français', () => {
    for (const [nom, code] of [
      ['', 'FR'],
      ['France', 'FR'],
      ['Belgique', 'BE'],
      ['Etats Unis', 'US'],
      ['La Réunion', 'RE'],
      ['réunion', 'RE'],
      ["Côte d'Ivoire", 'CI'],
      ['be', 'BE'],
      ['Angleterre', 'GB'],
      ['Alsace', null],
      ['???', null],
    ] as const) {
      expect([nom, codePays(nom)]).toEqual([nom, code]);
    }
  });

  it('nettoie les textes et repère les caractères hors police', () => {
    expect(nettoyerTexte('a\tb\r\nc\u202fd\u2011e\u200b\u0007 e\u0301')).toBe(
      'a b\nc\u00a0d-e é',
    );
    expect(caracteresAbsents('Œuvre à 5 €, « ça » – Łódź\n')).toEqual([]);
    expect(caracteresAbsents('Fête 🎉🎉 中')).toEqual(['🎉', '中']);
  });

  it('refuse une facture incomplète, en disant où corriger', () => {
    expect(problemes(facture())).toEqual([]);
    const refuse = (corps: Partial<DocumentFacture>, texte: string) =>
      expect(problemes(facture(corps)).join('\n')).toContain(texte);
    refuse({ Lignes: [] }, 'aucune ligne');
    refuse({ Lignes: [{ ...Lignes[0], PrixUnitaire: 0 }] }, 'nul');
    refuse({ Lignes: [{ ...Lignes[0], TauxTVA: 0 }] }, 'TVA à 0 %');
    refuse(
      { Regime: { ExonerationTVA: '293B', MotifExoneration: '261-7' } },
      'régime de TVA a changé',
    );
    refuse(
      { Lignes: [{ ...Lignes[0], Description: 'Fête 🎉' }] },
      'la ligne 1 : 🎉',
    );
    refuse({ SIRET: '' }, 'SIRET');
    refuse({ Vendeur: { ...partie, Email: '' } }, 'E-mail');
    refuse({ Vendeur: { ...partie, NumTVA: '' } }, 'N° de TVA absent');
    refuse({ MoyenPaiement: '30' }, 'IBAN absent');
    refuse({ Client: { ...partie, Ville: '' } }, 'Adresse de facturation');
    refuse({ Client: { ...partie, Pays: 'Alsace', CodePays: null } }, 'Alsace');
    refuse({ Acompte: 12_000 }, 'acompte');
    refuse({ Logo: Buffer.from('non') }, 'Le logo');
  });

  it('refuse un logo aux couleurs d’imprimerie', () => {
    const jpeg = (canaux: number) =>
      Buffer.from([
        0xff,
        0xd8,
        0xff,
        0xc0,
        0,
        8 + 3 * canaux,
        8,
        0,
        1,
        0,
        1,
        canaux,
        ...Array<number>(3 * canaux).fill(0),
      ]);
    expect(problemeImage(jpeg(3))).toBeNull();
    expect(problemeImage(jpeg(4))).toContain('CMJN');
  });

  it('acheteur public : SIRET (BT-46), code service (BT-10), n° d’engagement (BT-13)', () => {
    const sans = construireXml(facture());
    expect(sans).not.toContain('BuyerReference');
    expect(sans).not.toContain('GlobalID');
    expect(sans).not.toContain('BuyerOrderReferencedDocument');
    const f = facture({ CodeService: 'SERV-1', NumeroEngagement: 'EJ 42' });
    f.Client = { ...f.Client, SIREN: '732829320', SIRET: '73282932000074' };
    const xml = construireXml(f);
    expect(xml).toContain(
      '<ram:ApplicableHeaderTradeAgreement><ram:BuyerReference>SERV-1</ram:BuyerReference><ram:SellerTradeParty>',
    );
    expect(xml).toContain(
      '<ram:BuyerTradeParty><ram:GlobalID schemeID="0009">73282932000074</ram:GlobalID><ram:Name>',
    );
    expect(xml).toContain(
      '</ram:BuyerTradeParty><ram:BuyerOrderReferencedDocument><ram:IssuerAssignedID>EJ 42</ram:IssuerAssignedID></ram:BuyerOrderReferencedDocument>',
    );
  });

  it('n° de TVA intracommunautaire de l’acheteur (BT-48) seulement s’il est connu', () => {
    expect(construireXml(facture())).not.toMatch(
      /<ram:BuyerTradeParty>.*schemeID="VA".*<\/ram:BuyerTradeParty>/,
    );
    const f = facture();
    f.Client = { ...f.Client, NumTVA: 'DE123456789' };
    expect(construireXml(f)).toMatch(
      /<ram:BuyerTradeParty>.*<ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">DE123456789<\/ram:ID><\/ram:SpecifiedTaxRegistration><\/ram:BuyerTradeParty>/,
    );
  });

  it('réunit les motifs d’exonération dans un seul bloc du XML', () => {
    const exo = (MotifTVA: string) => ({ ...Lignes[0], TauxTVA: 0, MotifTVA });
    const Regime = {
      ExonerationTVA: 'mixte',
      MotifExoneration: '261-7',
    } as const;
    const un = facture({ Regime, Lignes: [Lignes[0], exo('261-4')] });
    expect(problemes(un)).toEqual([]);
    expect(construireXml(un)).toContain('VATEX-FR-CGI261-4');
    const deux = facture({ Regime, Lignes: [exo('261-7'), exo('261-4')] });
    expect(problemes(deux)).toEqual([]);
    const xml = construireXml(deux);
    expect(xml.match(/<ram:ExemptionReason>/g)).toHaveLength(1);
    expect(xml).toContain('7-1°-a du CGI ; Exonération');
    expect(xml).not.toContain('VATEX');
    expect(problemes(facture({ Regime, Lignes: [exo('')] })).join()).toContain(
      'choisir un taux ou un motif',
    );
  });

  it('facture finale : cadre S4, factures d’acompte citées et ajoutées au déjà payé', async () => {
    // TTC 119,99 ; acompte versé 10 ; deux factures d'acompte de 30 et 20
    const f = facture({
      Acompte: 1000,
      AcomptesDeduits: [
        { Numero: '2026-00001', Date: '2026-11-02', TTC: 3000, TVA: 500 },
        { Numero: '2026-00002', Date: '2026-11-20', TTC: 2000, TVA: 333 },
      ],
    });
    expect(problemes(f)).toEqual([]);
    const xml = construireXml(f);
    expect(xml).toContain('<ram:ID>S4</ram:ID>');
    expect(xml).toContain(
      '<ram:TotalPrepaidAmount>60.00</ram:TotalPrepaidAmount>',
    );
    expect(xml).toContain('<ram:DuePayableAmount>59.99</ram:DuePayableAmount>');
    expect(xml.match(/<ram:InvoiceReferencedDocument>/g)).toHaveLength(2);
    expect(xml).toContain(
      '<ram:IssuerAssignedID>2026-00002</ram:IssuerAssignedID>',
    );
    expect(xml).toContain('format="102">20261102<');
    expect(xml).not.toMatch(/<ram:(\w+)[^>]*><\/ram:\1>/);
    // Sans déduction : S1 comme avant
    expect(construireXml(facture())).toContain('<ram:ID>S1</ram:ID>');
    // Trop déduit, ou facture d'acompte qui en déduit d'autres : refusé
    const trop = facture({
      AcomptesDeduits: [
        { Numero: 'X', Date: '2026-11-02', TTC: 12000, TVA: 0 },
      ],
    });
    expect(problemes(trop).join()).toContain('dépassent le total TTC');
    const acompte = facture({ ...f, Type: 386 });
    expect(problemes(acompte).join()).toContain('ne peut pas en déduire');
    expect((await construirePdf(f, xml)).toString('latin1')).toContain(
      'factur-x.xml',
    );
  });

  it('joint le XML au PDF définitif, jamais au brouillon', async () => {
    const f = facture();
    const xml = construireXml(f);
    expect(xml).toContain(
      '<ram:GrandTotalAmount>119.99</ram:GrandTotalAmount>',
    );
    expect(xml).toContain('Atelier &#60;1&#62;');
    expect(xml).not.toMatch(/<ram:(\w+)[^>]*><\/ram:\1>/); // aucun élément vide
    const definitif = (await construirePdf(f, xml)).toString('latin1');
    expect(definitif).toContain('factur-x.xml');
    expect(definitif).toContain('<pdfaid:part>3</pdfaid:part>');
    const brouillon = (await construirePdf({ ...f, Numero: '' })).toString(
      'latin1',
    );
    expect(brouillon.startsWith('%PDF-')).toBe(true);
    expect(brouillon).not.toContain('factur-x');
  });
});
