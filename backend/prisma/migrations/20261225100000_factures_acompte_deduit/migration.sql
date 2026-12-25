-- Facture d'acompte (386) déduite dans une facture finale (décision du 25/12/2026).
-- Ajout seul (colonne qui accepte NULL) : une sauvegarde faite avant reste restaurable (MIGRATIONS_AJOUT_SEUL).
ALTER TABLE "Factures" ADD COLUMN "DeduiteDansUUID" CHAR(32);

CREATE INDEX "Factures_DeduiteDansUUID_idx" ON "Factures"("DeduiteDansUUID");
