-- CreateTable
CREATE TABLE "XData" (
    "PK_UUID" CHAR(32) NOT NULL,
    "XNom" VARCHAR(255) NOT NULL DEFAULT '',
    "XType" VARCHAR(32) NOT NULL DEFAULT '',
    "XDate" DATE,
    "XHeure" INTEGER,
    "XEntier" INTEGER NOT NULL DEFAULT 0,
    "XValeur" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "XAlpha" VARCHAR(255) NOT NULL DEFAULT '',
    "XTexte" TEXT,
    "XTexteSup" TEXT,
    "XImage" VARCHAR(1024),
    "XImageSup" VARCHAR(1024),
    "XBlob" VARCHAR(1024),
    "XBool" BOOLEAN NOT NULL DEFAULT false,
    "XBoolSup" BOOLEAN NOT NULL DEFAULT false,
    "XDateSup" DATE,
    "TailleBlob" INTEGER NOT NULL DEFAULT 0,
    "XObjet" JSONB,

    CONSTRAINT "XData_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "XUtilisateurs" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Nom" VARCHAR(50) NOT NULL DEFAULT '',
    "Prenom" VARCHAR(25) NOT NULL DEFAULT '',
    "Initiales" VARCHAR(5) NOT NULL DEFAULT '',
    "Passoire" VARCHAR(255) NOT NULL DEFAULT '',
    "Anniversaire" VARCHAR(5) NOT NULL DEFAULT '',
    "Mec" BOOLEAN NOT NULL DEFAULT false,
    "NomJeuneFille" VARCHAR(50) NOT NULL DEFAULT '',
    "Email" VARCHAR(255) NOT NULL DEFAULT '',
    "MotsClefs" TEXT,
    "ID4DUtilisateur" INTEGER NOT NULL DEFAULT 0,
    "AccesStructure" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "XUtilisateurs_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "XHistoriques" (
    "PK_UUID" CHAR(32) NOT NULL,
    "InitialesUtilisateur" VARCHAR(5) NOT NULL DEFAULT '',
    "Histoire" TEXT,
    "DateDebut" DATE,
    "DateFin" DATE,
    "Plein" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "XHistoriques_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "XLocalisations" (
    "PK_UUID" CHAR(32) NOT NULL,
    "UUIDUtilisateur" CHAR(32),
    "Adresse1" VARCHAR(255) NOT NULL DEFAULT '',
    "Adresse2" VARCHAR(255) NOT NULL DEFAULT '',
    "Adresse3" VARCHAR(255) NOT NULL DEFAULT '',
    "CodePostal" VARCHAR(10) NOT NULL DEFAULT '',
    "Ville" VARCHAR(255) NOT NULL DEFAULT '',
    "Longitude" VARCHAR(255) NOT NULL DEFAULT '',
    "Latitude" VARCHAR(255) NOT NULL DEFAULT '',
    "EMail1" VARCHAR(255) NOT NULL DEFAULT '',
    "EMail2" VARCHAR(255) NOT NULL DEFAULT '',
    "Phone1" VARCHAR(255) NOT NULL DEFAULT '',
    "Phone2" VARCHAR(255) NOT NULL DEFAULT '',
    "Remarques" TEXT,
    "TypeLocalisation" VARCHAR(55) NOT NULL DEFAULT '',
    "Pays" VARCHAR(25) NOT NULL DEFAULT '',

    CONSTRAINT "XLocalisations_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "XMails" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MailIDMessage" VARCHAR(255) NOT NULL DEFAULT '',
    "MailDe" VARCHAR(255) NOT NULL DEFAULT '',
    "MailA" VARCHAR(255) NOT NULL DEFAULT '',
    "MailDateEnvoi" DATE,
    "MailDateHeureEnvoi" VARCHAR(255) NOT NULL DEFAULT '',
    "MailDateHeureReception" VARCHAR(255) NOT NULL DEFAULT '',
    "MailObjet" VARCHAR(255) NOT NULL DEFAULT '',
    "MailCopieA" VARCHAR(255) NOT NULL DEFAULT '',
    "MailNomFichier" VARCHAR(255) NOT NULL DEFAULT '',
    "MailEdition" BOOLEAN NOT NULL DEFAULT false,
    "MailEnvoi" BOOLEAN NOT NULL DEFAULT false,
    "MailCorpsMessage" TEXT,
    "MailEntrantNonLu" BOOLEAN NOT NULL DEFAULT false,
    "MailClassement" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "XMails_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "XTachesDeFond" (
    "PK_UUID" CHAR(32) NOT NULL,
    "ObjetTdF" JSONB,
    "BlobTdF" VARCHAR(1024),
    "OrdrePassage" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "XTachesDeFond_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Adresses" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "Adresse1" VARCHAR(255) NOT NULL DEFAULT '',
    "Adresse2" VARCHAR(255) NOT NULL DEFAULT '',
    "CP" VARCHAR(10) NOT NULL DEFAULT '',
    "Ville" VARCHAR(50) NOT NULL DEFAULT '',
    "Pays" VARCHAR(30) NOT NULL DEFAULT '',

    CONSTRAINT "Adresses_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Membres" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Regroupement" CHAR(32),
    "Nom" VARCHAR(255) NOT NULL DEFAULT '',
    "Prenom" VARCHAR(255) NOT NULL DEFAULT '',
    "Civilite" BOOLEAN NOT NULL DEFAULT false,
    "Actif" BOOLEAN NOT NULL DEFAULT false,
    "DatedeNaissance" DATE,
    "DateInscription" DATE,
    "DateSortie" DATE,
    "EstUnProspect" BOOLEAN NOT NULL DEFAULT false,
    "TypeProspect" TEXT,
    "Notes" TEXT,
    "Photo" VARCHAR(1024),
    "Entreprise" VARCHAR(255) NOT NULL DEFAULT '',
    "Licence" VARCHAR(255) NOT NULL DEFAULT '',
    "DroitImage" BOOLEAN NOT NULL DEFAULT false,
    "Assurance" BOOLEAN NOT NULL DEFAULT false,
    "CM" BOOLEAN NOT NULL DEFAULT false,
    "Famille" CHAR(32),

    CONSTRAINT "Membres_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "InfoBancaire" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Infos" BYTEA,

    CONSTRAINT "InfoBancaire_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Participations" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "ActiviteUUID" CHAR(32),
    "Present" BOOLEAN NOT NULL DEFAULT false,
    "Detail" TEXT,
    "DatePresta" DATE,

    CONSTRAINT "Participations_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Activites" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Code" VARCHAR(10) NOT NULL DEFAULT '',
    "Description" VARCHAR(255) NOT NULL DEFAULT '',
    "Tarif" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "TauxTVA" DECIMAL(7,4) NOT NULL DEFAULT 0,
    "Prestation" BOOLEAN NOT NULL DEFAULT false,
    "DateDebut" DATE,
    "DateFin" DATE,
    "Duree" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Activites_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Factures" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "DateEmission" DATE,
    "Statut" SMALLINT NOT NULL DEFAULT 0,
    "IDinterne" SMALLINT NOT NULL DEFAULT 0,
    "IDFacture" VARCHAR(255) NOT NULL DEFAULT '',
    "QuittanceNumero" SMALLINT NOT NULL DEFAULT 0,
    "dateQuittance" DATE,
    "TotalHT" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "Remarque" TEXT,
    "Checksum" VARCHAR(255) NOT NULL DEFAULT '',
    "TotalTVA" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "RemiseCalculee" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "Acompte" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "Remise" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "Reouverture" DATE,
    "Reouv_commentaire" VARCHAR(255) NOT NULL DEFAULT '',
    "Type" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Factures_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Reglements" (
    "PK_UUID" CHAR(32) NOT NULL,
    "FactureUUID" CHAR(32),
    "DateCloture" DATE,
    "TypePaiement" VARCHAR(255) NOT NULL DEFAULT '',
    "Montant" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "RecuEspece" VARCHAR(255) NOT NULL DEFAULT '',
    "NumeroCheque" VARCHAR(255) NOT NULL DEFAULT '',
    "Banque" VARCHAR(255) NOT NULL DEFAULT '',
    "CotisationSociale" BOOLEAN NOT NULL DEFAULT false,
    "CodeImputation" VARCHAR(255) NOT NULL DEFAULT '',
    "DateEmission" DATE,

    CONSTRAINT "Reglements_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "LignesFacture" (
    "PK_UUID" CHAR(32) NOT NULL,
    "FactureUUID" CHAR(32),
    "CodeActivite" VARCHAR(255) NOT NULL DEFAULT '',
    "Description" VARCHAR(255) NOT NULL DEFAULT '',
    "Quantite" INTEGER NOT NULL DEFAULT 0,
    "MontantHT" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "TauxTVA" DECIMAL(7,4) NOT NULL DEFAULT 0,

    CONSTRAINT "LignesFacture_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Caisse" (
    "PK_UUID" CHAR(32) NOT NULL,
    "ReglementUUID" CHAR(32),
    "DateEmission" DATE,
    "Description" VARCHAR(255) NOT NULL DEFAULT '',
    "MontantHT" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "MontantTVA" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "MontantTTC" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "CodeImputation" VARCHAR(255) NOT NULL DEFAULT '',
    "Recette" BOOLEAN NOT NULL DEFAULT false,
    "DateCloture" DATE,
    "Verifie" BOOLEAN NOT NULL DEFAULT false,
    "Checksum" VARCHAR(255) NOT NULL DEFAULT '',
    "PieceNumero" VARCHAR(255) NOT NULL DEFAULT '',
    "CotisationSociale" BOOLEAN NOT NULL DEFAULT false,
    "TypePaiement" VARCHAR(255) NOT NULL DEFAULT '',
    "NumeroCheque" VARCHAR(255) NOT NULL DEFAULT '',

    CONSTRAINT "Caisse_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Donateurs" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Civilite" VARCHAR(255) NOT NULL DEFAULT '',
    "Nom" VARCHAR(255) NOT NULL DEFAULT '',
    "Prenom" VARCHAR(255) NOT NULL DEFAULT '',
    "DateDuDon" DATE,
    "Montant" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "ImpressionCERFA" DATE,
    "cerfaDon" JSONB,
    "Checksum" VARCHAR(255) NOT NULL DEFAULT '',
    "ID_Don" VARCHAR(255) NOT NULL DEFAULT '',

    CONSTRAINT "Donateurs_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "CA" (
    "PK_UUID" CHAR(32) NOT NULL,
    "DateDebut" DATE,
    "DateFin" DATE,
    "DateAG" DATE,
    "Description" TEXT,

    CONSTRAINT "CA_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "CA_Membres" (
    "PK_UUID" CHAR(32) NOT NULL,
    "CA_UUID" CHAR(32),
    "Civilite" TEXT,
    "Nom" TEXT,
    "Prenom" TEXT,
    "Fonction" TEXT,
    "MembreUUID" CHAR(32),

    CONSTRAINT "CA_Membres_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Documentation" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Nature" VARCHAR(255) NOT NULL DEFAULT '',
    "Note" TEXT,
    "DateAjout" DATE,

    CONSTRAINT "Documentation_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Documents" (
    "PK_UUID" CHAR(32) NOT NULL,
    "RefTable" SMALLINT NOT NULL DEFAULT 0,
    "RefUUID" CHAR(32),
    "Nom" VARCHAR(255) NOT NULL DEFAULT '',
    "Doc" VARCHAR(1024),
    "Extension" VARCHAR(255) NOT NULL DEFAULT '',

    CONSTRAINT "Documents_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Contacts" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Nature" VARCHAR(255) NOT NULL DEFAULT '',
    "Coordonnee" VARCHAR(255) NOT NULL DEFAULT '',
    "Principal" BOOLEAN NOT NULL DEFAULT false,
    "MembreUUID" CHAR(32),

    CONSTRAINT "Contacts_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Destinataires" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "MessageUUID" CHAR(32),
    "onError" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Destinataires_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Groupes" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Nom" VARCHAR(255) NOT NULL DEFAULT '',

    CONSTRAINT "Groupes_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Associations" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "GroupeUUID" CHAR(32),

    CONSTRAINT "Associations_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Messages" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "Texte" TEXT,
    "ObjetMessage" VARCHAR(255) NOT NULL DEFAULT '',
    "DateEnvoi" DATE,
    "HeureEnvoi" INTEGER,
    "EnvoiRealise" BOOLEAN NOT NULL DEFAULT false,
    "NbPJ" SMALLINT NOT NULL DEFAULT 0,

    CONSTRAINT "Messages_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Devis" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "DateEmission" DATE,
    "Statut" SMALLINT NOT NULL DEFAULT 0,
    "Remarque" TEXT,
    "TotalHT" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "TotalTVA" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "IDDevis" VARCHAR(255) NOT NULL DEFAULT '',
    "ValidTo" DATE,
    "Remise" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "RemiseCalculee" DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT "Devis_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "LignesDevis" (
    "PK_UUID" CHAR(32) NOT NULL,
    "DevisUUID" CHAR(32),
    "CodeActivite" VARCHAR(255) NOT NULL DEFAULT '',
    "Description" VARCHAR(255) NOT NULL DEFAULT '',
    "Quantite" INTEGER NOT NULL DEFAULT 0,
    "MontantHT" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "TauxTVA" DECIMAL(7,4) NOT NULL DEFAULT 0,

    CONSTRAINT "LignesDevis_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateTable
CREATE TABLE "Interactions" (
    "PK_UUID" CHAR(32) NOT NULL,
    "MembreUUID" CHAR(32),
    "Quand" DATE,
    "Sujet" VARCHAR(255) NOT NULL DEFAULT '',
    "Commentaire" TEXT,
    "Nature" VARCHAR(255) NOT NULL DEFAULT '',

    CONSTRAINT "Interactions_pkey" PRIMARY KEY ("PK_UUID")
);

-- CreateIndex
CREATE INDEX "XData_XAlpha_idx" ON "XData"("XAlpha");

-- CreateIndex
CREATE INDEX "XData_XType_idx" ON "XData"("XType");

-- CreateIndex
CREATE INDEX "XData_XNom_idx" ON "XData"("XNom");

-- CreateIndex
CREATE INDEX "XData_XNom_XType_idx" ON "XData"("XNom", "XType");

-- CreateIndex
CREATE UNIQUE INDEX "XUtilisateurs_Initiales_key" ON "XUtilisateurs"("Initiales");

-- CreateIndex
CREATE INDEX "XUtilisateurs_MotsClefs_idx" ON "XUtilisateurs"("MotsClefs");

-- CreateIndex
CREATE INDEX "XHistoriques_InitialesUtilisateur_idx" ON "XHistoriques"("InitialesUtilisateur");

-- CreateIndex
CREATE INDEX "XLocalisations_UUIDUtilisateur_idx" ON "XLocalisations"("UUIDUtilisateur");

-- CreateIndex
CREATE INDEX "XLocalisations_TypeLocalisation_idx" ON "XLocalisations"("TypeLocalisation");

-- CreateIndex
CREATE UNIQUE INDEX "XMails_MailIDMessage_key" ON "XMails"("MailIDMessage");

-- CreateIndex
CREATE INDEX "XTachesDeFond_OrdrePassage_idx" ON "XTachesDeFond"("OrdrePassage");

-- CreateIndex
CREATE INDEX "Adresses_MembreUUID_idx" ON "Adresses"("MembreUUID");

-- CreateIndex
CREATE INDEX "Membres_Nom_idx" ON "Membres"("Nom");

-- CreateIndex
CREATE INDEX "Membres_Prenom_idx" ON "Membres"("Prenom");

-- CreateIndex
CREATE INDEX "Membres_Regroupement_idx" ON "Membres"("Regroupement");

-- CreateIndex
CREATE INDEX "Membres_Famille_idx" ON "Membres"("Famille");

-- CreateIndex
CREATE INDEX "Participations_ActiviteUUID_idx" ON "Participations"("ActiviteUUID");

-- CreateIndex
CREATE INDEX "Participations_MembreUUID_idx" ON "Participations"("MembreUUID");

-- CreateIndex
CREATE UNIQUE INDEX "Activites_Code_key" ON "Activites"("Code");

-- CreateIndex
CREATE INDEX "Factures_Statut_idx" ON "Factures"("Statut");

-- CreateIndex
CREATE INDEX "Factures_MembreUUID_idx" ON "Factures"("MembreUUID");

-- CreateIndex
CREATE INDEX "Reglements_FactureUUID_idx" ON "Reglements"("FactureUUID");

-- CreateIndex
CREATE INDEX "LignesFacture_FactureUUID_idx" ON "LignesFacture"("FactureUUID");

-- CreateIndex
CREATE INDEX "CA_Membres_CA_UUID_idx" ON "CA_Membres"("CA_UUID");

-- CreateIndex
CREATE INDEX "CA_Membres_Fonction_idx" ON "CA_Membres"("Fonction");

-- CreateIndex
CREATE INDEX "Documents_Nom_idx" ON "Documents"("Nom");

-- CreateIndex
CREATE INDEX "Documents_RefUUID_idx" ON "Documents"("RefUUID");

-- CreateIndex
CREATE INDEX "Contacts_MembreUUID_idx" ON "Contacts"("MembreUUID");

-- CreateIndex
CREATE INDEX "Destinataires_MessageUUID_idx" ON "Destinataires"("MessageUUID");

-- CreateIndex
CREATE INDEX "Destinataires_MembreUUID_idx" ON "Destinataires"("MembreUUID");

-- CreateIndex
CREATE INDEX "Associations_GroupeUUID_idx" ON "Associations"("GroupeUUID");

-- CreateIndex
CREATE INDEX "Associations_MembreUUID_idx" ON "Associations"("MembreUUID");

-- CreateIndex
CREATE INDEX "Messages_MembreUUID_idx" ON "Messages"("MembreUUID");

-- CreateIndex
CREATE INDEX "Devis_MembreUUID_idx" ON "Devis"("MembreUUID");

-- CreateIndex
CREATE INDEX "LignesDevis_DevisUUID_idx" ON "LignesDevis"("DevisUUID");

-- CreateIndex
CREATE INDEX "Interactions_MembreUUID_idx" ON "Interactions"("MembreUUID");
