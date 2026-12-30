# Factures

La rubrique **Factures** couvre toute la vie d'une facture : brouillon, émission, envoi, règlements, reçu,
et annulation par un avoir. Les factures émises sont au format **Factur-X** : un PDF qui contient aussi
les données de la facture, lisibles par les logiciels comptables et les plateformes de facturation électronique.

## La liste

- Filtres **Toutes**, **Brouillons**, **Non payées**, **Avoirs** ; recherche par **client ou numéro**.
- En haut, les **totaux de la liste** : HT, TVA, TTC et reste à payer. Les avoirs comptent en négatif.
- Pour chaque ligne : **Afficher** ou **Modifier**, **Régler** (ou **Rembourser** pour un avoir), **Envoyer**,
  **Supprimer** (brouillon seulement).
- **Imprimer la liste** : factures et avoirs émis, dans l'ordre des numéros, avec les totaux et l'empreinte
  de contrôle (voir [Sécurité des données](securite.md#lempreinte-imprimee)). Les numéros absents sont signalés.
- **Exporter la liste** (CSV), **Imprimer ou exporter au choix…** (impression ou export des colonnes choisies, montants totalisés),
  **Graphique** (facturé, payé et reste par saison ; facturé par activité).

![Liste des factures avec les totaux](images/factures-liste.png)

| État | Signification |
|---|---|
| **Brouillon** | En préparation, sans numéro, modifiable. |
| **Émise** | Numérotée, envoyable, rien n'est encore payé. |
| **Payée en partie** / **Payée** | Selon les règlements reçus. |
| **Annulée** | Annulée par un avoir. |
| **À rembourser**, **Remboursé en partie**, **Soldé** | États d'un avoir. |

## Saisir une facture

1. **Nouvelle facture**, puis choisissez le **Client** (nom, prénom ou entreprise). La facture est établie à la
   personne de **Facturation à** de la fiche choisie, à son adresse de facturation.
2. **Type** : **Facture**, ou **Facture d'acompte** (voir plus bas).
3. Ajoutez les lignes : tapez dans **Ajouter une activité ou une prestation** pour reprendre une fiche de la rubrique
   Activités, ou cliquez sur **Ligne libre**. Pour chaque ligne : **Description**, **Quantité**, **Prix unitaire HT**, **TVA**.
   Choisir de nouveau la même activité ajoute 1 à sa quantité.
4. Si besoin, une **Remise HT** (en % ou en €) et une **Remarque** imprimée sur la facture.
5. **Enregistrer le brouillon**. **Aperçu PDF** montre la facture marquée « BROUILLON ».

![Saisie d'un brouillon de facture](images/facture-saisie.png)

## Émettre la facture

**Émettre la facture** la rend définitive : elle reçoit le numéro suivant (`2026-00001`, la suite repart à 1 chaque année),
elle est datée du jour, son PDF Factur-X est créé et **scellé**. Elle ne peut plus être modifiée ni supprimée ;
une erreur se corrige par un [avoir](#annuler-par-un-avoir).

Avant l'émission, le logiciel contrôle ce que la loi exige et dit ce qui manque, par exemple :
l'adresse du client, le SIRET, l'adresse et l'e-mail de l'association, l'IBAN pour une facture payable par virement,
le numéro de TVA si l'association n'en est pas exonérée. Si le client n'a pas d'adresse e-mail, le bouton devient
**Émettre sans e-mail**.

## Envoyer la facture

**Envoyer** ouvre le message proposé : **Adresse e-mail** du client, **Objet** et **Message** (d'après
**Paramètres, Lettres types**), PDF joint. Les envois déjà faits sont rappelés. La messagerie de l'association
doit être réglée (**Paramètres, Messagerie**). La case **Copie cachée à l'association** envoie aussi le message à l'adresse e-mail de l'association, sans que le destinataire le voie ; elle est cochée d'office si un administrateur l'a choisi dans **Paramètres, Messagerie**.

## Règlements

Sur une facture émise, **Régler** (dans la liste) ou **Ajouter un règlement** (dans la facture) :

- **Date**, **Montant** (jamais plus que le reste à payer), nature de paiement (chèque, espèces, virement, carte,
  chèques-vacances, participation CE, prélèvement, coupon sport, chèque sport, autre), **Banque du chèque** pour un chèque,
  et l'imputation comptable si vous en utilisez ;
- chaque règlement crée le **mouvement de caisse** correspondant ;
- **Corriger** ou **Retirer** un règlement demande un **Motif** ; la correction est tracée.
  Ce n'est plus possible une fois le mouvement vérifié en caisse.

Une fois la facture entièrement payée, **Créer le reçu** produit un reçu de paiement numéroté (PDF).
Corriger ensuite un règlement annule ce reçu ; le suivant aura un nouveau numéro.

### Acompte sur un brouillon

Sur un brouillon, **Ajouter un acompte** enregistre une somme reçue avant l'émission. Elle entre en caisse
et sera déduite sur la facture émise.

### Factures d'acompte

Une **facture d'acompte** est une vraie facture, émise pour une partie du prix avant la prestation.
Plus tard, sur le brouillon de la **facture finale** du même client, la section **Factures d'acompte déduites**
propose **Choisir les factures d'acompte** : la facture finale garde toutes ses lignes, puis déduit les factures
d'acompte choisies (« Net à payer »).

## Annuler par un avoir

Une facture émise ne s'efface pas. **Annuler par un avoir** émet un **avoir** du même montant, avec un **Motif**
imprimé : la facture passe à l'état « Annulée ». L'annulation porte toujours sur toute la facture.

- Si la facture avait été payée, l'avoir indique la somme **à rembourser** ; **Rembourser** enregistre le remboursement
  (sortie de caisse).
- **Refaire la facture corrigée** crée un nouveau brouillon à partir de la facture annulée.

## Facturer un organisme public (Chorus Pro)

Pour une mairie, un département ou tout organisme public :

- dans sa fiche, de type **Prospect**, saisissez le **SIRET** (voir [Membres](membres.md#un-prospect)) ;
- dans la facture, dépliez **Organisme public (Chorus Pro)** et saisissez le **Code service** et le
  **Numéro d'engagement** (ou numéro du bon de commande) donnés par l'organisme.

Ils sont imprimés sur le PDF et placés dans les données Factur-X. Le PDF peut ensuite être déposé sur le portail
Chorus Pro, ou transmis par une plateforme agréée.

## Reçu fiscal d'une cotisation

Sur une facture payée dont une ligne est une activité **Ouvre droit à reçu fiscal**, le bouton
**Reçu fiscal de la cotisation** prépare le don correspondant (module Dons activé) :
voir [Dons et reçus fiscaux](dons.md#recu-fiscal-dune-cotisation).
