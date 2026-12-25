-- Devis aux organismes publics (Chorus Pro, 25/12/2026) : ajout seul, valeurs par défaut (sauvegardes plus anciennes restaurables)

-- AlterTable
ALTER TABLE "Devis" ADD COLUMN     "CodeService" VARCHAR(100) NOT NULL DEFAULT '',
ADD COLUMN     "NumeroEngagement" VARCHAR(50) NOT NULL DEFAULT '';
