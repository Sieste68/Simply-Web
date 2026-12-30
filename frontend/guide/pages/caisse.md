# Caisse

La rubrique **Caisse** est le journal de **toutes** les recettes et dépenses de l'association.
Les règlements de factures et les dons y entrent tout seuls ; le reste (achats, subventions, buvette…)
se saisit à la main.

## Une aide au suivi, pas une caisse certifiée

La caisse de Simply Asso Web aide à suivre les recettes et les dépenses. Elle **n'est ni certifiée ni attestée**
au sens de l'article 286 du code général des impôts (logiciels de caisse sécurisés).

Cette obligation légale ne vise que certaines associations : celles **soumises à la TVA** (en tout ou en partie),
qui encaissent des **particuliers** et enregistrent ces encaissements dans un logiciel. Elle ne vise pas :

- une association en **franchise de TVA** (article 293 B) ou dont **toutes** les opérations sont **exonérées** ;
- une association dont **tous** les paiements passent par une banque (virement, prélèvement, carte, chèque),
  sans espèces ;
- une association dont les clients sont uniquement des professionnels.

Une association concernée doit enregistrer ces encaissements dans un système de caisse certifié ou attesté
(une buvette en espèces, par exemple). Elle peut continuer à utiliser Simply Asso Web pour ses factures, ses
dons et le suivi de ses comptes. En cas de doute, demandez à votre comptable.

> **Attention** — Il appartient à l'association de vérifier si l'obligation la concerne : elle en reste seule
> responsable (voir les conditions d'utilisation, dans **Paramètres, Version**). Un avertissement s'affiche
> en haut de la caisse quand le régime de TVA choisi dans **Paramètres, Facturation** est « soumise à la TVA »
> ou « mixte ».

## La liste

- Filtres **Tous**, **Recettes**, **Dépenses**, **À vérifier** ; période (du… au…), imputation, et recherche
  dans la **description, la pièce ou le chèque**.
- En haut, les **totaux TTC de la liste** (recettes, dépenses, résultat) et, à droite, le **solde** du jour
  si un solde de départ est réglé (voir plus bas).
- Pour chaque ligne, selon le cas : **Modifier**, **Classer**, **Facture** (ou **Don**) pour ouvrir la pièce d'origine,
  **Dupliquer**, **Inverser**, **Retirer**, et les justificatifs.

![Journal de caisse](images/caisse-liste.png)

## Saisir une recette ou une dépense

Cliquez sur **Nouveau mouvement** :

![Saisie d'un mouvement de caisse](images/caisse-mouvement.png)

- **Sens** : **Recette** ou **Dépense** ;
- **Date**, **Description**, **Montant TTC** ;
- **Taux de TVA** et **Dont TVA** (si l'association récupère ou facture de la TVA) ; le HT est calculé ;
- nature de paiement, **Numéro de pièce** (référence du justificatif) et **Code d'imputation** (libre, par exemple
  `ACHATS`, `SUBVENTIONS`) ;
- **Justificatif** : glissez la facture du fournisseur ou le ticket (PDF, JPEG, PNG ou WebP, 20 Mo au plus).

Un mouvement qui vient d'une facture ou d'un don se corrige depuis la facture ou le don ; en caisse, seuls
son numéro de pièce et son imputation se modifient (**Classer**).

## Vérifier les mouvements

La **vérification** confirme qu'un mouvement correspond bien à l'argent reçu ou dépensé (relevé bancaire, caisse
comptée). Cochez les mouvements dans la liste, puis cliquez sur **Vérifier**.

> **Attention** — La vérification est **sans retour possible** : les mouvements vérifiés, et les règlements de facture
> liés, ne peuvent plus être modifiés ni retirés. Chacun reçoit un **sceau**, qui permet de détecter plus tard toute
> modification faite hors du logiciel.

Une erreur sur un mouvement vérifié se corrige par **Inverser** : un **mouvement inverse** (mêmes montants en négatif,
daté du jour, avec un **Motif**) l'annule. Pour un règlement de facture, la somme redevient due sur la facture.

Avant la vérification, **Modifier** et **Retirer** restent possibles, avec un motif. Ces corrections, et **Inverser**,
peuvent être réservées à certains utilisateurs (voir [Corrections de la caisse](securite.md#corrections-de-la-caisse)). Toutes ces modifications sont
gardées dans les **Corrections** (date, avant, après, auteur), qui s'impriment et s'exportent.

## Justificatifs

Chaque mouvement peut recevoir des justificatifs, à la création ou plus tard. Sur un mouvement vérifié, on peut
encore en ajouter, mais plus en supprimer. Un justificatif supprimé avant la vérification laisse son nom dans les corrections.

## Imputations

Le bouton **Imputations** liste les codes utilisés et permet de les **Renommer** (par exemple corriger une faute de frappe,
ou réunir `ACHAT` et `ACHATS`). Le renommage s'applique à tous les mouvements, vérifiés compris, et reste tracé
(**Renommages déjà faits**).

## Solde de départ

<!-- administrateur -->
Pour que la caisse affiche un solde, saisissez une seule fois le **solde de départ** et sa date dans
**Paramètres, Facturation** (section « Solde de départ de la caisse »), par exemple le total de vos comptes
et de vos espèces au premier jour d'utilisation.
<!-- /administrateur -->
<!-- utilisateur -->
Pour que la caisse affiche un solde, un administrateur saisit une seule fois le **solde de départ** et sa date,
par exemple le total des comptes et des espèces au premier jour d'utilisation.
<!-- /utilisateur -->
 Le solde affiché = solde de départ + recettes − dépenses depuis cette date.

## Imprimer et exporter

- **Imprimer le journal** : la liste affichée, du plus ancien au plus récent, avec les totaux et l'empreinte de contrôle
  (voir [Sécurité des données](securite.md#lempreinte-imprimee)).
- **Exporter la liste** (CSV) et **Imprimer ou exporter au choix…** (impression ou export, recettes et dépenses séparées, montants totalisés).
- **Graphique** : recettes, dépenses et résultat par saison de gestion, ou par imputation.

## Clôture d'un exercice

Une fois un exercice terminé, un administrateur peut le **clôturer** : plus aucune écriture ne peut alors être datée
dans cet exercice. Voir [Sécurité des données](securite.md#cloture-des-exercices).
