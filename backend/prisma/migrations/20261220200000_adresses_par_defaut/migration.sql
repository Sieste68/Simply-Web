-- AlterTable
ALTER TABLE "Adresses" ADD COLUMN     "DefautCourrier" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "DefautFacturation" BOOLEAN NOT NULL DEFAULT false;

-- Adresses déjà saisies : la première de chaque membre devient celle par défaut, comme dans 4D
UPDATE "Adresses" SET "DefautCourrier" = true, "DefautFacturation" = true
WHERE "PK_UUID" IN (
  SELECT DISTINCT ON ("MembreUUID") "PK_UUID" FROM "Adresses"
  WHERE "MembreUUID" IS NOT NULL
  ORDER BY "MembreUUID", "Ville", "PK_UUID"
);
