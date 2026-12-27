-- N° de TVA intracommunautaire d'un prospect (27/12/2026) : ajout seul, valeur par défaut (sauvegardes plus anciennes restaurables)

-- AlterTable
ALTER TABLE "Membres" ADD COLUMN     "NumTVA" VARCHAR(15) NOT NULL DEFAULT '';
