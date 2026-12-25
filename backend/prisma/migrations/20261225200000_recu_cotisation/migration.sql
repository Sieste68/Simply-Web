-- Reçu fiscal d'une cotisation (25/12/2026) : ajout seul, valeurs par défaut (sauvegardes plus anciennes restaurables)

-- AlterTable
ALTER TABLE "Activites" ADD COLUMN     "CotisationRecu" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Donateurs" ADD COLUMN     "FactureUUID" CHAR(32);

-- CreateIndex
CREATE INDEX "Donateurs_FactureUUID_idx" ON "Donateurs"("FactureUUID");
