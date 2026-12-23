# Installer Simply Asso Web

Simply Asso Web s'installe sur un NAS (Synology, QNAP), un ordinateur (Windows, Mac) ou un serveur Linux.
L'association garde ses données chez elle : rien n'est hébergé par l'éditeur.

Il faut seulement le fichier **`compose.yaml`** fourni. Aucun identifiant, aucun mot de passe à inventer :
les secrets sont créés automatiquement au premier démarrage.

Comptez 15 minutes pour un NAS Synology, la première fois.

---

## Sur un NAS Synology (DSM 7.2 ou plus récent)

### 1. Installer Container Manager

Ouvrez le **Centre de paquets**, cherchez **Container Manager** et cliquez sur **Installer**.
Cela crée aussi le dossier partagé `docker`.

### 2. Créer le dossier de Simply Asso Web

Ouvrez **File Station**, entrez dans le dossier partagé `docker`, puis **Créer**, **Créer un dossier** :
nommez-le `simplyasso`.

Entrez dans ce dossier `simplyasso` et créez-y de la même façon **deux sous-dossiers** :

- `config`
- `sauvegardes`

Ils sont indispensables : sans eux, le démarrage échoue avec le message « Bind mount failed … does not exist ».
Ne créez rien à l'intérieur : Simply Asso Web le fait lui-même au premier démarrage.

### 3. Lancer Simply Asso Web

1. Ouvrez **Container Manager**, menu **Projet**, bouton **Créer**.
2. **Nom du projet** : `simplyasso`.
3. **Chemin** : choisissez le dossier `docker/simplyasso` créé à l'étape 2.
4. **Source** : choisissez de **créer** le fichier docker-compose.yml. Une zone de texte s'ouvre :
   collez-y tout le contenu du fichier `compose.yaml` fourni.
5. **Suivant**. À l'écran du portail Web Station : ne cochez rien, **Suivant**.
6. **Terminé**.

Le premier démarrage télécharge le logiciel (quelques minutes). Dans le projet, le conteneur `preparation`
s'arrête au bout de quelques secondes : **c'est normal**. Les conteneurs `base` et `application` restent en marche.

### 4. Mettre la clé de chiffrement en lieu sûr (indispensable)

Dans **File Station**, dossier `docker/simplyasso/config/app`, sélectionnez le fichier **`simplyasso.env`**
et cliquez sur **Télécharger**.

Ce fichier contient la clé qui chiffre les RIB, le mot de passe de la messagerie et les sceaux.
**Rangez-le hors du NAS** : clé USB rangée, ou coffre-fort de mots de passe. Si elle est perdue, ces données
sont illisibles, même dans les sauvegardes. Ne l'envoyez jamais par e-mail.

### 5. Ouvrir Simply Asso Web depuis les ordinateurs de l'association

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

Ajoutez la page aux favoris, puis **créez le premier utilisateur**.

> **Sans avertissement, et depuis l'extérieur** : il faut un nom (par exemple fourni gratuitement par
> Synology : Panneau de configuration, Accès externe, DDNS) et un certificat Let's Encrypt (Panneau de
> configuration, Sécurité, Certificat). Le relais utilise alors ce nom comme nom d'hôte source, et le
> certificat lui est attribué (Sécurité, Certificat, Paramètres). L'accès depuis Internet suppose d'ouvrir
> un port sur la box : faites-vous aider par une personne compétente.

### 6. Choisir la phrase secrète des sauvegardes

Dans Simply Asso Web : **Paramètres**, **Sauvegardes**. Choisissez une **phrase secrète** et notez-la avec
la clé de l'étape 4 : sans elle, les sauvegardes sont illisibles. Les sauvegardes automatiques arrivent
ensuite dans `docker/simplyasso/sauvegardes` (une par jour au plus, si les données ont changé).
Gardez-en aussi une copie ailleurs que sur le NAS (bouton « Télécharger », ou Hyper Backup).

### Mettre à jour (Synology)

Faites d'abord une sauvegarde. Puis : **Container Manager**, **Projet**, `simplyasso`, **Action**, **Arrêter** ;
puis **Action**, **Nettoyer** et **Action**, **Construire**. La nouvelle version est téléchargée, les données
sont gardées et la base est mise à jour automatiquement.

---

## Sur un NAS QNAP

1. Installez **Container Station** depuis l'App Center.
2. Container Station, **Applications**, **Créer** : nom `simplyasso`, collez le contenu de `compose.yaml`, **Créer**.
   Si le démarrage échoue avec « does not exist », créez dans le dossier de l'application les sous-dossiers
   `config` et `sauvegardes`, puis relancez.
3. Mettez la clé en lieu sûr comme à l'étape 4 (dossier de l'application, `config/app/simplyasso.env`).
4. Relais HTTPS : **Panneau de configuration**, **Applications**, **Serveur Web**, **Proxy inverse** ;
   mêmes valeurs qu'à l'étape 5 (source HTTPS port 8443, destination `http://localhost:8080`).
5. Mise à jour : Container Station, **Applications**, `simplyasso`, **Recréer**.

Les menus de QNAP changent selon les versions : en cas de doute, demandez de l'aide.

---

## Sur un ordinateur Windows ou Mac (un seul poste)

1. Installez **Docker Desktop** (<https://www.docker.com/products/docker-desktop/>) et lancez-le.
2. Créez un dossier `SimplyAsso` (par exemple dans Documents) et placez-y `compose.yaml`.
3. Ouvrez un terminal dans ce dossier (Windows : clic droit dans le dossier, **Ouvrir dans le terminal** ;
   Mac : application Terminal, tapez `cd ` puis glissez le dossier dans la fenêtre, Entrée) et tapez :

   ```sh
   docker compose up -d
   ```

4. Ouvrez <http://localhost:8080> et créez le premier utilisateur.
5. Mettez en lieu sûr le fichier `config/app/simplyasso.env` du dossier (voir l'étape 4 ci-dessus).

Mise à jour : dans le terminal, `docker compose pull` puis `docker compose up -d`.

## Sur un serveur Linux

Comme pour Windows ou Mac, avec Docker Engine et `docker compose`. Pour l'accès réseau, placez un relais HTTPS
(Caddy, nginx…) devant `http://127.0.0.1:8080`.

---

## Réglages facultatifs

Pour changer le port (8080) ou mettre les sauvegardes dans un autre dossier partagé, copiez `.env.exemple` en
`.env` à côté de `compose.yaml` et modifiez-le. Sans ce fichier, les valeurs par défaut s'appliquent.

La base de données et les documents (photos, PDF) sont gardés par Docker dans deux volumes (`base`, `donnees`).

## Restaurer une sauvegarde

Dans un terminal ouvert dans le dossier (sur un NAS : par SSH) :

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
- `docker compose down -v`, ou supprimer le projet en cochant la suppression des volumes :
  **efface définitivement la base et les documents**. À ne faire qu'avec une sauvegarde récente et la clé
  de chiffrement en lieu sûr.
