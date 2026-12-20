-- CreateTable
CREATE TABLE "XCodes" (
    "UtilisateurUUID" CHAR(32) NOT NULL,
    "Hash" VARCHAR(255) NOT NULL,
    "ExpireLe" TIMESTAMPTZ(3) NOT NULL,
    "Essais" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "XCodes_pkey" PRIMARY KEY ("UtilisateurUUID")
);
