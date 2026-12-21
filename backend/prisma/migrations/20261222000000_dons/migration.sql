-- Donateur entreprise, et membre donateur ; pas de clé étrangère (relationMode = "prisma")
ALTER TABLE "Donateurs" ADD COLUMN "Entreprise" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "MembreUUID" CHAR(32);

CREATE INDEX "Donateurs_MembreUUID_idx" ON "Donateurs"("MembreUUID");
