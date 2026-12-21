-- Reçu fiscal en vigueur d'un don ; pas de clé étrangère (relationMode = "prisma")
ALTER TABLE "Donateurs" ADD COLUMN "RecuUUID" CHAR(32);

CREATE INDEX "Donateurs_RecuUUID_idx" ON "Donateurs"("RecuUUID");

-- Reçus fiscaux émis, annulés compris
CREATE TABLE "RecusFiscaux" (
    "PK_UUID" CHAR(32) NOT NULL,
    "Numero" VARCHAR(20) NOT NULL,
    "Rang" INTEGER NOT NULL,
    "Entreprise" BOOLEAN NOT NULL DEFAULT false,
    "DateEmission" DATE NOT NULL,
    "Montant" DECIMAL(12,2) NOT NULL,
    "Contenu" JSONB NOT NULL,
    "Checksum" VARCHAR(255) NOT NULL,
    "DateAnnulation" DATE,
    "Annulation" JSONB,

    CONSTRAINT "RecusFiscaux_pkey" PRIMARY KEY ("PK_UUID")
);

CREATE UNIQUE INDEX "RecusFiscaux_Numero_key" ON "RecusFiscaux"("Numero");
CREATE UNIQUE INDEX "RecusFiscaux_Rang_key" ON "RecusFiscaux"("Rang");
