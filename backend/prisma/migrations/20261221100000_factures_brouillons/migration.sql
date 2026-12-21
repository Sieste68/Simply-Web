-- SIREN des clients entreprises (absent de 4D)
ALTER TABLE "Membres" ADD COLUMN     "SIREN" VARCHAR(9) NOT NULL DEFAULT '';

-- Rang de la ligne dans la facture (4D n'a pas d'ordre enregistré)
ALTER TABLE "LignesFacture" ADD COLUMN     "Ordre" INTEGER NOT NULL DEFAULT 0;
