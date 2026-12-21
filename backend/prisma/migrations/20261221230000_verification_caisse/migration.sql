-- Ordre des sceaux des mouvements vérifiés, et mouvement annulé par un inverse
ALTER TABLE "Caisse" ADD COLUMN "RangVerification" INTEGER,
ADD COLUMN "AnnuleUUID" CHAR(32);

CREATE UNIQUE INDEX "Caisse_RangVerification_key" ON "Caisse"("RangVerification");
CREATE UNIQUE INDEX "Caisse_AnnuleUUID_key" ON "Caisse"("AnnuleUUID");

-- Règlement, ou acompte, annulé par un règlement négatif
ALTER TABLE "Reglements" ADD COLUMN "AnnuleUUID" CHAR(32);

CREATE UNIQUE INDEX "Reglements_AnnuleUUID_key" ON "Reglements"("AnnuleUUID");
