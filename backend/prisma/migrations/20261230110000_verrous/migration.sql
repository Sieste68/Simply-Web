-- Verrou des fiches en cours de modification (30/12/2026) : ajout seul d'une table technique, jamais sauvegardée

-- CreateTable
CREATE TABLE "XVerrous" (
    "Cle" VARCHAR(100) NOT NULL,
    "Onglet" VARCHAR(64) NOT NULL,
    "UtilisateurUUID" CHAR(32) NOT NULL,
    "Initiales" VARCHAR(5) NOT NULL,
    "Nom" VARCHAR(80) NOT NULL DEFAULT '',
    "Depuis" TIMESTAMPTZ(3) NOT NULL,
    "Signal" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "XVerrous_pkey" PRIMARY KEY ("Cle")
);
