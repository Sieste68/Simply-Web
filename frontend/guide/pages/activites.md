# Activités et prestations

La rubrique **Activités** liste ce que l'association propose : cours, stages, sorties, cotisations, locations…
Chaque fiche sert ensuite à **inscrire des membres** et à **facturer** (une ligne de facture ou de devis
reprend le code, la description, le tarif et la TVA de l'activité).

## Activité datée ou prestation

- **Activité datée** : elle a une date de début et, souvent, une date de fin (un stage, une saison de cours).
  Un membre n'y est inscrit qu'une fois.
- **Prestation sans date** : elle peut être fournie à tout moment et plusieurs fois au même membre
  (une cotisation, une location de matériel, une séance à l'unité).

Une nouvelle fiche est une **prestation sans date** par défaut. Une activité sans aucune date devient une prestation.

## La liste

- Filtres **En cours et à venir** (activités non terminées, sans les prestations) et **Toutes**.
- Recherche par **code ou description**.
- Colonnes : code, description, dates, tarif, TVA, et **Inscrits / fournies** : nombre de membres inscrits
  à une activité datée, ou nombre de fois qu'une prestation a été fournie (« 3 fois »).
- Pour chaque ligne : **Participants** (**Bénéficiaires** pour une prestation), **Modifier**, **Dupliquer**, **Supprimer**.
- **Exporter la liste** crée un fichier CSV de la liste affichée ; **Imprimer ou exporter au choix…** imprime ou exporte
  les colonnes de votre choix (voir [Membres](membres.md#imprimer-et-exporter), même fonctionnement).

![Liste des activités et prestations](images/activites-liste.png)

## Créer une activité

Cliquez sur **Nouvelle activité** :

- **Type** : **Prestation sans date** ou **Activité datée** (dates de début et de fin) ;
- **Code** : unique, 10 caractères au plus (par exemple `STAGE-ETE`) ;
- **Description** : le texte imprimé sur les factures ;
- **Quantité** et **Tarif HT** ;
- **TVA** : le taux, ou le motif d'exonération, selon le régime de TVA de l'association
  (réglé dans **Paramètres, Facturation**) ;
- **Ouvre droit à reçu fiscal** : à cocher seulement pour une cotisation qui ne donne **aucune contrepartie réelle**
  au membre (voir [Dons et reçus fiscaux](dons.md#recu-fiscal-dune-cotisation)).

**Dupliquer** crée une copie à laquelle il suffit de donner un nouveau code.

> **Attention** — Supprimer une activité supprime aussi ses inscriptions. Le logiciel demande de confirmer
> en indiquant leur nombre.

## Inscrire des membres et noter les présences

Le bouton **Participants** d'une activité ouvre la liste de ses inscrits :

![Participants d'une activité, avec les présences](images/activite-participants.png)

- **Inscrire des membres** : cherchez-les par nom, prénom ou entreprise et cochez-les
  (case **Sans les entreprises** pour n'afficher que les personnes) ; l'état de chaque fiche est rappelé
  (prospect, inactif, sorti) ;
- la case **Présent** de chaque ligne, ou **Tous présents** / **Tous absents** ;
- **Retirer** un inscrit ;
- **Imprimer la feuille de présence** : logo, nom de l'association, participants et une case à cocher.

Pour une **prestation**, le bouton s'appelle **Bénéficiaires** : la liste donne chaque membre et la date
à laquelle la prestation lui a été fournie (un même membre peut y figurer plusieurs fois). Sans séance datée,
il n'y a pas de présence à noter : ni case **Présent**, ni feuille de présence.

Une inscription peut aussi se faire depuis la fiche du membre, onglet **Activités** : choisissez l'activité,
la **Date** (par défaut, la date de début de l'activité) et, si besoin, un **Détail** qui remplace la description.
Le nombre d'absences du membre y est indiqué.
