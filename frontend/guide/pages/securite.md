# Sécurité des données

<!-- administrateur -->
Cette page explique comment Simply Asso Web protège les données de l'association : sauvegardes chiffrées,
restauration, sceaux des pièces comptables, empreinte imprimée et clôture des exercices.
Ces réglages sont dans **Paramètres** et réservés aux administrateurs, sauf le contrôle des sceaux et la vérification
d'une empreinte imprimée, ouverts à tous.
<!-- /administrateur -->
<!-- utilisateur -->
Cette page explique comment vérifier que les pièces comptables n'ont pas été modifiées, et ce que change la clôture
d'un exercice. Les sauvegardes sont faites chaque jour et gérées par les administrateurs.
<!-- /utilisateur -->

<!-- administrateur -->
## La clé de chiffrement

À l'installation, le logiciel crée une **clé de chiffrement** propre à l'association, rangée dans le fichier
`simplyasso.env` du dossier d'installation. Elle chiffre les RIB, le mot de passe de la messagerie et la clé des sceaux.

> **Attention** — Gardez une copie de ce fichier **hors de l'appareil** (clé USB rangée, coffre…), jamais par e-mail.
> Perdue, les données chiffrées sont illisibles. Voir le [guide d'installation](INSTALLATION.md).

## Sauvegardes

Onglet **Paramètres, Sauvegardes**.

> **Réservé aux administrateurs** — Tout l'onglet : phrase secrète, sauvegarde immédiate, téléchargement et restauration.
> Les sauvegardes automatiques, elles, se font pour tout le monde.

![Paramètres, onglet Sauvegardes](images/sauvegardes.png)

### La phrase secrète

1. **Phrase secrète** : choisissez une phrase d'au moins 12 caractères, et saisissez-la une seconde fois.
2. Cochez **J'ai noté la phrase et je la range en lieu sûr**, puis **Choisir la phrase**.

La phrase se choisit **une seule fois** et n'est gardée nulle part. Elle sera demandée pour restaurer une sauvegarde.
**Vérifier que je m'en souviens** permet de la tester à tout moment.

> **Attention** — Phrase perdue = sauvegardes illisibles : personne, pas même l'éditeur, ne peut la retrouver.

### Sauvegardes automatiques

Une fois la phrase choisie, une sauvegarde est faite **chaque jour où des données ont changé**, dans le dossier
`sauvegardes` de l'installation. Le logiciel garde la plus récente de chacun des 7 derniers jours, des 4 dernières semaines
et des 12 derniers mois. Chaque sauvegarde est compressée et **chiffrée** : volée, elle est illisible sans la phrase.

- **Sauvegarder maintenant dans le dossier** : une sauvegarde immédiate, par exemple avant une mise à jour.
- **Télécharger une sauvegarde** : une copie à ranger ailleurs (ordinateur, clé USB). Le dossier `sauvegardes` est sur
  le même appareil que les données : gardez régulièrement une copie hors de l'appareil.

## Restaurer une sauvegarde

**Restaurer** (dans le même onglet) remplace **toutes** les données par celles d'une sauvegarde :

1. choisissez une **Sauvegarde à restaurer** dans le dossier, ou **Envoyer une sauvegarde de l'ordinateur** ;
2. saisissez la **Phrase secrète de la sauvegarde** ;
3. relisez l'avertissement (date de la sauvegarde, ce qui sera perdu), tapez `REMPLACER`, puis **Restaurer**.

Avant de remplacer quoi que ce soit, le logiciel fait une **sauvegarde de sécurité** des données actuelles.
Pendant l'opération, les autres utilisateurs voient « restauration en cours » ; ensuite, tout le monde se reconnecte.
Une restauration sert aussi à **déménager** une installation vers un autre appareil.

<!-- /administrateur -->

## Sceaux et contrôle

Chaque **facture émise**, chaque **mouvement de caisse vérifié** et chaque **reçu fiscal** reçoit un **sceau** : une
empreinte calculée sur son contenu, son PDF et le sceau de la pièce précédente. Une modification faite hors du logiciel
(directement dans la base) devient détectable.

- **Paramètres, Contrôle des sceaux** recalcule tous les sceaux et signale toute pièce modifiée, manquante ou en double.
<!-- administrateur -->
- **Clé des sceaux** : un administrateur la crée une seule fois (**Créer la clé des sceaux**). Les sceaux sont alors
  calculés avec une clé secrète, gardée chiffrée : il devient beaucoup plus difficile de refaire un sceau frauduleux.
<!-- /administrateur -->

![Paramètres, Contrôle des sceaux](images/controle-sceaux.png)

### L'empreinte imprimée

La liste des factures, le journal de caisse et le registre des reçus fiscaux, une fois imprimés, portent un
**code de contrôle** (par exemple `3F9A-81C2-77D0`) : le début du sceau de la dernière pièce.

Pour vérifier plus tard qu'aucune pièce n'a été modifiée depuis l'impression : **Paramètres, Contrôle des sceaux**,
**Empreinte imprimée**, saisissez le **Code de contrôle**, puis **Vérifier le code**. Si le code est retrouvé et que le
contrôle des sceaux ne signale rien, toutes les pièces jusqu'à celle-là sont intactes.

> **Conseil** — Imprimez la liste des factures et le journal de caisse à chaque fin de mois ou de trimestre, et gardez-les
> avec vos pièces comptables.

### Corrections de la caisse

Par défaut, tout utilisateur peut **Modifier**, **Retirer** ou **Inverser** un mouvement de caisse (avec la trace des
**Corrections**). Un administrateur peut les réserver : **Paramètres, Contrôle des sceaux**, case
**Réserver les corrections de la caisse**. Seuls peuvent alors corriger les administrateurs et les utilisateurs dont la fiche
porte le droit **Corrections de la caisse** (rubrique **Utilisateurs**, étiquette « Corrections caisse ») ; pour les autres,
ces boutons disparaissent, mais ils peuvent toujours saisir des mouvements.

## Clôture des exercices

<!-- administrateur -->
> **Réservé aux administrateurs** — Clôturer et rouvrir. Tout utilisateur voit la liste des exercices et leur état.

Un **exercice** correspond à une saison de gestion (voir **Paramètres, Options**). Une fois terminé, un administrateur
le **clôture** dans **Paramètres, Clôture** :

- les exercices se clôturent dans l'ordre ; l'écran présente le bilan (factures émises, non soldées, caisse, dons) ;
- un **dossier PDF** scellé de l'exercice est créé ;
- ensuite, plus aucun mouvement de caisse, règlement ou don ne peut être daté dans cet exercice.

**Rouvrir** un exercice reste possible pour un administrateur, avec un **Motif** obligatoire, gardé dans la trace.
<!-- /administrateur -->
<!-- utilisateur -->
Un **exercice** correspond à une saison de gestion. Une fois l'exercice terminé, un administrateur le **clôture** :
ensuite, plus aucun mouvement de caisse, règlement ou don ne peut être daté dans cet exercice. **Paramètres, Clôture**
montre les exercices et leur état.
<!-- /utilisateur -->
