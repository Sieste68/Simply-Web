"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryMode = exports.NullableJsonNullValueInput = exports.SortOrder = exports.InteractionsScalarFieldEnum = exports.LignesDevisScalarFieldEnum = exports.DevisScalarFieldEnum = exports.MessagesScalarFieldEnum = exports.AssociationsScalarFieldEnum = exports.GroupesScalarFieldEnum = exports.DestinatairesScalarFieldEnum = exports.ContactsScalarFieldEnum = exports.DocumentsScalarFieldEnum = exports.DocumentationScalarFieldEnum = exports.CA_MembresScalarFieldEnum = exports.CAScalarFieldEnum = exports.DonateursScalarFieldEnum = exports.CaisseScalarFieldEnum = exports.LignesFactureScalarFieldEnum = exports.ReglementsScalarFieldEnum = exports.FacturesScalarFieldEnum = exports.ActivitesScalarFieldEnum = exports.ParticipationsScalarFieldEnum = exports.InfoBancaireScalarFieldEnum = exports.MembresScalarFieldEnum = exports.AdressesScalarFieldEnum = exports.XTachesDeFondScalarFieldEnum = exports.XMailsScalarFieldEnum = exports.XLocalisationsScalarFieldEnum = exports.XHistoriquesScalarFieldEnum = exports.XUtilisateursScalarFieldEnum = exports.XDataScalarFieldEnum = exports.TransactionIsolationLevel = exports.ModelName = exports.AnyNull = exports.JsonNull = exports.DbNull = exports.NullTypes = exports.prismaVersion = exports.getExtensionContext = exports.Decimal = exports.Sql = exports.raw = exports.join = exports.empty = exports.sql = exports.PrismaClientValidationError = exports.PrismaClientInitializationError = exports.PrismaClientRustPanicError = exports.PrismaClientUnknownRequestError = exports.PrismaClientKnownRequestError = void 0;
exports.defineExtension = exports.NullsOrder = exports.JsonNullValueFilter = void 0;
const runtime = __importStar(require("@prisma/client/runtime/client"));
exports.PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError;
exports.PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError;
exports.PrismaClientRustPanicError = runtime.PrismaClientRustPanicError;
exports.PrismaClientInitializationError = runtime.PrismaClientInitializationError;
exports.PrismaClientValidationError = runtime.PrismaClientValidationError;
exports.sql = runtime.sqltag;
exports.empty = runtime.empty;
exports.join = runtime.join;
exports.raw = runtime.raw;
exports.Sql = runtime.Sql;
exports.Decimal = runtime.Decimal;
exports.getExtensionContext = runtime.Extensions.getExtensionContext;
exports.prismaVersion = {
    client: "7.10.1",
    engine: "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8"
};
exports.NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
exports.DbNull = runtime.DbNull;
exports.JsonNull = runtime.JsonNull;
exports.AnyNull = runtime.AnyNull;
exports.ModelName = {
    XData: 'XData',
    XUtilisateurs: 'XUtilisateurs',
    XHistoriques: 'XHistoriques',
    XLocalisations: 'XLocalisations',
    XMails: 'XMails',
    XTachesDeFond: 'XTachesDeFond',
    Adresses: 'Adresses',
    Membres: 'Membres',
    InfoBancaire: 'InfoBancaire',
    Participations: 'Participations',
    Activites: 'Activites',
    Factures: 'Factures',
    Reglements: 'Reglements',
    LignesFacture: 'LignesFacture',
    Caisse: 'Caisse',
    Donateurs: 'Donateurs',
    CA: 'CA',
    CA_Membres: 'CA_Membres',
    Documentation: 'Documentation',
    Documents: 'Documents',
    Contacts: 'Contacts',
    Destinataires: 'Destinataires',
    Groupes: 'Groupes',
    Associations: 'Associations',
    Messages: 'Messages',
    Devis: 'Devis',
    LignesDevis: 'LignesDevis',
    Interactions: 'Interactions'
};
exports.TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
exports.XDataScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    XNom: 'XNom',
    XType: 'XType',
    XDate: 'XDate',
    XHeure: 'XHeure',
    XEntier: 'XEntier',
    XValeur: 'XValeur',
    XAlpha: 'XAlpha',
    XTexte: 'XTexte',
    XTexteSup: 'XTexteSup',
    XImage: 'XImage',
    XImageSup: 'XImageSup',
    XBlob: 'XBlob',
    XBool: 'XBool',
    XBoolSup: 'XBoolSup',
    XDateSup: 'XDateSup',
    TailleBlob: 'TailleBlob',
    XObjet: 'XObjet'
};
exports.XUtilisateursScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Nom: 'Nom',
    Prenom: 'Prenom',
    Initiales: 'Initiales',
    Passoire: 'Passoire',
    Anniversaire: 'Anniversaire',
    Mec: 'Mec',
    NomJeuneFille: 'NomJeuneFille',
    Email: 'Email',
    MotsClefs: 'MotsClefs',
    ID4DUtilisateur: 'ID4DUtilisateur',
    AccesStructure: 'AccesStructure'
};
exports.XHistoriquesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    InitialesUtilisateur: 'InitialesUtilisateur',
    Histoire: 'Histoire',
    DateDebut: 'DateDebut',
    DateFin: 'DateFin',
    Plein: 'Plein'
};
exports.XLocalisationsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    UUIDUtilisateur: 'UUIDUtilisateur',
    Adresse1: 'Adresse1',
    Adresse2: 'Adresse2',
    Adresse3: 'Adresse3',
    CodePostal: 'CodePostal',
    Ville: 'Ville',
    Longitude: 'Longitude',
    Latitude: 'Latitude',
    EMail1: 'EMail1',
    EMail2: 'EMail2',
    Phone1: 'Phone1',
    Phone2: 'Phone2',
    Remarques: 'Remarques',
    TypeLocalisation: 'TypeLocalisation',
    Pays: 'Pays'
};
exports.XMailsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MailIDMessage: 'MailIDMessage',
    MailDe: 'MailDe',
    MailA: 'MailA',
    MailDateEnvoi: 'MailDateEnvoi',
    MailDateHeureEnvoi: 'MailDateHeureEnvoi',
    MailDateHeureReception: 'MailDateHeureReception',
    MailObjet: 'MailObjet',
    MailCopieA: 'MailCopieA',
    MailNomFichier: 'MailNomFichier',
    MailEdition: 'MailEdition',
    MailEnvoi: 'MailEnvoi',
    MailCorpsMessage: 'MailCorpsMessage',
    MailEntrantNonLu: 'MailEntrantNonLu',
    MailClassement: 'MailClassement'
};
exports.XTachesDeFondScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    ObjetTdF: 'ObjetTdF',
    BlobTdF: 'BlobTdF',
    OrdrePassage: 'OrdrePassage'
};
exports.AdressesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    Adresse1: 'Adresse1',
    Adresse2: 'Adresse2',
    CP: 'CP',
    Ville: 'Ville',
    Pays: 'Pays'
};
exports.MembresScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Regroupement: 'Regroupement',
    Nom: 'Nom',
    Prenom: 'Prenom',
    Civilite: 'Civilite',
    Actif: 'Actif',
    DatedeNaissance: 'DatedeNaissance',
    DateInscription: 'DateInscription',
    DateSortie: 'DateSortie',
    EstUnProspect: 'EstUnProspect',
    TypeProspect: 'TypeProspect',
    Notes: 'Notes',
    Photo: 'Photo',
    Entreprise: 'Entreprise',
    Licence: 'Licence',
    DroitImage: 'DroitImage',
    Assurance: 'Assurance',
    CM: 'CM',
    Famille: 'Famille'
};
exports.InfoBancaireScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Infos: 'Infos'
};
exports.ParticipationsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    ActiviteUUID: 'ActiviteUUID',
    Present: 'Present',
    Detail: 'Detail',
    DatePresta: 'DatePresta'
};
exports.ActivitesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Code: 'Code',
    Description: 'Description',
    Tarif: 'Tarif',
    TauxTVA: 'TauxTVA',
    Prestation: 'Prestation',
    DateDebut: 'DateDebut',
    DateFin: 'DateFin',
    Duree: 'Duree'
};
exports.FacturesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    DateEmission: 'DateEmission',
    Statut: 'Statut',
    IDinterne: 'IDinterne',
    IDFacture: 'IDFacture',
    QuittanceNumero: 'QuittanceNumero',
    dateQuittance: 'dateQuittance',
    TotalHT: 'TotalHT',
    Remarque: 'Remarque',
    Checksum: 'Checksum',
    TotalTVA: 'TotalTVA',
    RemiseCalculee: 'RemiseCalculee',
    Acompte: 'Acompte',
    Remise: 'Remise',
    Reouverture: 'Reouverture',
    Reouv_commentaire: 'Reouv_commentaire',
    Type: 'Type'
};
exports.ReglementsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    FactureUUID: 'FactureUUID',
    DateCloture: 'DateCloture',
    TypePaiement: 'TypePaiement',
    Montant: 'Montant',
    RecuEspece: 'RecuEspece',
    NumeroCheque: 'NumeroCheque',
    Banque: 'Banque',
    CotisationSociale: 'CotisationSociale',
    CodeImputation: 'CodeImputation',
    DateEmission: 'DateEmission'
};
exports.LignesFactureScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    FactureUUID: 'FactureUUID',
    CodeActivite: 'CodeActivite',
    Description: 'Description',
    Quantite: 'Quantite',
    MontantHT: 'MontantHT',
    TauxTVA: 'TauxTVA'
};
exports.CaisseScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    ReglementUUID: 'ReglementUUID',
    DateEmission: 'DateEmission',
    Description: 'Description',
    MontantHT: 'MontantHT',
    MontantTVA: 'MontantTVA',
    MontantTTC: 'MontantTTC',
    CodeImputation: 'CodeImputation',
    Recette: 'Recette',
    DateCloture: 'DateCloture',
    Verifie: 'Verifie',
    Checksum: 'Checksum',
    PieceNumero: 'PieceNumero',
    CotisationSociale: 'CotisationSociale',
    TypePaiement: 'TypePaiement',
    NumeroCheque: 'NumeroCheque'
};
exports.DonateursScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Civilite: 'Civilite',
    Nom: 'Nom',
    Prenom: 'Prenom',
    DateDuDon: 'DateDuDon',
    Montant: 'Montant',
    ImpressionCERFA: 'ImpressionCERFA',
    cerfaDon: 'cerfaDon',
    Checksum: 'Checksum',
    ID_Don: 'ID_Don'
};
exports.CAScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    DateDebut: 'DateDebut',
    DateFin: 'DateFin',
    DateAG: 'DateAG',
    Description: 'Description'
};
exports.CA_MembresScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    CA_UUID: 'CA_UUID',
    Civilite: 'Civilite',
    Nom: 'Nom',
    Prenom: 'Prenom',
    Fonction: 'Fonction',
    MembreUUID: 'MembreUUID'
};
exports.DocumentationScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Nature: 'Nature',
    Note: 'Note',
    DateAjout: 'DateAjout'
};
exports.DocumentsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    RefTable: 'RefTable',
    RefUUID: 'RefUUID',
    Nom: 'Nom',
    Doc: 'Doc',
    Extension: 'Extension'
};
exports.ContactsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Nature: 'Nature',
    Coordonnee: 'Coordonnee',
    Principal: 'Principal',
    MembreUUID: 'MembreUUID'
};
exports.DestinatairesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    MessageUUID: 'MessageUUID',
    onError: 'onError'
};
exports.GroupesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    Nom: 'Nom'
};
exports.AssociationsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    GroupeUUID: 'GroupeUUID'
};
exports.MessagesScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    Texte: 'Texte',
    ObjetMessage: 'ObjetMessage',
    DateEnvoi: 'DateEnvoi',
    HeureEnvoi: 'HeureEnvoi',
    EnvoiRealise: 'EnvoiRealise',
    NbPJ: 'NbPJ'
};
exports.DevisScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    DateEmission: 'DateEmission',
    Statut: 'Statut',
    Remarque: 'Remarque',
    TotalHT: 'TotalHT',
    TotalTVA: 'TotalTVA',
    IDDevis: 'IDDevis',
    ValidTo: 'ValidTo',
    Remise: 'Remise',
    RemiseCalculee: 'RemiseCalculee'
};
exports.LignesDevisScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    DevisUUID: 'DevisUUID',
    CodeActivite: 'CodeActivite',
    Description: 'Description',
    Quantite: 'Quantite',
    MontantHT: 'MontantHT',
    TauxTVA: 'TauxTVA'
};
exports.InteractionsScalarFieldEnum = {
    PK_UUID: 'PK_UUID',
    MembreUUID: 'MembreUUID',
    Quand: 'Quand',
    Sujet: 'Sujet',
    Commentaire: 'Commentaire',
    Nature: 'Nature'
};
exports.SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
exports.NullableJsonNullValueInput = {
    DbNull: exports.DbNull,
    JsonNull: exports.JsonNull
};
exports.QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
exports.JsonNullValueFilter = {
    DbNull: exports.DbNull,
    JsonNull: exports.JsonNull,
    AnyNull: exports.AnyNull
};
exports.NullsOrder = {
    first: 'first',
    last: 'last'
};
exports.defineExtension = runtime.Extensions.defineExtension;
//# sourceMappingURL=prismaNamespace.js.map