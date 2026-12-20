-- CreateTable
CREATE TABLE "XSessions" (
    "Id" VARCHAR(255) NOT NULL,
    "UtilisateurUUID" VARCHAR(255) NOT NULL,
    "CreeeLe" TIMESTAMPTZ(3) NOT NULL,
    "ExpireLe" TIMESTAMPTZ(3) NOT NULL,
    "DerniereActivite" TIMESTAMPTZ(3) NOT NULL,
    "Mfa" VARCHAR(16),
    "Metadonnees" JSONB,

    CONSTRAINT "XSessions_pkey" PRIMARY KEY ("Id")
);

-- CreateIndex
CREATE INDEX "XSessions_UtilisateurUUID_idx" ON "XSessions"("UtilisateurUUID");

-- CreateIndex
CREATE INDEX "XSessions_ExpireLe_idx" ON "XSessions"("ExpireLe");
