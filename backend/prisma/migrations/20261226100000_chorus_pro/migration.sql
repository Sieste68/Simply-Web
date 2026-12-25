-- Factures aux organismes publics (Chorus Pro, 25/12/2026) : ajout seul, valeurs par défaut (sauvegardes plus anciennes restaurables)

-- AlterTable
ALTER TABLE "Membres" ADD COLUMN     "SIRET" VARCHAR(14) NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Factures" ADD COLUMN     "CodeService" VARCHAR(100) NOT NULL DEFAULT '',
ADD COLUMN     "NumeroEngagement" VARCHAR(50) NOT NULL DEFAULT '';
