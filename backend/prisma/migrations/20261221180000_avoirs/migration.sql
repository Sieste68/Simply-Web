-- Facture annulée par un avoir : une seule fois, d'où l'unicité
ALTER TABLE "Factures" ADD COLUMN "FactureOrigineUUID" CHAR(32);

CREATE UNIQUE INDEX "Factures_FactureOrigineUUID_key" ON "Factures"("FactureOrigineUUID");

ALTER TABLE "Factures" ADD CONSTRAINT "Factures_FactureOrigineUUID_fkey" FOREIGN KEY ("FactureOrigineUUID") REFERENCES "Factures"("PK_UUID") ON DELETE RESTRICT ON UPDATE RESTRICT;
