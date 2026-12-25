# Clôture des exercices — analyse et décisions (25/12/2026)

Absente de 4D (`DateCloture` y est la date de **vérification** d'un mouvement de caisse, pas une clôture d'exercice).
Demandée le 25/12/2026 : « verrou et dossier de clôture ».

## Décisions de l'utilisateur (25/12/2026)
| Question | Décision |
|---|---|
| Exercice | **Saison de gestion** (`DebutSaison`, Paramètres, Options) |
| Conditions pour clôturer | **Aucune** (mouvements non vérifiés, factures impayées : signalés, pas bloquants) |
| Réouverture | **Administrateur, motif, trace** ; dernier exercice clos seulement |
| Ce que fait la clôture | **Verrou** des pièces datées dans l'exercice **et dossier de clôture** scellé |
| Facture de fin d'exercice à corriger | Avoir daté du jour (exercice ouvert), puis nouvelle facture ; sinon réouverture |

## Exercices (`cloture.regles.ts`)
- Premier exercice : saison qui contient la plus ancienne pièce datée (mouvement de caisse, facture émise, don).
- Suivant : du lendemain du dernier exercice clos (non rouvert) à la fin de la saison qui contient ce jour.
  Un changement de `DebutSaison` donne une fois un exercice plus court (ex. 01/01 → 31/08).
- Clôture dans l'ordre, une saison à la fois, seulement une fois l'exercice terminé (`Au` < aujourd'hui).
- Libellé : « 2026 » (année civile) ou « 2025-2026 ».

## Verrou (`verrou.ts`)
- Verrou dans l'application (pas de déclencheur en base : il bloquerait la restauration des sauvegardes).
- `finExerciceClos` : plus grande fin des fiches non rouvertes, sous le verrou consultatif **partagé** `hashtext('Cloture')` ;
  la clôture et la réouverture prennent le verrou **exclusif** : aucune écriture datée ne passe pendant le calcul du dossier.
- `exigerExerciceOuvert` (409, message qui dit comment corriger) ; ancienne **et** nouvelle date vérifiées :
  - caisse : création, modification, classement, retrait ; mouvement inverse (daté du jour, donc permis s'il tombe dans l'exercice ouvert) ;
  - règlements et acomptes : ajout, correction, retrait ;
  - dons : création, modification de l'argent (montant, date, nature, paiement, imputation), retrait.
- Mouvement d'une facture daté dans un exercice clos : HT, TVA et texte **figés** comme un mouvement vérifié (`actualiserCaisse`).
- Restent permis : reçus fiscaux d'un don de l'exercice clos, correction du nom et de l'adresse d'un don, renommage des imputations
  (hors du sceau), vérification de la caisse, émission et avoir (toujours datés du jour), mouvement inverse et annulation d'un don (datés du jour).
- Dates nulles (pièces de 4D sans date) : ignorées.

## Dossier de clôture (`cloture.service.ts`, `cloture-pdf.ts`)
- Calculé dans la transaction de la clôture, **aucun nom de personne** :
  - caisse : recettes et dépenses TTC par imputation, résultat, nombre de mouvements et de non vérifiés ;
  - factures et avoirs émis dans l'exercice (nombre, TTC) ; factures émises jusqu'à la fin de l'exercice et non soldées le jour de la clôture (numéro, date, TTC, reste) ;
  - dons de l'exercice hors dons annulés (mouvement de caisse compensé) : nombre, total, particuliers, entreprises, sans reçu.
- PDF (A4, pdfkit) enregistré dans `Documents` (`RefTable` **101**, propre au web, `RefUUID` = fiche) ; fiche XData `XNom` « Clôture exercice », `XType` « Comptabilité »
  (`XAlpha` = libellé, `XDate` = fin, `XObjet` : `Du`, `Au`, `Libelle`, `Par`, `Le`, `Sceau`, `Contenu`, `Rouverte`).
- Sceau : `empreinte` (v1 ou v2 avec la clé des sceaux) de `{Contenu, Pdf: SHA-256 du PDF}` en JSON aux clés triées. Recalculé à chaque lecture de la liste (`Intacte`).
- Réouverture : `Rouverte` = `{Par, Le, Motif}`, document renommé « Clôture AAAA (rouverte) » ; rien n'est effacé. Nouvelle clôture = nouvelle fiche et nouveau dossier.
- **Aucune migration** : les sauvegardes 0.5.x restent restaurables.

## Routes
`GET /clotures` (tous : `FinClos`, `Prochain` avec `Possible`/`Raison`, `Clotures`), `GET /clotures/apercu` (contenu, rien d'enregistré),
`POST /clotures` (administrateur, `Au` affiché : refus s'il a changé), `POST /clotures/:id/reouverture` (administrateur, `Motif`), `GET /clotures/:id/pdf`.
Licence en lecture seule : clôture et réouverture refusées (écritures).

## Écran
Paramètres, **Clôture** (`frontend/src/parametres/Cloture.tsx`) : explication, exercices clos jusqu'au …, prochain exercice, bouton (administrateur) qui ouvre l'aperçu
(totaux, mouvements non vérifiés signalés) puis clôture ; liste (période, par, état, « Dossier modifié ou absent »), PDF, « Rouvrir » sur le dernier (motif obligatoire).

## Tests
`cloture.regles.spec.ts` ; `test/cloture.e2e-spec.ts` (droits, rien à clôturer, contenu sans nom, refus dans l'exercice clos, règlement d'une facture ancienne dans l'exercice
ouvert, sceau cassé détecté, acompte figé, réouverture et nouvelle clôture) ; parcours navigateur (onglet, aperçu, clôture, refus, PDF, réouverture).

## Limites
- Les mouvements non vérifiés de l'exercice clos ne reçoivent pas de sceau de caisse : le verrou est applicatif, le dossier scellé garde leurs totaux.
- Qui a la base **et** `CLE_CHIFFREMENT` peut modifier une pièce et resceller (comme pour les autres sceaux).
- Le dossier n'est pas un document comptable certifié : à faire valider par un comptable (présentation, contenu).
