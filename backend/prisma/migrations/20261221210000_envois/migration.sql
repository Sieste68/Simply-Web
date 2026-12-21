-- Facture ou devis envoyé par e-mail ; pas de clé étrangère (relationMode = "prisma")
ALTER TABLE "Messages" ADD COLUMN "RefUUID" CHAR(32);

CREATE INDEX "Messages_RefUUID_idx" ON "Messages"("RefUUID");

-- Adresse utilisée pour l'envoi ; effacée avec la fiche du membre
ALTER TABLE "Destinataires" ADD COLUMN "Adresse" VARCHAR(255) NOT NULL DEFAULT '';
