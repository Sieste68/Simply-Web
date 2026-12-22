# Installer Simply Asso Web avec Docker

Simply Asso Web s'installe sur un NAS (Synology, QNAP), un ordinateur (Windows, Mac) ou un serveur Linux.
L'association garde ses données chez elle : rien n'est hébergé par l'éditeur.

## Ce qu'il faut

- **Docker** : Container Manager (Synology, DSM 7.2 ou plus récent), Container Station (QNAP),
  Docker Desktop (Windows, Mac) ou Docker Engine avec `docker compose` (Linux).
- Un appareil à processeur **Intel/AMD (64 bits) ou ARM 64 bits**, avec au moins 2 Go de mémoire.
- L'**identifiant** et le **jeton d'accès** fournis avec la licence (accès au registre des images).
- Le fichier **`compose.yaml`** fourni.

## 1. Préparer le dossier

Créez un dossier réservé à Simply Asso Web, par exemple `/volume1/docker/simplyasso` sur un NAS Synology,
et placez-y `compose.yaml`. Au premier démarrage, il recevra :

| Dossier | Contenu |
|---|---|
| `config/` | réglages, mot de passe de la base et **clé de chiffrement** |
| `sauvegardes/` | sauvegardes chiffrées automatiques (une par jour au plus, si les données ont changé) |

La base de données et les documents (photos, PDF) sont gardés par Docker dans deux volumes (`base`, `donnees`).

Pour changer le port (8080) ou mettre les sauvegardes dans un dossier partagé, copiez `.env.exemple`
en `.env` à côté de `compose.yaml` et modifiez-le.

## 2. Donner accès au registre des images

Les images sont sur le registre privé `ghcr.io`. Il faut s'y connecter une fois, avec l'identifiant et le jeton fournis :

- **Synology** (Container Manager) : Registre, Paramètres, Ajouter ; adresse `https://ghcr.io`, identifiant et jeton (comme mot de passe).
- **QNAP** (Container Station) : Paramètres, Registre, Ajouter ; mêmes informations.
- **Windows, Mac, Linux** : dans un terminal, `docker login ghcr.io` (le jeton sert de mot de passe).

## 3. Démarrer

- **Synology** : Container Manager, Projet, Créer ; nom `simplyasso`, chemin = le dossier préparé,
  source « Utiliser le compose.yaml existant » ; puis Suivant jusqu'à Terminé.
- **QNAP** : Container Station, Applications, Créer ; collez le contenu de `compose.yaml`.
- **Windows, Mac, Linux** : dans le dossier, `docker compose up -d`.

Le premier démarrage télécharge les images (quelques minutes). Le service `preparation` s'exécute puis s'arrête :
c'est normal. Les services `base` et `application` restent démarrés.

## 4. Mettre la clé de chiffrement en lieu sûr (indispensable)

Le fichier **`config/app/simplyasso.env`** contient la clé de chiffrement (`CLE_CHIFFREMENT`) des RIB, du mot de
passe de la messagerie et des sceaux. **Copiez-le hors de l'appareil** (clé USB rangée, coffre-fort de mots de
passe). Perdue, ces données sont illisibles, même dans les sauvegardes. Ne l'envoyez jamais par e-mail.

## 5. Ouvrir Simply Asso Web

- **Sur l'ordinateur où il est installé** : <http://localhost:8080>. Créez le premier utilisateur.
- **Depuis d'autres postes** : passez par le relais HTTPS (étape 6). Simply Asso Web n'est pas joignable
  directement depuis le réseau : le mot de passe ne circule jamais en clair.

## 6. Accès depuis les autres postes : relais HTTPS du NAS

Le relais (« proxy inversé ») du NAS reçoit les connexions chiffrées et les transmet à Simply Asso Web.
Il faut un nom (par exemple `simplyasso.mon-association.fr`, ou un nom fourni par le service DDNS du NAS)
et un certificat (Let's Encrypt, gratuit, proposé par le NAS).

- **Synology** : Panneau de configuration, Portail de connexion, Avancé, Proxy inversé, Créer.
  Source : protocole HTTPS, nom d'hôte choisi, port 443. Destination : protocole HTTP, `localhost`, port 8080.
  Puis Sécurité, Certificat : obtenir un certificat Let's Encrypt pour ce nom et l'attribuer au relais.
- **QNAP** : Panneau de configuration, Applications, Serveur Web, Proxy inverse ; mêmes règles
  (source HTTPS sur le nom choisi, destination `http://localhost:8080`).

Les menus peuvent varier selon la version du système du NAS.

## 7. Sauvegardes

Dans Simply Asso Web, Paramètres, Sauvegardes : choisissez la **phrase secrète** (notez-la : sans elle, les
sauvegardes sont illisibles). Les sauvegardes automatiques arrivent ensuite dans `sauvegardes/`.
Gardez-en aussi une copie ailleurs que sur l'appareil (bouton « Télécharger », ou dossier partagé sauvegardé par le NAS).

## 8. Mettre à jour

- **Windows, Mac, Linux** : dans le dossier, `docker compose pull` puis `docker compose up -d`.
- **Synology** : Container Manager, Projet, `simplyasso`, Action, Arrêter ; puis Nettoyer et Construire
  (les images récentes sont téléchargées ; les données sont gardées).
- **QNAP** : Container Station, Applications, `simplyasso`, Recréer.

La base est mise à jour automatiquement au démarrage. Faites une sauvegarde avant chaque mise à jour.

## 9. Restaurer une sauvegarde

Dans un terminal ouvert dans le dossier (sur un NAS : par SSH) :

```sh
docker compose stop application
docker compose run --rm -it application restaurer /sauvegardes/NOM_DE_LA_SAUVEGARDE.sauvegarde
docker compose up -d
```

La commande demande la phrase secrète, relit tout le fichier, puis demande confirmation. Une base qui contient
déjà des données n'est remplacée qu'avec `--remplacer` ajouté à la fin, et en tapant `REMPLACER`.
Si la clé de chiffrement de la sauvegarde est différente, elle propose de la reprendre dans `config/app/simplyasso.env`.

## 10. Arrêter ou désinstaller

- `docker compose down` arrête Simply Asso Web ; **les données sont gardées**.
- `docker compose down -v` **efface définitivement la base et les documents**. À ne faire qu'avec une sauvegarde récente
  et la clé de chiffrement en lieu sûr.
