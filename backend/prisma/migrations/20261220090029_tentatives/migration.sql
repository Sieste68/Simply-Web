-- CreateTable
CREATE TABLE "XTentatives" (
    "Initiales" VARCHAR(5) COLLATE fr_ci_ai NOT NULL,
    "Nombre" INTEGER NOT NULL,
    "Derniere" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "XTentatives_pkey" PRIMARY KEY ("Initiales")
);

-- CreateIndex
CREATE INDEX "XTentatives_Derniere_idx" ON "XTentatives"("Derniere");
