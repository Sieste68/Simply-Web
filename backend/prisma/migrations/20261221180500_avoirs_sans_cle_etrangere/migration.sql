-- Pas de clés étrangères en base (relationMode = "prisma") : celle de la migration précédente est retirée
ALTER TABLE "Factures" DROP CONSTRAINT "Factures_FactureOrigineUUID_fkey";
