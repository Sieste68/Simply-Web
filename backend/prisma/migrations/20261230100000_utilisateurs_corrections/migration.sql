-- Droit de corriger la caisse (30/12/2026) : ajout seul, valeur par défaut (sauvegardes plus anciennes restaurables)

-- AlterTable
ALTER TABLE "XUtilisateurs" ADD COLUMN     "Corrections" BOOLEAN NOT NULL DEFAULT false;
