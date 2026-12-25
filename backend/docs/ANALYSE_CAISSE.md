# Caisse — analyse de 4D (21/12/2026)

Lecture seule de `Simply Assov20`. Décisions A à E prises (fin du document) ; étapes 1 à 4 faites.

## Fonctionnement dans 4D
« Caisse » est le journal de **toutes** les recettes et dépenses (chèque, virement, CB, espèces), pas seulement les espèces.

**Mouvement** (table `Caisse`) : sens (`Recette`), date, description, HT, TVA, TTC, nature de paiement, n° de chèque, code d'imputation,
n° de pièce, soumis à cotisation, vérifié, date de vérification.
- Le champ `DateCloture` est la **date de vérification**. Il n'existe pas de clôture d'exercice, ni de solde de départ, dans 4D.
- `ReglementUUID` : règlement, facture (acompte) ou don d'origine ; vide pour un mouvement saisi à la main.

**Liste** : du plus récent au plus ancien ; recherche (description ou imputation exacte), période (du, au), code d'imputation ;
totaux HT, TVA et TTC (recettes - dépenses) ; ajouter, dupliquer, exporter, graphique. **Pas de bouton de suppression.**

**Saisie**
- Aide au calcul HT, TVA, TTC à partir de deux valeurs, avec un taux (`Caisse_helpCalcul`). Date jamais future.
- Mouvement venu d'une facture : montants, sens et description bloqués. Restent libres : imputation, pièce, cotisation, date tapée au clavier.
- Dupliquer : copie enregistrée aussitôt, sans pièce, chèque, vérification ni lien avec la facture.

**Vérification** : case « Mouvement vérifié », **sans retour**. Tout est alors figé, et le règlement de la facture aussi. Sceau SHA-256 dans
`Checksum` et dans une fiche XData ; écran de contrôle des mouvements.

**Autres** : graphique recettes, dépenses et résultat par année civile, ou par code d'imputation ; renommage et fusion des codes d'imputation
(paramètres), avec trace ; don avec CERFA imprimé : mouvement créé, sauf option `DonSansCaisse`.

## Points faibles de 4D, à ne pas reproduire
1. Le sceau **ne contient pas le sens** : une recette vérifiée changée en dépense dans la base n'est pas détectée.
2. Sceaux non chaînés : la disparition d'un mouvement vérifié n'est pas détectée.
3. Total de TVA faux dès qu'il y a une TVA négative (annulation, remboursement) : ces montants sont ignorés dans la TVA, mais comptés dans HT et TTC.
4. Aucune trace des modifications avant vérification, et aucun moyen de corriger une erreur après.
5. Imputation modifiée en caisse mais pas sur le règlement : les deux divergent.
6. HT + TVA peut différer du TTC. Description, montant et nature de paiement non obligatoires.
7. « Espèce » pour les factures, « Espèce/CB » pour les dons : deux natures pour une même chose.

## Déjà fait dans le web
- Règlements, acomptes et remboursements écrivent leurs mouvements, avec HT et TVA ; correction et retrait se font **depuis la facture**, avec motif et trace.
- Un mouvement vérifié bloque la correction du règlement. La vérification devra verrouiller la ligne `Caisse`.
- Codes d'imputation proposés (`GET /factures/imputations`), natures de paiement communes (`TYPES_PAIEMENT`).

## Règles proposées
- Liste, filtres, recherche, export et duplication de 4D (la copie s'ouvre à l'écran, rien n'est enregistré avant validation). Filtre
  « à vérifier » en plus. Recettes, dépenses et résultat affichés séparément, pour la période et les filtres choisis.
- HT + TVA = TTC toujours, au centime ; montant, date, description et nature obligatoires ; montant positif, c'est le sens qui décide.
- TVA : même régime que le reste de l'application. Une dépense garde la TVA de son justificatif, saisie librement.
- Mouvement d'une facture : seuls le n° de pièce et l'imputation se changent en caisse ; l'imputation est reportée sur le règlement. Le reste
  se corrige depuis la facture, ouverte par un bouton.
- Vérification d'un ou de plusieurs mouvements à la fois, confirmée, sans retour. Date de vérification : le jour même.
- Sceau : tous les champs utiles, **sens compris**, et sceau précédent. Exclu : l'imputation, simple classement, qui reste renommable
  avec une trace sans casser les sceaux. Contrôle ajouté à celui des factures.
- Mouvements vérifiés dans 4D : repris figés, sceaux conservés mais non vérifiables hors de 4D, comme les factures.

## Cadre légal (recherche du 21/12/2026, à confirmer par un comptable)
- Livre-journal : recettes et dépenses par date, avec libellé, montant et référence de la pièce. Pièces à conserver 10 ans.
- Logiciel de caisse : la loi de finances 2026 a rétabli l'**attestation individuelle de l'éditeur** (economie.gouv.fr). Peut concerner une association
  soumise à la TVA (exclusions : voir `ANALYSE_DEVIS_FACTURES.md`). L'attestation engage l'éditeur : à préparer avant la vente.

## Risques
- Migration : colonnes ajoutées à `Caisse` (rang de vérification, lien d'annulation). Aucune donnée modifiée. Sauvegarde de la base avant.
- La vérification bloque définitivement la correction d'un règlement : sans décision B, un chèque rejeté après vérification serait sans solution.
- Une fois des mouvements scellés, la composition du sceau ne change plus sans nouvelle version.

## Étapes
1. ~~Liste, totaux, saisie, corrections, duplication, export~~ (fait le 21/12/2026). 2. ~~Vérification, sceaux et contrôle~~ (fait), ~~justificatifs~~ (fait).
3. ~~Correction après vérification (décision B)~~ (fait).
4. ~~Renommage des imputations, graphique~~ (fait). Dons : module suivant.

## Décisions prises (21/12/2026)
Conseils acceptés : A, B et C oui ; D pas maintenant (recettes, dépenses et résultat de la période) ; E plus tard, avec un comptable.
- **A. Avant vérification** : modification libre d'un mouvement saisi à la main ; retrait possible avec un motif ; anciennes valeurs gardées en trace (4D : ni retrait ni trace).
- **B. Après vérification** : ne jamais modifier, mais « Annuler par un mouvement inverse », daté du jour, relié à l'original, avec motif.
  Pour un règlement de facture (chèque rejeté), la facture redevient à payer.
- **C. Justificatif** : joindre un fichier (PDF, photo) à un mouvement. Absent de 4D.
- **D. Solde de départ** : absent de 4D. Sans lui, on voit le résultat d'une période, pas l'argent disponible.
  **Fait le 25/12/2026** (décision de l'utilisateur : un seul solde, saisi dans Paramètres, Facturation ; voir PASSATION, Module Caisse).
- **E. Clôture d'exercice** : absente de 4D. Bloquerait toute saisie à une date d'un exercice clos.
