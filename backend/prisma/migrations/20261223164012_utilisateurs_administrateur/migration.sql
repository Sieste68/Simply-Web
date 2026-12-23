-- AlterTable
ALTER TABLE "XUtilisateurs" ADD COLUMN     "Administrateur" BOOLEAN NOT NULL DEFAULT false;

-- Décision du 23/12/2026 : tous les utilisateurs existants deviennent administrateurs
-- (personne n'est bloqué ; le rôle se retire ensuite dans l'écran des utilisateurs).
UPDATE "XUtilisateurs" SET "Administrateur" = true;
