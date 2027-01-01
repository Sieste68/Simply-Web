# Installer Simply Asso Web

Simply Asso Web s'installe sur un NAS (Synology, QNAP), un ordinateur (Windows, Mac) ou un serveur Linux.
L'association garde ses données chez elle : rien n'est hébergé par l'éditeur.

Il faut seulement le fichier **`compose.yaml`** fourni (sur un PC Windows, aussi `compose.override.yaml`). Aucun identifiant, aucun mot de passe à inventer :
les secrets sont créés automatiquement au premier démarrage.

<!-- site -->
**Télécharger les fichiers** (clic droit, **Enregistrer le lien sous…** si le navigateur affiche le texte au lieu de l'enregistrer) :

- <a href="fichiers/compose.yaml" download>compose.yaml</a> : pour toutes les installations ;
- <a href="fichiers/compose.override.yaml" download>compose.override.yaml</a> : en plus, sur un PC Windows seulement ;
- <a href="fichiers/mettre-a-jour.sh" download>mettre-a-jour.sh</a> : mise à jour en une fois (NAS, Mac, Linux), facultatif ;
- <a href="fichiers/mettre-a-jour.bat" download>mettre-a-jour.bat</a> : mise à jour en une fois sur un PC Windows, facultatif.

Sur un NAS, ouvrez `compose.yaml` avec un éditeur de texte et copiez-en tout le contenu : il se colle dans Container Manager (Synology) ou Container Station (QNAP).
<!-- /site -->

Comptez 20 minutes pour un NAS Synology, la première fois.

---

## Sur un NAS Synology (DSM 7.2 ou plus récent)

### 1. Installer Container Manager

Ouvrez le **Centre de paquets**, cherchez **Container Manager** et cliquez sur **Installer**.
Cela crée aussi le dossier partagé `docker`.

### 2. Créer le dossier partagé chiffré de Simply Asso Web

Toutes les données de l'association (base, photos, PDF, réglages, sauvegardes) seront rangées dans ce dossier.
Il doit être un **dossier partagé** du NAS, et non un simple dossier : Synology ne sait chiffrer que les dossiers
partagés. Chiffré, son contenu est illisible sur des disques retirés du NAS.

1. **Panneau de configuration**, **Dossier partagé**, **Créer**, **Créer un dossier partagé**.
2. **Nom** : `simplyasso`. **Décochez « Activer la Corbeille »** (sinon des copies de la base s'y accumulent).
   Cochez **« Masquer ce dossier partagé dans Mes emplacements réseau »**.
3. Écran du chiffrement : cochez **« Chiffrer ce dossier partagé »**, choisissez une **clé de chiffrement** (une phrase
   longue) et confirmez-la. Le NAS télécharge un fichier `.key` : **rangez-le, avec la phrase, hors du NAS** (comme la
   clé de l'étape 5). Sans eux, le dossier ne s'ouvre plus jamais.
4. Écran des autorisations : **lecture/écriture pour les administrateurs seulement**, « Aucun accès » pour tous les
   autres comptes du NAS. Le dossier contient la clé des données : personne d'autre ne doit pouvoir le lire.
5. **Appliquer**.

Ouvrez ensuite **File Station**, entrez dans le dossier partagé `simplyasso`, puis **Créer**, **Créer un dossier**,
et créez-y **trois sous-dossiers** :

- `config`
- `donnees`
- `sauvegardes`

Ils sont indispensables : sans eux, le démarrage échoue avec le message « Bind mount failed … does not exist ».
Ne créez rien à l'intérieur : Simply Asso Web le fait lui-même au premier démarrage.

### 3. Ouvrir le dossier chiffré au démarrage du NAS : choisir

Après chaque redémarrage du NAS, un dossier chiffré est fermé tant qu'on ne l'ouvre pas. Deux choix :

| | Ouverture automatique | Ouverture à la main |
|---|---|---|
| Après une coupure de courant | Simply Asso Web repart seul | Quelqu'un doit ouvrir le dossier et relancer le projet |
| Disques volés seuls | Données illisibles | Données illisibles |
| **NAS volé en entier** | **Données lisibles** (la clé est dans le NAS) | Données illisibles |

- **Ouverture automatique** : **Panneau de configuration**, **Dossier partagé**, **Action**, **Gestionnaire de clés** ;
  initialisez-le si c'est demandé, ajoutez la clé du dossier `simplyasso` (type « clé machine ») et **cochez
  « Monter au démarrage »** : sans cette case, la clé est enregistrée mais le dossier reste fermé après un redémarrage.
- **Ouverture à la main**, après chaque redémarrage : **Panneau de configuration**, **Dossier partagé**, sélectionnez
  `simplyasso`, **Chiffrement**, **Monter**, saisissez la clé. Puis **Container Manager**, **Projet**, `simplyasso`,
  **Action**, **Démarrer**.

Tant que le dossier est fermé, Simply Asso Web ne démarre pas (les sous-dossiers sont invisibles) : c'est voulu, rien
n'est abîmé. Dans **Dossier partagé**, un **cadenas** à côté de `simplyasso` signale un dossier fermé ; File Station ne
le montre pas.

**Secours : si le projet ne repart pas seul après un redémarrage** alors que le dossier s'ouvre bien (pas de cadenas),
Docker a démarré avant l'ouverture du dossier : le projet s'arrête avec « Bind mount failed: … does not exist » et ne
repart pas seul. Démarrez-le (**Action**, **Démarrer**), puis créez cette tâche, qui attend l'ouverture du dossier (une
heure au plus) avant de démarrer le projet :

1. **Panneau de configuration**, **Planificateur de tâches**, **Créer**, **Tâche déclenchée**, **Script défini par
   l'utilisateur**.
2. Onglet **Général** : nom `Démarrer Simply Asso Web`, utilisateur **root**, événement **Démarrage**, **Activé** coché.
3. Onglet **Paramètres de tâche**, zone **Script défini par l'utilisateur**, collez :

   ```sh
   # Attend l'ouverture du dossier chiffré (une heure au plus), puis démarre Simply Asso Web
   DOSSIER=/volume1/simplyasso
   i=0
   while [ ! -d "$DOSSIER/config" ] && [ $i -lt 720 ]; do
     sleep 5
     i=$((i + 1))
   done
   cd "$DOSSIER" && docker compose -p simplyasso up -d
   ```

   `/volume1/simplyasso` est l'emplacement du dossier : vérifiez-le dans **Dossier partagé**, `simplyasso`,
   **Modifier** (champ **Emplacement** : « Volume 1 » = `/volume1`, « Volume 2 » = `/volume2`). `simplyasso` après
   `-p` est le **nom du projet** dans Container Manager : il doit être identique, sinon un second projet serait créé.
4. **OK**, acceptez l'avertissement (la tâche tourne en root, comme Container Manager).
5. Essai : arrêtez le projet (**Action**, **Arrêter**), puis sélectionnez la tâche et cliquez **Exécuter** : le projet
   doit repartir en moins d'une minute.

Avec l'ouverture à la main, cette tâche démarre aussi le projet dès que le dossier est ouvert, s'il l'est dans l'heure
qui suit le redémarrage ; au-delà, démarrez le projet comme ci-dessus.

### 4. Lancer Simply Asso Web

1. Ouvrez **Container Manager**, menu **Projet**, bouton **Créer**.
2. **Nom du projet** : `simplyasso`.
3. **Chemin** : choisissez le dossier partagé `simplyasso` créé à l'étape 2.
4. **Source** : choisissez de **créer** le fichier docker-compose.yml. Une zone de texte s'ouvre :
   collez-y tout le contenu du fichier `compose.yaml` fourni.
5. **Suivant**. À l'écran du portail Web Station : ne cochez rien, **Suivant**.
6. **Terminé**.

Le premier démarrage télécharge le logiciel (quelques minutes). Les trois conteneurs `preparation`, `base` et
`application` restent en marche ; `preparation` ne fait plus rien après le démarrage (il crée les réglages et vérifie
les dossiers), c'est normal. Avec un fichier compose antérieur à la version 0.3.3, `preparation` s'arrête au bout de
quelques secondes et le projet affiche un avertissement : c'est normal aussi.

**Si le pare-feu du NAS est activé** (**Panneau de configuration**, **Sécurité**, **Pare-feu**), il bloque l'envoi des
e-mails et la recherche des nouvelles versions. Ajoutez une fois pour toutes cette règle :

1. **Pare-feu**, **Modifier les règles**, **Créer** : ports **Tous** ; adresse IP source **IP spécifique**,
   **Sous-réseau** : adresse `172.31.250.0`, masque `255.255.255.0` ; action **Autoriser**.
2. **Placez cette règle tout en haut de la liste**, au-dessus de toute règle « Refuser » : le pare-feu applique la
   première règle qui correspond, une règle placée plus bas ne sert à rien. Puis **Enregistrer**.

Cette adresse est celle du réseau interne du projet (fixée dans `compose.yaml`) : elle n'existe qu'à l'intérieur du
NAS et ne laisse passer aucun appareil de votre réseau local.

### 5. Mettre la clé de chiffrement en lieu sûr (indispensable)

Dans **File Station**, dossier `simplyasso/config/app`, sélectionnez le fichier **`simplyasso.env`**
et cliquez sur **Télécharger**.

Ce fichier contient la clé qui chiffre les RIB, le mot de passe de la messagerie et les sceaux.
**Rangez-le hors du NAS** : clé USB rangée, ou coffre-fort de mots de passe. Si elle est perdue, ces données
sont illisibles, même dans les sauvegardes. Ne l'envoyez jamais par e-mail.

### 6. Ouvrir Simply Asso Web depuis les ordinateurs de l'association

Simply Asso Web n'accepte que des connexions chiffrées (HTTPS), pour que les mots de passe ne circulent
jamais en clair. C'est le NAS qui s'en charge, avec un **relais** à créer une seule fois :

1. **Panneau de configuration**, **Portail de connexion**, onglet **Avancé**, bouton **Proxy inversé**.
2. **Créer**, puis remplissez :

   | Champ | Valeur |
   |---|---|
   | Nom de la règle | `Simply Asso Web` |
   | **Source** : Protocole | `HTTPS` |
   | Source : Nom d'hôte | `*` |
   | Source : Port | `8443` |
   | **Destination** : Protocole | `HTTP` |
   | Destination : Nom d'hôte | `localhost` |
   | Destination : Port | `8080` |

3. **Enregistrer**.

Sur n'importe quel ordinateur du réseau de l'association, ouvrez :
**`https://ADRESSE-DU-NAS:8443`**. Remplacez ADRESSE-DU-NAS par l'adresse que vous utilisez déjà pour le NAS,
sans `:5000` ni `:5001` (par exemple `https://192.168.1.20:8443`).

**La première fois, le navigateur affiche un avertissement** (« Votre connexion n'est pas privée »,
« Avertissement : risque probable de sécurité »…). Il vient du certificat du NAS, qui n'est pas délivré par
une autorité publique. La connexion est bien chiffrée. Cliquez sur **Paramètres avancés** (ou **Avancé**),
puis **Continuer vers le site** (ou **Accepter le risque et poursuivre**). Ce n'est demandé qu'une fois par
navigateur.

Ajoutez la page aux favoris, puis **créez le premier utilisateur**. Lisez les conditions d'utilisation affichées
sous le formulaire et cochez la case pour les accepter au nom de l'association (voir le chapitre [Licence et période d'essai](licence.md) du guide d'utilisation).
Un assistant s'ouvre ensuite pour les premiers réglages (association, logo, facturation, rubriques, messagerie,
sauvegardes) : seul le nom de l'association est obligatoire, les autres étapes peuvent être passées, et tout reste
modifiable dans **Paramètres**.

> **Sans avertissement, et depuis l'extérieur** : il faut un nom (par exemple fourni gratuitement par
> Synology : Panneau de configuration, Accès externe, DDNS) et un certificat Let's Encrypt (Panneau de
> configuration, Sécurité, Certificat). Le relais utilise alors ce nom comme nom d'hôte source, et le
> certificat lui est attribué (Sécurité, Certificat, Paramètres). L'accès depuis Internet suppose d'ouvrir
> un port sur la box : faites-vous aider par une personne compétente.

### 7. Choisir la phrase secrète des sauvegardes

Dans Simply Asso Web : **Paramètres**, **Sauvegardes**. Choisissez une **phrase secrète** et notez-la avec
la clé de l'étape 5 : sans elle, les sauvegardes sont illisibles. Les sauvegardes automatiques arrivent
ensuite dans `simplyasso/sauvegardes` (une par jour au plus, si les données ont changé).
Gardez-en aussi une copie ailleurs que sur le NAS (bouton « Télécharger », ou Hyper Backup du seul dossier
`sauvegardes` : une copie du dossier `donnees` pendant que la base tourne ne serait pas fiable).

### Déplacer une installation faite avant la version 0.2 (Synology)

Avant la version 0.2, la base et les documents étaient gardés par Docker, hors du dossier de l'installation, donc
**non chiffrés**. Pour les déplacer dans le dossier partagé chiffré :

1. **Mettez d'abord l'ancienne installation à jour** (voir « Mettre à jour » plus bas), **sans changer son fichier
   compose** : il installe déjà la dernière version 0.x. Ne collez surtout pas le nouveau `compose.yaml` dans l'ancien
   projet (il chercherait les données ailleurs et démarrerait vide). Cette mise à jour est indispensable : une
   sauvegarde n'est restaurée que dans la même version de Simply Asso Web. Pour vérifier : l'écran **Utilisateurs**
   doit avoir une colonne **Rôle** (elle n'existe qu'à partir de la version 0.2) ; à partir de la 0.2.1, le numéro est
   dans **Paramètres**, **Version**.
2. Dans l'ancienne installation : **Paramètres**, **Sauvegardes**, **Télécharger** une sauvegarde (la phrase secrète doit
   être choisie). Vérifiez que vous avez la phrase et une copie de `docker/simplyasso/config/app/simplyasso.env`.
3. **Container Manager**, **Projet**, l'ancien projet `simplyasso`, **Action**, **Arrêter**. Ne le supprimez pas encore.
4. Faites les étapes 2 à 4 ci-dessus, avec le nom de projet `simplyasso-chiffre`.
5. Ouvrez Simply Asso Web (même adresse qu'avant : le relais ne change pas) et créez un premier utilisateur provisoire.
6. **Paramètres**, **Sauvegardes**, **Restaurer** : envoyez la sauvegarde téléchargée, saisissez sa phrase, tapez
   `REMPLACER`. La clé de l'ancienne installation est reprise d'office. Reconnectez-vous avec vos comptes habituels.
7. Vérifiez quelques fiches, un RIB, un PDF. Faites l'étape 5 pour le nouveau dossier `config/app/simplyasso.env`.
8. Seulement ensuite : supprimez l'ancien projet, puis le dossier `docker/simplyasso`. Les anciennes données
   restent cachées dans le NAS (volumes Docker `simplyasso_base` et `simplyasso_donnees`, non chiffrés) : faites-les
   effacer par une personne compétente (par SSH : `sudo docker volume rm simplyasso_base simplyasso_donnees`).

### Mettre à jour (Synology)

Quand une nouvelle version est publiée, Simply Asso Web le signale à chaque administrateur qui se connecte
(**Paramètres**, **Version** : version installée et dernière version publiée).

**Le plus simple : le script de mise à jour**, préparé une fois, puis lancé d'un clic à chaque version. Sur un Synology,
il **télécharge** la nouvelle version ; vous la démarrez ensuite dans Container Manager (**Arrêter**, **Nettoyer**, **Créer** ; des
conteneurs redémarrés en dehors de Container Manager ne pourraient plus y être arrêtés ni suivis). Il ne supprime rien
(les données restent dans le dossier).

Préparation, une seule fois :

1. Avec File Station, placez le fichier **`mettre-a-jour.sh`** fourni dans le dossier `simplyasso` (à côté de
   `docker-compose.yml` et des dossiers `config`, `donnees`, `sauvegardes`).
2. **Panneau de configuration**, **Planificateur de tâches**, **Créer**, **Tâche planifiée**, **Script défini par
   l'utilisateur**.
3. Onglet **Général** : nom `Mettre à jour Simply Asso Web`, utilisateur **root**, **décochez Activé** (la tâche ne se
   lance alors jamais seule). Onglet **Paramètres de tâche**, **Script défini par l'utilisateur** :

   ```sh
   sh /volume1/simplyasso/mettre-a-jour.sh --projet simplyasso
   ```

   Même remarque qu'à l'étape 3 : `/volume1/simplyasso` est l'emplacement du dossier, `simplyasso` après `--projet`
   le nom du projet dans Container Manager (identiques, sinon un second projet serait créé). Cochez aussi
   **Envoyer les détails d'exécution par e-mail** si la messagerie du NAS est réglée, et **décochez** l'option d'envoi
   seulement lorsque le script se termine de manière anormale : vous recevrez le compte rendu à chaque exécution.
4. **OK**, acceptez l'avertissement.

À chaque nouvelle version :

1. Faites une sauvegarde (**Paramètres**, **Sauvegardes**).
2. **Planificateur de tâches**, sélectionnez la tâche, **Exécuter**. Comptez une minute, puis lisez le compte rendu
   reçu par e-mail (étape 3 de la préparation) : « Téléchargé : Simply Asso Web x.y.z », « Déjà à jour » (rien à faire), ou
   la raison d'un arrêt (par exemple dossier chiffré non ouvert : rien n'a été fait).
3. **Container Manager**, **Projet**, `simplyasso`, **Action**, **Arrêter**, puis **Action**, **Nettoyer** (supprime les
   conteneurs, jamais le dossier ni les données), puis **Action**, **Créer**. La version téléchargée démarre, sans
   nouveau téléchargement ; la base est mise à jour au démarrage. « Arrêter » puis « Démarrer » ne suffit pas : l'ancienne
   version repartirait.
4. Vérifiez le numéro dans **Paramètres**, **Version** (étape 4 ci-dessous).

Le script télécharge la dernière version de la **série en cours** (par exemple la dernière 0.x). Quand une **nouvelle
série** est publiée (par exemple 1.0.0), il s'arrête sans rien télécharger et le compte rendu l'indique. Pour
l'accepter, après une sauvegarde : ajoutez ` --majeure` à la fin de la commande de la tâche, exécutez-la une fois,
puis retirez-le. Le compte rendu explique alors comment changer la série dans la configuration du projet de Container
Manager (projet arrêté, remplacer `${VERSION:-0}` par `${VERSION:-1}`), avant **Nettoyer** et **Créer**.

> Script essayé sur un Synology (tâche planifiée) et sur Docker Desktop. En cas de souci, utilisez la méthode à la
> main ci-dessous et signalez-le.

**À la main**, sans script :

1. Faites d'abord une sauvegarde (**Paramètres**, **Sauvegardes**).
2. **Container Manager**, **Projet**, `simplyasso`, **Action**, **Arrêter**, puis **Action**, **Supprimer**.
   Les données restent dans le dossier de l'installation. (« Construire » seul ne télécharge pas toujours la nouvelle version.)
3. **Projet**, **Créer** : même nom, même chemin (`simplyasso`), en gardant le fichier docker-compose.yml existant.
   La nouvelle version est téléchargée et la base mise à jour au démarrage.
   **Une seule fois, en passant à la version 0.3.3 ou plus** : remplacez plutôt le contenu du fichier
   docker-compose.yml par le nouveau `compose.yaml` (même dossier, mêmes données). La base et l'application
   communiquent alors sans passer par le réseau. L'ancien fichier fonctionne encore, mais garde ce besoin.
   (Ne concerne pas une installation d'avant la 0.2 : voir plus haut.)
   **Une seule fois aussi, pour un fichier compose d'avant le 24 décembre 2026** (sans bloc `networks:` à la fin) :
   remplacez son contenu par le nouveau `compose.yaml`. Le réseau du projet prend alors l'adresse fixe
   `172.31.250.0/24` : remplacez la règle du pare-feu par celle de l'étape 4 (et supprimez l'ancienne).
4. Vérifiez le numéro dans **Paramètres**, **Version**. Sur les ordinateurs où Simply Asso Web était resté ouvert, un avis
   « Nouvelle version installée » s'affiche en bas à gauche : enregistrez la saisie en cours, puis cliquez **Recharger**.

En passant à la première version qui gère la licence, la période d'essai de 60 jours commence à la mise à jour
(voir le chapitre [Licence et période d'essai](licence.md) du guide d'utilisation) : commandez la licence pendant ce délai.

---

## Sur un NAS QNAP

Le chiffrement d'un dossier partagé sur QNAP n'est pas encore décrit dans ce guide : demandez de l'aide.

1. Installez **Container Station** depuis l'App Center.
2. Container Station, **Applications**, **Créer** : nom `simplyasso`, collez le contenu de `compose.yaml`, **Créer**.
   Si le démarrage échoue avec « does not exist », créez dans le dossier de l'application les sous-dossiers
   `config`, `donnees` et `sauvegardes`, puis relancez.
3. Mettez la clé en lieu sûr comme à l'étape 5 (dossier de l'application, `config/app/simplyasso.env`).
4. Relais HTTPS : **Panneau de configuration**, **Applications**, **Serveur Web**, **Proxy inverse** ;
   mêmes valeurs qu'à l'étape 6 (source HTTPS port 8443, destination `http://localhost:8080`).
5. Mise à jour : Container Station, **Applications**, `simplyasso`, **Recréer**. Ou, si vous avez accès au NAS par SSH :
   placez `mettre-a-jour.sh` dans le dossier de l'application et lancez `sh mettre-a-jour.sh --projet simplyasso`
   (non essayé sur un QNAP).

Les menus de QNAP changent selon les versions : en cas de doute, demandez de l'aide.

---

## Sur un ordinateur Windows ou Mac (un seul poste)

1. Installez **Docker Desktop** (<https://www.docker.com/products/docker-desktop/>) et lancez-le.
   Dans ses réglages (**Settings**, **General**), cochez **Start Docker Desktop when you sign in** : sinon, après un
   redémarrage de l'ordinateur, Simply Asso Web ne répond pas tant que Docker Desktop n'est pas ouvert.
2. Créez un dossier `SimplyAsso` (par exemple dans Documents) et placez-y `compose.yaml`. Créez-y aussi trois
   sous-dossiers vides : `config`, `donnees` et `sauvegardes`.
   Toutes les données y seront rangées : activez le chiffrement du disque de l'ordinateur (BitLocker sous Windows,
   FileVault sur Mac).

   **Windows seulement** : placez aussi dans ce dossier le fichier **`compose.override.yaml`** fourni, à côté de
   `compose.yaml`, sous ce nom exact. Sous Windows, la base de données écrit mal dans un dossier Windows ; avec ce
   fichier, elle est rangée par Docker Desktop lui-même, sur le disque de l'ordinateur. Photos, PDF, réglages et
   sauvegardes restent dans le dossier `SimplyAsso`. Sans ce fichier, le premier démarrage peut échouer
   (« dependency failed to start: container … base-1 is unhealthy ») : voir ci-dessous.

   **Vérifiez le nom des deux fichiers.** L'Explorateur de Windows masque les extensions : un fichier enregistré
   depuis le Bloc-notes ou téléchargé peut s'appeler en réalité `compose.override.yaml.txt` tout en affichant
   `compose.override.yaml`, et Docker l'ignore alors sans rien dire. Pour voir le vrai nom, dans l'Explorateur :
   Windows 10, menu **Affichage**, cochez **Extensions de noms de fichiers** ; Windows 11, menu **Afficher**,
   **Afficher**, **Extensions de noms de fichiers**. Les noms doivent être exactement `compose.yaml` et
   `compose.override.yaml` ; sinon, renommez le fichier (clic droit, **Renommer**) et confirmez le changement
   d'extension.
3. Ouvrez un terminal dans ce dossier :
   - Windows : ouvrez le dossier dans l'Explorateur, cliquez dans la **barre d'adresse** en haut, effacez le chemin,
     tapez `powershell` puis Entrée. Une fenêtre PowerShell s'ouvre, déjà placée dans le dossier.
   - Mac : application Terminal, tapez `cd ` (avec l'espace) puis glissez le dossier dans la fenêtre, Entrée.

   Puis tapez :

   ```sh
   docker compose up -d
   ```

4. Ouvrez <http://localhost:8080> et créez le premier utilisateur.
5. Mettez en lieu sûr le fichier `config/app/simplyasso.env` du dossier (voir l'étape 5 ci-dessus).

Mise à jour, au choix :

- **Windows** : placez une fois le fichier **`mettre-a-jour.bat`** fourni dans le dossier `SimplyAsso` (vérifiez son
  nom, comme ci-dessus), puis à chaque version **double-cliquez** dessus. Une fenêtre montre le téléchargement et
  se termine par « Terminé : Simply Asso Web x.y.z fonctionne ». Docker Desktop doit être lancé.
- **Mac** : placez une fois **`mettre-a-jour.sh`** dans le dossier, puis à chaque version, dans le terminal ouvert dans
  le dossier : `sh mettre-a-jour.sh`
- Ou, dans le terminal ouvert dans le dossier : `docker compose pull` puis `docker compose up -d`.

Ni le script ni ces commandes ne suppriment de données. Faites quand même une sauvegarde avant (Paramètres, Sauvegardes).
Le script reste dans la série en cours (par exemple 0.x) ; si une nouvelle série est publiée (par exemple 1.0.0), il
demande d'abord « Passer à la version 1.0.0 ? » : répondez `oui` ou `non` (`non` : mise à jour dans la série en cours).

**Windows : installation commencée sans `compose.override.yaml`.** Si la base n'a pas démarré (message
« … base-1 is unhealthy », et dans `docker compose logs base` : « could not write to file … Interrupted system
call »), ou si vous avez installé sans ce fichier, repartez de zéro **tant que rien n'a été saisi** :

1. Dans le terminal ouvert dans le dossier : `docker compose down`
2. Videz le dossier `donnees` (gardez le dossier lui-même, vide).
3. Placez `compose.override.yaml` à côté de `compose.yaml`.
4. `docker compose up -d`, puis ouvrez <http://localhost:8080>.

Si des données ont déjà été saisies, faites d'abord une sauvegarde (Paramètres, Sauvegardes), puis après l'étape 4
restaurez-la par le bouton.

Avec `compose.override.yaml`, la base n'est plus dans le dossier `SimplyAsso` : supprimer ce dossier ne l'efface
pas. Pour tout effacer, tapez d'abord `docker compose down -v` dans le dossier (voir « Arrêter ou désinstaller »).

## Sur un serveur Linux

Comme pour Windows ou Mac, avec Docker Engine et `docker compose`. Pour l'accès réseau, placez un relais HTTPS
(Caddy, nginx…) devant `http://127.0.0.1:8080`. Mise à jour : `sh mettre-a-jour.sh` dans le dossier de l'installation
(aussi en tâche planifiée), ou `docker compose pull` puis `docker compose up -d`.

---

## Licence et période d'essai

Simply Asso Web s'essaie 60 jours, puis demande une licence. Tout est expliqué dans le chapitre [Licence et période d'essai](licence.md) du guide d'utilisation
(dans Simply Asso Web : **Paramètres**, **Version**, **Guide d'utilisation**).

---

## Réglages facultatifs

Pour changer le port (8080), l'adresse du réseau du projet ou mettre les sauvegardes dans un autre dossier partagé, copiez `.env.exemple` en
`.env` à côté de `compose.yaml` et modifiez-le. Sans ce fichier, les valeurs par défaut s'appliquent.

Recherche des nouvelles versions : une fois par jour au plus, à la connexion d'un administrateur, Simply Asso Web lit
la liste publique des versions sur GitHub (rien n'est envoyé). Il lit aussi, une fois par jour au plus, le tarif
publié de la licence, et une fois par mois les pages des modèles officiels des reçus fiscaux sur impots.gouv.fr,
pour vous prévenir s'ils changent (rien n'est envoyé non plus). Pour couper les trois, ajoutez la ligne
`VERIFICATION_MISES_A_JOUR=non` dans `config/app/simplyasso.env` : le tarif affiché est alors celui de la version installée,
et un nouveau modèle de reçu ne vous sera plus signalé. `VEILLE_FORMULAIRES=non` ne coupe que la vérification des modèles.

Tout est rangé dans le dossier de l'installation : `config` (réglages, clé), `donnees` (base dans `donnees/base`,
photos et PDF dans `donnees/fichiers`), `sauvegardes`. Ne modifiez rien dans `donnees` à la main.

Si le dossier `config` est perdu alors que `donnees` contient des données, Simply Asso Web refuse de démarrer
(message « ARRÊT » dans le journal du conteneur `preparation`) au lieu de créer une nouvelle clé : remettez la copie
mise en lieu sûr.

## En cas de problème

À chaque démarrage, le conteneur `preparation` vérifie que Simply Asso Web peut écrire dans ses dossiers. Son
**journal** (Container Manager : **Conteneur**, `…-preparation-1`, onglet **Journal**) indique sinon :

- « ATTENTION : Simply Asso Web ne peut pas écrire dans … » : les droits du dossier sur le NAS bloquent le logiciel,
  avec la conséquence (sauvegardes, documents, restauration). Envoyez ce journal à la personne qui vous aide.
- « ARRÊT : il manque la clé de chiffrement… » : le dossier `config` a disparu alors que des données existent.
  Remettez la copie mise en lieu sûr (étape 5). Rien n'a été modifié. Le conteneur `preparation` reste alors
  « malsain » et les autres ne démarrent pas.

Après un redémarrage du NAS, le projet est arrêté avec « Bind mount failed: '/volume1/simplyasso/config' does not
exist » : le dossier chiffré était encore fermé au démarrage de Docker. Ouvrez-le s'il porte un cadenas (**Dossier
partagé**, **Chiffrement**, **Monter**), puis **Action**, **Démarrer**. Pour la suite (étape 3) : vérifiez d'abord que
« Monter au démarrage » est coché dans le Gestionnaire de clés ; si le projet ne repart toujours pas seul, créez la
tâche de secours.

Le site ne s'ouvre pas et le journal de `…-application-1` répète « En attente de la base… » ou « Can't reach
database server at base:5432 », ou s'arrête sur « ARRÊT : la base ne répond pas… » :

- **Fichier compose de la version 0.3.3 ou plus** : la base et l'application ne passent pas par le réseau, le pare-feu
  n'y est pour rien. Regardez le journal de `…-base-1` et envoyez-le à la personne qui vous aide.
- **Fichier compose plus ancien** : le **pare-feu du NAS** bloque souvent les échanges entre les conteneurs. Le plus
  simple : remplacer le fichier compose (voir « Mettre à jour »). Sinon, sur Synology :

1. **Container Manager**, **Réseau**, `…_default` (le réseau du projet) : notez son **sous-réseau**, par exemple
   `192.168.48.0/20` ou `172.20.0.0/16`.
2. **Panneau de configuration**, **Sécurité**, **Pare-feu**, **Modifier les règles**, **Créer** : ports **Tous**,
   adresse IP source **Sous-réseau** = l'adresse notée, avec le masque correspondant (`/20` : `255.255.240.0` ;
   `/16` : `255.255.0.0`), action **Autoriser**.
3. **Placez cette règle tout en haut de la liste**, au-dessus de toute règle « Refuser » : le pare-feu applique la
   première règle qui correspond, une règle placée plus bas ne sert à rien. Puis **Appliquer**, et redémarrez le projet.

N'élargissez pas la règle à tout `192.168.0.0` : elle laisserait aussi passer les appareils de votre réseau local.
Ces adresses Docker n'existent qu'à l'intérieur du NAS. Si vous supprimez puis recréez le projet, vérifiez que son
réseau a gardé la même adresse ; sinon, corrigez la règle. Au premier démarrage, quelques « En attente de la base… »
sont normaux : la base se crée.

Les e-mails ne partent pas et **Paramètres**, **Version** affiche « Inconnue (pas de réponse du site de publication) » :
le pare-feu du NAS bloque les sorties vers Internet. Ajoutez la règle de l'étape 4 (« Si le pare-feu du NAS est
activé »). Avec un fichier compose sans bloc `networks:` à la fin, l'adresse du réseau change à chaque recréation du
projet : remplacez d'abord le fichier (voir « Mettre à jour »).

Le projet refuse de démarrer avec « Pool overlaps » ou « invalid pool request » : l'adresse `172.31.250.0/24` est déjà
prise par un autre réseau Docker du NAS. Ajoutez la ligne `RESEAU_DOCKER=172.31.251.0/24` dans un fichier `.env` à
côté du fichier compose (voir « Réglages facultatifs »), et mettez la même adresse dans la règle du pare-feu.

## Restaurer une sauvegarde

Un administrateur le fait depuis Simply Asso Web : **Paramètres**, **Sauvegardes**, **Restaurer**. Une sauvegarde
de sécurité des données actuelles est faite juste avant, et tout le monde doit se reconnecter ensuite.

En secours, la même chose se fait par une commande, dans un terminal ouvert dans le dossier (sur un NAS : par SSH) :

```sh
docker compose stop application
docker compose run --rm -it application restaurer /sauvegardes/NOM_DE_LA_SAUVEGARDE.sauvegarde
docker compose up -d
```

La commande demande la phrase secrète, relit tout le fichier, puis demande confirmation. Une base qui contient
déjà des données n'est remplacée qu'avec `--remplacer` ajouté à la fin, et en tapant `REMPLACER`.
Si la clé de chiffrement de la sauvegarde est différente, elle propose de la reprendre dans `config/app/simplyasso.env`.

## Arrêter ou désinstaller

- Arrêter le projet (ou `docker compose down`) : **les données sont gardées**.
- Supprimer le projet ne supprime pas les données : elles restent dans le dossier de l'installation.
- Supprimer le dossier `donnees` **efface définitivement la base et les documents**. À ne faire qu'avec une
  sauvegarde récente, sa phrase secrète et la clé de chiffrement en lieu sûr.
- Windows avec `compose.override.yaml` : la base est dans un volume de Docker Desktop, pas dans `donnees`.
  `docker compose down -v`, tapé dans le dossier, l'efface définitivement (mêmes précautions).
