# Questions fréquentes et lexique

## Questions fréquentes

### Je ne vois pas la rubrique Devis, Dons ou Bureau.

<!-- administrateur -->
Ces modules s'activent dans **Paramètres, Options** (administrateur). Désactiver un module masque la rubrique sans rien effacer.
<!-- /administrateur -->
<!-- utilisateur -->
Ces modules sont activés par un administrateur. Désactiver un module masque la rubrique sans rien effacer.
<!-- /utilisateur -->

### Comment corriger une facture déjà émise ?

Une facture émise ne se modifie plus et ne s'efface pas (obligation légale). Annulez-la par un **avoir**, puis
**Refaire la facture corrigée** : voir [Factures](factures.md#annuler-par-un-avoir).

### Comment saisir une dépense ?

Rubrique **Caisse**, **Nouveau mouvement**, **Sens** : **Dépense**. Joignez la facture du fournisseur comme justificatif.
Voir [Caisse](caisse.md#saisir-une-recette-ou-une-depense).

### La caisse remplace-t-elle un logiciel de caisse certifié ?

Non. Elle aide au suivi, mais n'est ni certifiée ni attestée (article 286 du code général des impôts).
Une association soumise à la TVA qui encaisse des particuliers en espèces doit utiliser un système de caisse
certifié ou attesté pour ces encaissements : voir [Caisse](caisse.md#une-aide-au-suivi-pas-une-caisse-certifiee).

### Pourquoi le bouton « Délivrer » d'un reçu fiscal est-il grisé ?

Le spécimen indique ce qui manque : le plus souvent, un réglage dans **Paramètres, Reçus fiscaux**, ou le mouvement de
caisse du don qui n'est pas encore **vérifié**. Voir [Dons et reçus fiscaux](dons.md#delivrer-un-recu).

### Les e-mails ne partent pas.

<!-- administrateur -->
Dans **Paramètres, Messagerie**, cliquez sur **Envoyer un message d'essai** : le message d'erreur dit la cause probable
(identifiant, mot de passe, serveur, port). Gmail exige un mot de passe d'application, Free le « SMTP authentifié ».
<!-- /administrateur -->
<!-- utilisateur -->
La messagerie de l'association n'est sans doute pas réglée, ou plus valable : prévenez un administrateur.
<!-- /utilisateur -->

### J'ai été déconnecté pendant une saisie.

La déconnexion automatique intervient après une période sans activité, choisie par un administrateur. Pendant une saisie,
taper du texte compte comme une activité ; une fenêtre restée ouverte sans rien faire, non.

### J'ai oublié mon mot de passe.

Sur l'écran de connexion, **Mot de passe oublié** : un code arrive par e-mail. Sinon, un administrateur peut vous en donner
un nouveau dans la rubrique **Utilisateurs**. Voir [Démarrer](demarrer.md#mot-de-passe-oublie).

### Un membre quitte l'association : faut-il supprimer sa fiche ?

Non : saisissez plutôt une **date de sortie**. La fiche passe dans les « anciens membres » et son historique reste.
La suppression efface définitivement ses informations. Voir [Membres](membres.md#supprimer-une-fiche).

<!-- administrateur -->
### Comment savoir si une nouvelle version existe ?

À la connexion, un administrateur est prévenu par un avis. **Paramètres, Version** indique la dernière version publiée et
la marche à suivre. Faites une sauvegarde avant de mettre à jour.

<!-- /administrateur -->

### Le logiciel est en lecture seule.

La période d'essai est terminée sans licence : rien n'est perdu, mais rien ne peut plus être modifié. Un administrateur
commande et saisit la licence : voir [Licence et période d'essai](licence.md).

## Lexique

**Avoir** — Document qui annule une facture émise, avec son propre numéro dans la même suite que les factures.

**Brouillon** — Facture ou devis en préparation : sans numéro, modifiable, supprimable.

**Chorus Pro** — Portail de l'État par lequel les organismes publics reçoivent leurs factures.

**Clôture** — Fin d'un exercice : plus aucune écriture ne peut être datée dans un exercice clôturé.

**Code d'imputation** — Code libre qui classe les recettes et dépenses (par exemple `ACHATS`, `SUBVENTIONS`), repris par
les graphiques et utile au comptable.

**Émettre** — Rendre une facture ou un devis définitif : il reçoit son numéro et son PDF, et ne se modifie plus.

**Facture d'acompte** — Facture émise pour une partie du prix avant la prestation, déduite ensuite de la facture finale.

**Facturation à** — Dans une fiche membre, la personne qui paie et dont les adresses servent à tout le groupe.

**Factur-X** — Format de facture électronique : un PDF lisible par une personne, qui contient aussi les données de la facture
pour les logiciels.

**Plateforme agréée** — Prestataire autorisé par l'État à transmettre les factures électroniques entre entreprises.

**Prospect** — Fiche d'une personne ou d'un organisme qui n'est pas membre (entreprise, collectivité…), à qui l'on peut
adresser devis et factures.

**Reçu fiscal** — Document qui permet au donateur de bénéficier d'une réduction d'impôt.

**Saison de gestion** — L'année de l'association (par exemple de septembre à août), réglée dans **Paramètres, Options**.

**Sceau** — Empreinte calculée sur une pièce (facture, mouvement de caisse vérifié, reçu fiscal) et sur la précédente :
toute modification faite hors du logiciel devient détectable.

**SIRET / SIREN** — Numéros d'identification d'un établissement (14 chiffres) et d'une entreprise ou association
(9 chiffres, le début du SIRET).

**Vérifier** (caisse) — Confirmer qu'un mouvement correspond à l'argent réellement reçu ou dépensé ; sans retour possible.
