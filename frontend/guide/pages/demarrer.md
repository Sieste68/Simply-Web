# Démarrer

Cette page explique comment ouvrir Simply Asso Web la première fois, faire les premiers réglages,
se connecter et se repérer dans le menu.

## Ouvrir Simply Asso Web

Simply Asso Web s'utilise dans un **navigateur** (Firefox, Chrome, Edge, Safari), sur un ordinateur,
une tablette ou un téléphone. L'adresse à taper est donnée par la personne qui l'a installé,
par exemple `https://nom-du-nas:8443`.

> **Conseil** — Ajoutez cette adresse aux favoris de votre navigateur.

<!-- administrateur -->
Si le navigateur affiche un avertissement de sécurité la première fois, reportez-vous au
[guide d'installation](INSTALLATION.md) : il explique pourquoi et comment continuer.
<!-- /administrateur -->
<!-- utilisateur -->
Si le navigateur affiche un avertissement de sécurité la première fois, demandez à la personne qui l'a installé
comment continuer.
<!-- /utilisateur -->

<!-- administrateur -->
## Créer le premier utilisateur

À la toute première ouverture, aucun compte n'existe : l'écran **Premier utilisateur** demande de créer le vôtre.

1. **Initiales** : elles servent à se connecter (5 caractères au plus) et ne pourront plus être modifiées.
2. **Nom** et **Prénom**.
3. **Adresse e-mail** : elle sert à recevoir un code si vous oubliez votre mot de passe.
4. **Mot de passe** et **Confirmation du mot de passe** : 12 caractères au moins, avec une majuscule,
   une minuscule, un chiffre et un caractère spécial (`!`, `?`, `-`, `_`, `@`, espace…).
5. Lisez les **conditions d'utilisation**, cochez **J'ai lu et j'accepte les conditions d'utilisation
   au nom de l'association**, puis cliquez sur **Créer l'utilisateur**.

Ce premier utilisateur est **administrateur** : il pourra régler le logiciel et créer les comptes des autres personnes.

## L'assistant des premiers réglages

Juste après, la fenêtre **Premiers pas avec Simply Asso Web** vous guide étape par étape.
Elle ne s'ouvre que pour les administrateurs :

![Assistant des premiers réglages, étape Association](images/assistant.png)

| Étape | Ce que l'on y règle |
|---|---|
| Bienvenue | Présentation de l'assistant. |
| Association | Nom (seule information obligatoire), adresse, e-mail, SIRET, numéro RNA… |
| Logo | Le logo imprimé sur les factures, devis et reçus. |
| Facturation | Régime de TVA, moyen de paiement proposé, IBAN… |
| Modules | Les rubriques utiles à l'association (devis, dons, bureau, post-it…). |
| Messagerie | Le compte e-mail de l'association, pour envoyer factures, reçus et codes de mot de passe oublié. |
| Sauvegardes | La phrase secrète qui protège les sauvegardes. |
| Fin | Ce qui reste à compléter. |

- Chaque étape s'enregistre avec son bouton **Enregistrer** ; passez avec **Suivant** celles qui ne vous concernent pas encore.
- Fermée par la croix, la fenêtre revient à votre prochaine connexion. **Ne plus afficher** la ferme pour de bon,
  une fois le nom de l'association enregistré. Elle se relance depuis **Paramètres, Version**.
- Tout ce qui est réglé ici reste modifiable à tout moment dans **Paramètres**.

> **Attention** — Deux points de l'étape **Fin** sont importants :
>
> - **La phrase secrète des sauvegardes** : sans elle, aucune sauvegarde n'est faite. Notez-la et rangez-la :
>   perdue, personne ne peut la retrouver, et les sauvegardes deviennent illisibles.
> - **La clé de chiffrement** : la personne qui a installé le logiciel doit ranger une copie du fichier
>   `simplyasso.env` hors de l'appareil (voir le [guide d'installation](INSTALLATION.md)). Ne l'envoyez jamais par e-mail.

<!-- /administrateur -->

## Se connecter

Sur l'écran **Connexion**, saisissez vos **Initiales** et votre **Mot de passe**, puis cliquez sur **Se connecter**.

![Écran de connexion](images/connexion.png)

- Après **3 erreurs**, le compte est bloqué **10 minutes**, même si le bon mot de passe est ensuite saisi.
  L'écran indique le temps restant.
- Les initiales sont propres à chaque personne : ne partagez pas un compte. Les actions importantes
  (corrections de caisse, annulations…) gardent les initiales de leur auteur.

### Mot de passe oublié

1. Sur l'écran **Connexion**, cliquez sur **Mot de passe oublié**.
2. Saisissez vos **Initiales**, puis cliquez sur **Recevoir un code**.
3. Un code à 6 chiffres arrive à l'adresse e-mail de votre compte. Il est valable **10 minutes**.
4. Saisissez le **Code reçu** et votre nouveau mot de passe, puis cliquez sur **Changer le mot de passe**.

Cela demande que la messagerie de l'association soit réglée et que votre compte ait une adresse e-mail. Sinon, demandez à un administrateur de changer votre mot de passe dans la rubrique **Utilisateurs**.

### Déconnexion automatique

<!-- administrateur -->
Sans activité pendant un certain temps, Simply Asso Web vous déconnecte : **15 minutes** au départ,
délai réglable dans **Paramètres, Sécurité** (0 = jamais).
<!-- /administrateur -->
<!-- utilisateur -->
Sans activité pendant un certain temps, Simply Asso Web vous déconnecte : **15 minutes** au départ,
délai choisi par un administrateur.
<!-- /utilisateur -->
 Une saisie en cours compte comme une activité.
Le délai vaut pour tous les onglets ouverts du navigateur.

Pour quitter, cliquez sur **Se déconnecter**, en haut à droite.

## Se repérer dans l'écran

Le menu en haut de l'écran donne accès aux rubriques :

| Rubrique | Contenu |
|---|---|
| **Membres** | Fiches des membres et des prospects ([Membres](membres.md)). |
| **Activités** | Activités datées et prestations, inscriptions, présences ([Activités](activites.md)). |
| **Devis** | Devis, de la saisie à l'acceptation ([Devis](devis.md)). |
| **Factures** | Factures, règlements, avoirs ([Factures](factures.md)). |
| **Caisse** | Toutes les recettes et dépenses ([Caisse](caisse.md)). |
| **Dons** | Dons et reçus fiscaux ([Dons et reçus fiscaux](dons.md)). |
| **Bureau** | Mandats du bureau ou du conseil d'administration, convocations ([Bureau](bureau.md)). |
| **Utilisateurs** | Comptes des personnes qui utilisent le logiciel ([voir plus bas](#utilisateurs-et-administrateurs)). |
| **Paramètres** | Réglages de l'association et du logiciel ([Paramètres](parametres.md)). |

<!-- administrateur -->
- **Devis**, **Dons** et **Bureau** n'apparaissent que si le module est activé dans **Paramètres, Options**.
<!-- /administrateur -->
<!-- utilisateur -->
- **Devis**, **Dons** et **Bureau** n'apparaissent que si un administrateur a activé le module.
<!-- /utilisateur -->
- Sur un téléphone, les rubriques sont sous le bouton **Menu**.
- La punaise, en haut à droite, ouvre les **post-it** : des notes partagées entre les utilisateurs
  (si le module est activé ; voir [Post-it](postit.md)).
- Le point d'interrogation, à côté, ouvre dans un nouvel onglet la page de ce guide qui décrit la rubrique affichée.

### Choisir et trier les colonnes d'une liste

Chaque liste (membres, activités, devis, factures, caisse, dons, bureau, utilisateurs) a un bouton
**Colonnes** : cochez les colonnes à afficher, réglez leur ordre avec les flèches, puis **Appliquer**.
La première colonne (nom, numéro, code, date…) et les boutons d'action restent toujours affichés ; une colonne
grisée dans la fenêtre porte une action et ne se masque pas, mais elle se déplace. Votre choix est gardé pour
la prochaine fois, pour vous seul ; **Colonnes par défaut** revient aux colonnes de départ.

Un **clic sur l'en-tête** d'une colonne trie la liste selon cette colonne : un premier clic par ordre croissant
(A à Z, du plus petit au plus grand, du plus ancien au plus récent), un deuxième par ordre décroissant, un troisième
revient à l'ordre de départ. Les cases vides restent en dernier dans les deux sens. Le tri ne change que l'affichage : les impressions et les exports gardent leur ordre habituel.

> Quand une nouvelle version vient d'être installée pendant que le logiciel était ouvert, un avis
> **Nouvelle version installée** apparaît en bas à gauche : cliquez sur **Recharger**.

## Utilisateurs et administrateurs

Chaque personne qui utilise le logiciel a son compte, créé dans la rubrique **Utilisateurs**.
Les utilisateurs et les membres sont deux listes séparées : un utilisateur n'a pas besoin d'être membre.

Un compte est **administrateur** ou non :

<!-- administrateur -->
- le premier utilisateur l'est toujours ; les suivants ne le sont pas, sauf si la case **Administrateur** est cochée ;
- il reste toujours au moins un administrateur ;
- le rôle se donne ou se retire dans la fiche de l'utilisateur (rubrique **Utilisateurs**) et vaut aussitôt ;
- la case **Corrections de la caisse** de la fiche donne le droit de modifier, retirer ou inverser un mouvement de caisse
  quand ces corrections sont réservées (voir [Corrections de la caisse](securite.md#corrections-de-la-caisse)) ;
- chacun peut modifier sa propre fiche et son mot de passe.
<!-- /administrateur -->
<!-- utilisateur -->
- un administrateur règle le logiciel, gère les comptes et veille à la sécurité des données ;
- tout utilisateur tient les membres, les activités, les devis et factures, la caisse, les dons et le bureau ;
- chacun peut modifier sa propre fiche et son mot de passe.

La rubrique **Utilisateurs** montre qui est administrateur (étiquette **Administrateur**) : adressez-vous à l'un d'eux
pour un réglage, un nouveau compte ou un mot de passe perdu.
<!-- /utilisateur -->

<!-- administrateur -->
### Qui peut faire quoi

| Tout utilisateur | Administrateur seulement |
|---|---|
| Membres, activités, devis, factures, caisse, dons et reçus fiscaux, bureau : saisir, émettre, envoyer, imprimer, exporter. | Créer, modifier ou supprimer les comptes des autres utilisateurs ; donner ou retirer le rôle d'administrateur. |
| Post-it : écrire une note, corriger et supprimer les siennes, marquer une note caduque. | Supprimer la note d'un autre utilisateur. |
| Consulter tous les onglets de **Paramètres** (grisés, avec un bandeau). | Modifier les onglets de **Paramètres** (voir [le tableau des onglets](parametres.md#qui-modifie-quoi)). |
| **Paramètres, Contrôle des sceaux** : contrôler les sceaux, vérifier une empreinte imprimée. | Créer la clé des sceaux. |
| Voir l'état de la licence et le numéro de version. | Commander et saisir la licence ; être prévenu d'une nouvelle version. |
| Voir les exercices et leur état. | Clôturer ou rouvrir un exercice. |
| Modifier sa fiche et son mot de passe. | Choisir la phrase secrète, faire, télécharger et restaurer les sauvegardes. |
| | L'assistant des premiers réglages. |

> **Conseil** — Gardez au moins **deux** administrateurs (par exemple le président et le trésorier) : si l'un est absent
> ou oublie son mot de passe, l'autre peut agir. Les autres membres de l'équipe n'ont pas besoin de ce rôle pour le travail
> de tous les jours.
<!-- /administrateur -->

## Période d'essai et licence

Après l'installation, Simply Asso Web fonctionne **60 jours** en période d'essai, puis passe en lecture seule
sans licence. Voir le chapitre [Licence et période d'essai](licence.md).
