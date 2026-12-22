-- Suivi de la déclaration d'un mandat en préfecture (ou au tribunal en Alsace-Moselle), propre au web
ALTER TABLE "CA" ADD COLUMN "DateDeclaration" DATE;
ALTER TABLE "CA" ADD COLUMN "DateRecepisse" DATE;
