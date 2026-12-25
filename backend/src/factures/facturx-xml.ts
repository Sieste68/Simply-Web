import {
  dejaPaye,
  DocumentFacture,
  libelleMoyen,
  mentionsTVA,
  Partie,
} from './document-facture';

const euros = (centimes: number) => (centimes / 100).toFixed(2);
const jour = (date: string) => date.replaceAll('-', '');

/** Neutralise les caractères spéciaux et retire ceux que XML 1.0 interdit. */
function echapper(texte: string): string {
  return texte
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Élément simple, absent si sa valeur est vide : la norme interdit les éléments vides. */
const el = (nom: string, valeur: string, attributs = '') =>
  valeur ? `<ram:${nom}${attributs}>${echapper(valeur)}</ram:${nom}>` : '';

const bloc = (nom: string, ...contenu: string[]) =>
  `<ram:${nom}>${contenu.join('')}</ram:${nom}>`;

const date = (nom: string, valeur: string) =>
  bloc(
    nom,
    `<udt:DateTimeString format="102">${jour(valeur)}</udt:DateTimeString>`,
  );

function partie(p: Partie, vendeurExonere = false): string {
  return [
    // BT-46 : SIRET de l'acheteur (BR-FR-09 : commence par le SIREN, BT-47)
    p.SIRET ? el('GlobalID', p.SIRET, ' schemeID="0009"') : '',
    el('Name', p.Nom),
    p.SIREN
      ? bloc(
          'SpecifiedLegalOrganization',
          el('ID', p.SIREN, ' schemeID="0002"'),
        )
      : '',
    bloc(
      'PostalTradeAddress',
      el('PostcodeCode', p.CP),
      el('LineOne', p.Adresse1),
      el('LineTwo', p.Adresse2),
      el('CityName', p.Ville),
      el('CountryID', p.CodePays ?? ''),
    ),
    p.Email
      ? bloc(
          'URIUniversalCommunication',
          el('URIID', p.Email, ' schemeID="EM"'),
        )
      : '',
    p.NumTVA
      ? bloc('SpecifiedTaxRegistration', el('ID', p.NumTVA, ' schemeID="VA"'))
      : vendeurExonere
        ? bloc('SpecifiedTaxRegistration', el('ID', p.SIREN, ' schemeID="FC"'))
        : '',
  ].join('');
}

/** XML CII d'une facture (Factur-X, profil EN 16931), à joindre au PDF sous le nom factur-x.xml. */
export function construireXml(f: DocumentFacture): string {
  const t = f.Totaux;
  // La norme n'accepte qu'un bloc « exonéré » (BR-E-01) : plusieurs motifs y sont réunis,
  // en texte seulement, le code n'en désignant qu'un
  const motifs = mentionsTVA(f.Lignes);
  const exoneration = {
    Texte: motifs.map((m) => m.Texte).join(' ; '),
    Code: motifs.length === 1 ? motifs[0].Code : '',
  };
  const taxe = (taux: number, avant = '', milieu = '', motifCode = '') =>
    [
      avant,
      el('TypeCode', 'VAT'),
      milieu,
      el('CategoryCode', taux > 0 ? 'S' : 'E'),
      motifCode,
      el('RateApplicablePercent', String(taux)),
    ].join('');

  const lignes = f.Lignes.map((l, i) =>
    bloc(
      'IncludedSupplyChainTradeLineItem',
      bloc('AssociatedDocumentLineDocument', el('LineID', String(i + 1))),
      bloc(
        'SpecifiedTradeProduct',
        el('SellerAssignedID', l.CodeActivite),
        el('Name', l.Description),
      ),
      bloc(
        'SpecifiedLineTradeAgreement',
        bloc(
          'NetPriceProductTradePrice',
          el('ChargeAmount', euros(l.PrixUnitaire)),
        ),
      ),
      bloc(
        'SpecifiedLineTradeDelivery',
        el('BilledQuantity', String(l.Quantite), ' unitCode="C62"'),
      ),
      bloc(
        'SpecifiedLineTradeSettlement',
        bloc('ApplicableTradeTax', taxe(l.TauxTVA)),
        bloc(
          'SpecifiedTradeSettlementLineMonetarySummation',
          el('LineTotalAmount', euros(l.Quantite * l.PrixUnitaire)),
        ),
      ),
    ),
  );

  const taxes = t.Groupes.map((g) => {
    const exonere = g.TauxTVA > 0 ? null : exoneration;
    return bloc(
      'ApplicableTradeTax',
      taxe(
        g.TauxTVA,
        el('CalculatedAmount', euros(g.TVA)),
        el('ExemptionReason', exonere?.Texte ?? '') +
          el('BasisAmount', euros(g.Base)),
        el('ExemptionReasonCode', exonere?.Code ?? ''),
      ),
    );
  });

  const remises = t.Groupes.filter((g) => g.Remise > 0).map((g) =>
    bloc(
      'SpecifiedTradeAllowanceCharge',
      '<ram:ChargeIndicator><udt:Indicator>false</udt:Indicator></ram:ChargeIndicator>',
      el('ActualAmount', euros(g.Remise)),
      el('ReasonCode', '95'),
      el('Reason', 'Remise'),
      bloc('CategoryTradeTax', taxe(g.TauxTVA)),
    ),
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>\n',
    '<rsm:CrossIndustryInvoice',
    ' xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"',
    ' xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100"',
    ' xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"',
    ' xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">',
    '<rsm:ExchangedDocumentContext>',
    // BT-23 : S1, facture de services, comme dans 4D. Valable aussi pour une facture d'acompte
    // (BR-FR-CO-08 ne lui interdit que les cadres B4, S4 et M4). S4 : facture définitive après acompte
    bloc(
      'BusinessProcessSpecifiedDocumentContextParameter',
      el('ID', f.AcomptesDeduits?.length ? 'S4' : 'S1'),
    ),
    bloc(
      'GuidelineSpecifiedDocumentContextParameter',
      el('ID', 'urn:cen.eu:en16931:2017'),
    ),
    '</rsm:ExchangedDocumentContext>',
    '<rsm:ExchangedDocument>',
    el('ID', f.Numero),
    el('TypeCode', String(f.Type)),
    date('IssueDateTime', f.Date),
    f.Remarque ? bloc('IncludedNote', el('Content', f.Remarque)) : '',
    ...f.Mentions.map((m) =>
      bloc('IncludedNote', el('Content', m.Texte), el('SubjectCode', m.Code)),
    ),
    '</rsm:ExchangedDocument>',
    '<rsm:SupplyChainTradeTransaction>',
    ...lignes,
    bloc(
      'ApplicableHeaderTradeAgreement',
      el('BuyerReference', f.CodeService),
      bloc('SellerTradeParty', partie(f.Vendeur, motifs.length > 0)),
      bloc('BuyerTradeParty', partie(f.Client)),
      f.NumeroEngagement
        ? bloc(
            'BuyerOrderReferencedDocument',
            el('IssuerAssignedID', f.NumeroEngagement),
          )
        : '',
    ),
    bloc(
      'ApplicableHeaderTradeDelivery',
      bloc(
        'ActualDeliverySupplyChainEvent',
        date('OccurrenceDateTime', f.Date),
      ),
    ),
    bloc(
      'ApplicableHeaderTradeSettlement',
      el('PaymentReference', f.Numero),
      el('InvoiceCurrencyCode', 'EUR'),
      bloc(
        'SpecifiedTradeSettlementPaymentMeans',
        el('TypeCode', f.MoyenPaiement),
        el('Information', libelleMoyen(f.MoyenPaiement)),
        f.IBAN
          ? bloc(
              'PayeePartyCreditorFinancialAccount',
              el('IBANID', f.IBAN),
              el('AccountName', f.Vendeur.Nom),
            )
          : '',
        f.IBAN && f.BIC
          ? bloc(
              'PayeeSpecifiedCreditorFinancialInstitution',
              el('BICID', f.BIC),
            )
          : '',
      ),
      ...taxes,
      ...remises,
      bloc('SpecifiedTradePaymentTerms', date('DueDateDateTime', f.Echeance)),
      bloc(
        'SpecifiedTradeSettlementHeaderMonetarySummation',
        el('LineTotalAmount', euros(t.Lignes)),
        el('ChargeTotalAmount', '0.00'),
        el('AllowanceTotalAmount', euros(t.Remise)),
        el('TaxBasisTotalAmount', euros(t.HT)),
        el('TaxTotalAmount', euros(t.TVA), ' currencyID="EUR"'),
        el('GrandTotalAmount', euros(t.TTC)),
        el('TotalPrepaidAmount', euros(dejaPaye(f))),
        el('DuePayableAmount', euros(t.TTC - dejaPaye(f))),
      ),
      // BG-3 : factures d'acompte déduites (BT-25, BT-26)
      ...(f.AcomptesDeduits ?? []).map((a) =>
        bloc(
          'InvoiceReferencedDocument',
          el('IssuerAssignedID', a.Numero),
          bloc(
            'FormattedIssueDateTime',
            `<qdt:DateTimeString format="102">${jour(a.Date)}</qdt:DateTimeString>`,
          ),
        ),
      ),
      f.Origine
        ? bloc(
            'InvoiceReferencedDocument',
            el('IssuerAssignedID', f.Origine.Numero),
            f.Origine.Date
              ? bloc(
                  'FormattedIssueDateTime',
                  `<qdt:DateTimeString format="102">${jour(f.Origine.Date)}</qdt:DateTimeString>`,
                )
              : '',
          )
        : '',
    ),
    '</rsm:SupplyChainTradeTransaction>',
    '</rsm:CrossIndustryInvoice>',
  ].join('');
}
