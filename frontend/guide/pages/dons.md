# Dons et reçus fiscaux

La rubrique **Dons** apparaît si le module est activé dans **Paramètres, Options**. Elle enregistre les dons
et délivre les **reçus fiscaux** (modèles officiels 11580 pour les particuliers et 16216 pour les entreprises),
qui permettent aux donateurs de bénéficier d'une réduction d'impôt.

> **Attention** — Seuls certains organismes peuvent délivrer des reçus fiscaux. Délivrer un reçu à tort expose
> l'association à l'amende de l'article 1740 A du code général des impôts. En cas de doute, renseignez-vous auprès des services des impôts (rescrit fiscal).

## Avant le premier reçu : les réglages

<!-- administrateur -->
> **Réservé aux administrateurs** — Ces réglages. Une fois faits, tout utilisateur enregistre les dons et délivre les reçus.

Dans **Paramètres, Reçus fiscaux** : type d'organisme, objet de l'association, articles du code
général des impôts concernés, signataire, image de la signature… Le numéro RNA (ou le SIRET) se saisit dans
**Paramètres, Association**. Tant qu'un réglage manque, le logiciel l'indique et ne délivre aucun reçu.
<!-- /administrateur -->
<!-- utilisateur -->
Les réglages des reçus fiscaux (type d'organisme, objet, signataire…) sont faits par un administrateur. Tant qu'un
réglage manque, le logiciel l'indique et ne délivre aucun reçu : prévenez un administrateur.
<!-- /utilisateur -->

## Enregistrer un don

Cliquez sur **Nouveau don** :

![Liste des dons](images/dons-liste.png)

- **Donateur** : **Particulier** ou **Entreprise**. **Membre donateur** (facultatif) reprend les coordonnées d'un membre,
  modifiables ensuite ; sinon, saisissez le nom, l'adresse et l'**Adresse e-mail** (pour envoyer le reçu).
  Une entreprise demande sa **Dénomination**, son **SIREN** et sa **Forme juridique** ;
- **Date du don**, montant ;
- **Nature du don** : numéraire, titres, abandon de revenus, frais de bénévole, en nature, autre (avec une description) ;
- **Forme du don** et **Mode de paiement** (avec le **Numéro du chèque**) ;
- **Code d'imputation** : proposé d'après le dernier don.

Un don en argent crée aussitôt son **mouvement de caisse** (sauf si l'option « don sans mouvement de caisse » est cochée
dans **Paramètres, Options**).

> **Conseil** — Pour des frais de bénévole abandonnés à l'association, gardez les justificatifs des frais
> et la renonciation écrite du bénévole.

## Délivrer un reçu

1. Le mouvement de caisse du don doit d'abord être **vérifié** (rubrique **Caisse**) : le reçu atteste que l'argent est encaissé.
2. Dans la liste, cliquez sur **Délivrer** : un **spécimen** du reçu s'affiche, avec ce qui empêcherait de le délivrer.
3. Vérifiez-le, puis confirmez : le reçu est numéroté (`2026-00001`), daté du jour, son PDF est créé et scellé.

Tant qu'un reçu vaut, son don ne se modifie plus. Une erreur se corrige par **Annuler le reçu** (avec un motif ; son numéro
et son PDF restent, marqués « annulé »), puis correction du don et nouveau reçu. Prévenez le donateur qu'il ne doit pas
utiliser le reçu annulé.

### Reçus annuels

**Reçus annuels** délivre **un reçu par donateur** pour tous ses dons d'une période qui n'ont pas encore de reçu
(pour un particulier, une seule année civile). Choisissez la **Période des dons**, vérifiez l'état de chaque donateur
(« Prêt » ou ce qui manque), regardez le **Spécimen**, puis **Délivrer**.

## Envoyer les reçus par e-mail

- Un reçu : bouton **Envoyer** sous son numéro dans la liste.
- Plusieurs : **Envoyer les reçus** ; sont cochés d'office les reçus jamais envoyés dont le donateur a une adresse e-mail.
  Les messages partent à un rythme régulier ; **Arrêter après ce message** interrompt l'envoi. La fenêtre doit rester
  ouverte pendant l'envoi.
- Case **Copie cachée à l'association**, comme pour une facture : avec l'envoi groupé, l'association reçoit une copie
  de chaque reçu (chaque PDF est différent).

La liste rappelle le nombre de reçus des 12 derniers mois pas encore envoyés.

## Retirer ou annuler un don

- **Retirer** : pour un don saisi par erreur, tant que son mouvement de caisse n'est pas vérifié.
- **Annuler** : pour un don dont le mouvement est vérifié (chèque refusé…) ; un mouvement inverse est créé en caisse.

## Récapitulatif pour la déclaration

Les organismes qui délivrent des reçus déclarent chaque année le montant des dons et le nombre de reçus
(article 222 bis du code général des impôts). **Récapitulatif** donne, pour la période choisie, les **chiffres à déclarer** :
montant (arrondi à l'euro) et nombre de reçus, particuliers et entreprises séparés. Il signale aussi les dons sans reçu.
Le lien vers la page de l'administration et le délai de déclaration sont rappelés à l'écran.

## Registre

**Registre** imprime, pour une période, le **registre des dons** et le **registre des reçus fiscaux** (avec les reçus annulés,
leur motif, et les numéros absents de la suite). À garder **six ans** avec les copies des reçus.

## Reçu fiscal d'une cotisation

Une cotisation peut ouvrir droit à un reçu fiscal si elle ne donne **aucune contrepartie réelle** au membre.
Dans ce cas :

1. cochez **Ouvre droit à reçu fiscal** dans la fiche de l'activité ([Activités](activites.md#creer-une-activite)) ;
2. facturez la cotisation et enregistrez ses règlements, puis faites-les **vérifier** en caisse ;
3. dans la facture payée, cliquez sur **Reçu fiscal de la cotisation** : le logiciel calcule la part qui ouvre droit au reçu
   (une part par année de versement), puis **Enregistrer le don** et **Délivrer le reçu**.

Le don créé n'a pas de mouvement de caisse (l'argent y est déjà par les règlements). Tant qu'il existe, la facture ne
s'annule plus et ses règlements ne se corrigent plus. Une « participation CE » n'est pas comptée : c'est le comité
d'entreprise qui paie, pas le membre.

## Graphique

**Graphique** : dons par saison de gestion (particuliers et entreprises), et par nature.
