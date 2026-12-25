# Devis et factures — analyse de 4D (21/12/2026)

Lecture seule de `Simply Assov20`. Décisions A à E prises ; étapes 1 (essai technique), 2 (brouillons), 3 (émission), 4 (règlements) et 5 (avoirs) faites.

## Fonctionnement dans 4D

**Facture** (`Factures`, `LignesFacture`, `Reglements`)
- Créée depuis la fiche membre, au nom du « Facturation à » (`Regroupement`), ou par un devis accepté, ou en remplacement d'une facture annulée.
- `Statut` : 0 création, 1 édition, 2 imprimée (émise), 3 paiement partiel, 4 payée, 5 annulée.
- Brouillon : `IDFacture` = « Brouillon - nom ». Numéro définitif `AAAA-NNNNN` à la première impression définitive : plus grand
  numéro de l'année d'émission + 1, sous verrou, sans compteur (`Facture_numeroAttribuer`).
- Figés dès le statut 2 : date, lignes, remarque, type, remise, acompte. Règlements possibles aux statuts 2 et 3 seulement.
- Lignes : `CodeActivite`, `Description`, `Quantite` (entier), `MontantHT` (prix **unitaire**), `TauxTVA`. Choix dans les activités, puis texte libre.
- Totaux (`Facture_calculTVA`) : base HT groupée par taux, remise globale HT répartie au prorata (écart d'arrondi sur le dernier
  groupe), TVA arrondie par groupe. TTC = HT - remise + TVA. Reste = TTC - acompte - règlements. **À reprendre à l'identique.**
- Type (BT-3) : 380 facture, 381 avoir, 384 rectificative, 386 acompte. 381 et 384 proposés mais bloqués à l'émission
  (`Facture_controleCoherence` : référence à la facture d'origine non gérée).
- Contrôles avant émission : `Facture_controleCoherence` (association, TVA, membre, lignes, remise, acompte, règles EN 16931).
  E-mail du client obligatoire pour l'envoi par e-mail ; sinon absence acceptée après confirmation.
- Échéance : date d'émission + 30 jours. Moyen de paiement (BT-81) et pénalités : paramètres.
- PDF Factur-X (profil EN16931, PDF/A-3b) par le composant (`factx_IMPRESSION`, `QS_facturX`, Python + pikepdf), gardé dans `Documents`.
- Règlement : crée ou met à jour un mouvement de `Caisse` (`ReglementUUID` = règlement). Mouvement vérifié : règlement figé.
- Acompte : saisi sur le brouillon ; mouvement de `Caisse` avec `ReglementUUID` = **facture** ; annulé par une ligne négative.
- « Droit à l'erreur » : une facture payée peut être rouverte **une fois** (4 → 3, `Reouverture`, `Reouv_commentaire`).
- Reçu (`Facture_quittance`) : facture entièrement payée, `QuittanceNumero`, montant en toutes lettres.
- Scellement (`Checksum`, SHA-256) quand la facture est soldée.
- Liste : dates d'émission, recherche (n° ou client), en cours (≤ 2), non payées (2 et 3), totaux HT/TVA/TTC, export CSV.

**Devis** (`Devis`, `LignesDevis`)
- `Statut` : 0/1 édition, 2 imprimé, 3 accepté, 4 refusé. Figé dès 2 ; accepté ou refusé seulement depuis 2.
- Mêmes lignes et mêmes totaux que la facture, sans acompte. `ValidTo` : fin de validité. Pied de page : `ConditionsSpecifiques`.
- Accepté → brouillon de facture créé au nom du « Facturation à », remarque « Conforme au devis … ». Duplication possible.

## Points faibles de 4D, à ne pas reproduire
1. Facture émise passée à « Annulée » sans avoir ni référence sur la remplaçante (BOI-TVA-DECLA-30-20-20-20 : une facture
   rectificative porte la référence exacte de la facture initiale et la mention de son annulation).
2. Date d'émission dans le passé acceptée : la numérotation peut ne plus être chronologique.
3. Numéro enregistré avant la production du PDF : si le PDF échoue, la facture est émise sans document.
4. Scellement faible : seulement une fois soldée, et sans le client, le numéro ni le contenu des lignes (seul leur nombre compte).
   Sceaux 4D non recalculables hors de 4D (sérialisation propre à 4D) : à garder tels quels à la reprise.
5. Remise en % arrondie à l'**euro** entier (`Round(…; 0)`).
6. Acompte égal au total : la facture ne passe jamais à « Payée » (il faut au moins un règlement).
7. Numéro de reçu calculé par comptage : doublons possibles. Numéro de devis tapé à la main (`AAAAMM-xxx`), sans contrôle d'unicité.
8. Règlement supérieur au reste dû accepté. Mouvement de caisse d'un règlement : TTC seul, sans HT ni TVA.
9. Taux de TVA d'une nouvelle ligne : 20 en dur. Validité d'un devis : 3 mois, ou 2 si la date change.
10. Pays du client « FR » en dur, date de livraison (BT-72) = jour de production, SIREN du client toujours vide (aucun champ dans `Membres`).

## Cadre légal (recherche du 21/12/2026, à confirmer par un comptable)
- Facture électronique, associations assujetties : réception depuis le 01/09/2026 ; émission au plus tard le 01/09/2027 pour les
  petites et moyennes structures, clients assujettis en France. Un amendement au PLF 2027 suspendrait ces obligations pour les
  petites structures : **non vérifié**. L'envoi passe par une plateforme agréée : hors périmètre pour l'instant.
- Logiciel de caisse (BOI-TVA-DECLA-30-10-30) : exclus les assujettis en franchise (293 B) et ceux dont **toutes** les opérations
  sont exonérées. Une association soumise à la TVA peut être concernée : justificatif de conformité à prévoir par l'éditeur.

## Étapes proposées
1. ~~**Essai technique**~~ (réussi, voir plus bas) : PDF Factur-X d'un exemple produit par le serveur Node, validé (veraPDF et règles EN 16931). Aucun écran.
2. ~~**Brouillons**~~ (fait) : liste, fiche, lignes, remise, totaux, suppression d'un brouillon ; onglet Factures du membre.
3. ~~**Émission**~~ (fait, 7 factures émises par l'application conformes aux mêmes outils) : contrôles, numéro + PDF + scellement en une seule opération, facture ensuite non modifiable.
4. ~~**Règlements**~~ (fait) : paiements, acompte, mouvement de caisse, reçu, filtre « factures non payées ».
5. ~~**Avoirs**~~ (fait) : annulation d'une facture émise, avec référence.
6. ~~**Devis** : saisie, PDF, accepté/refusé, conversion en facture.~~ Fait le 21/12/2026.
7. ~~**Envoi par e-mail**, export CSV, contrôle des sceaux.~~ Fait le 21/12/2026.

Écran de caisse : module suivant ; l'étape 4 écrit déjà les mouvements.

## Règles déjà décidées à respecter
- Adresse du client : `DefautFacturation`. Association exonérée : taux forcé à 0. Membre supprimé : aucune nouvelle facture, PDF existant seulement.
- Le PDF porte seul le nom et l'adresse du client après anonymisation : **aucune facture émise sans PDF enregistré**.

## Décisions prises (21/12/2026)
- A. Facture émise annulée par un **avoir**. B. Facture payée jamais rouverte : seul le règlement est corrigé, avec une trace.
- C. Remise en % arrondie au **centime**. D. Numéro de devis automatique, forme `D2026-00001`.
- E. **SIREN** à ajouter à la fiche membre (colonne web, **à conserver si le schéma est régénéré**).

## Décisions du 25/12/2026 : facture finale après factures d'acompte (S4)
- Déduction par le « déjà payé » (BT-113, norme EN 16931), pas par des lignes négatives ; factures d'acompte citées (BG-3) ; cadre `S4`.
- Déductibles : factures d'acompte émises du même client, non annulées, pas déjà déduites ailleurs ; une non payée reste due sur elle-même.
- Lien gardé dans une colonne (`Factures.DeduiteDansUUID`) ; la restauration accepte désormais une sauvegarde plus ancienne si les migrations en plus ne font qu'ajouter.
- Annulation : la finale d'abord ; une facture d'acompte déduite ne s'annule pas tant que la finale vaut ; « Refaire » reprend les factures d'acompte.
- Réalisation : voir PASSATION, Module Factures.

## Essai technique (21/12/2026, réussi)
- Code et exemples : `_backup/essai-facturx_2026-12-21/` (hors Git). À reprendre à l'étape 3 : `calcul.ts`, `xml.ts`, `pdf.ts`.
- Choix : **`pdfkit` 0.21** seul (MIT ; PDF/A-3b et fichier joint intégrés), police Open Sans (licence OFL), XML écrit par notre code.
  Ni Python, ni navigateur, ni bibliothèque Factur-X.
- 5 factures fictives (TVA 20 et 5,5 avec remise et acompte ; 293 B ; 261 ; 70 lignes et 4 taux sur 3 pages ; avoir) :
  PDF/A-3b (veraPDF 1.30.4), schéma Factur-X 1.09 et règles EN 16931 conformes ; XML joint identique ; moins de 0,2 s.
- Règles françaises (BR-FR, flux 2) conformes, sauf **client sans e-mail** (BR-FR-12) : ne bloque ni le PDF ni la norme européenne.
- Contrôles vérifiés avec des fichiers faux (total, mention, PDF ordinaire) : rejetés. Règles prises dans le paquet Python `factur-x` 7.10,
  moteur `xslt3`, `xmllint`. Validateur Mustang non utilisé ; validateur en ligne FNFE-MPE non essayé.
- Exonération 261 : code `VATEX-FR-CGI261-7` (présent dans la liste officielle), plus précis que `VATEX-EU-132` de 4D (« à confirmer »).
- Calculs en **centimes entiers** (`BigInt`), jamais en nombres à virgule : 200 000 factures au hasard, totaux exacts.
- Caractères absents de la police (émoji, chinois) : PDF non conforme. **À refuser avant l'émission**, avec un message clair.
