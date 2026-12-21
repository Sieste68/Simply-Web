-- Motif d'exonération de TVA : « 261-7 », « 261-4 », « 293B », ou vide si un taux s'applique (absent de 4D)
ALTER TABLE "Activites" ADD COLUMN     "MotifTVA" VARCHAR(10) NOT NULL DEFAULT '';
ALTER TABLE "LignesFacture" ADD COLUMN     "MotifTVA" VARCHAR(10) NOT NULL DEFAULT '';
ALTER TABLE "LignesDevis" ADD COLUMN     "MotifTVA" VARCHAR(10) NOT NULL DEFAULT '';
