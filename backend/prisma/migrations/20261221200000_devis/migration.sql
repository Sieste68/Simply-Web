-- Rang de la ligne dans le devis (4D n'a pas d'ordre enregistré)
ALTER TABLE "LignesDevis" ADD COLUMN "Ordre" INTEGER NOT NULL DEFAULT 0;

-- Devis accepté d'où vient la facture ; pas de clé étrangère (relationMode = "prisma")
ALTER TABLE "Factures" ADD COLUMN "DevisUUID" CHAR(32);

CREATE INDEX "Factures_DevisUUID_idx" ON "Factures"("DevisUUID");
