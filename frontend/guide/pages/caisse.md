# Caisse

La rubrique **Caisse** est le journal de **toutes** les recettes et dépenses de l'association.
Les règlements de factures et les dons y entrent tout seuls ; le reste (achats, subventions, buvette…)
se saisit à la main.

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

Avant la vérification, **Modifier** et **Retirer** restent possibles, avec un motif. Toutes ces modifications sont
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
- **Exporter la liste** (CSV) et **Colonnes au choix** (impression ou export, recettes et dépenses séparées, montants totalisés).
- **Graphique** : recettes, dépenses et résultat par saison de gestion, ou par imputation.

## Clôture d'un exercice

Une fois un exercice terminé, un administrateur peut le **clôturer** : plus aucune écriture ne peut alors être datée
dans cet exercice. Voir [Sécurité des données](securite.md#cloture-des-exercices).
