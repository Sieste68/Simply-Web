#!/bin/sh
# Simply Asso Web : mise à jour en une fois (NAS Synology ou QNAP, Mac, serveur Linux).
#
# Télécharge la nouvelle version, puis recrée les conteneurs avec elle. Les données (dossiers config, donnees et
# sauvegardes) ne sont jamais touchées : rien n'est supprimé. La base est mise à jour au démarrage, comme d'habitude.
#
# Utilisation :
#   - Synology : tâche planifiée DSM (voir le guide d'installation, « Mettre à jour »), commande
#       sh /volume1/simplyasso/mettre-a-jour.sh
#   - Mac ou Linux : dans un terminal,  sh mettre-a-jour.sh
#
# Réglages : modifiables ci-dessous, ou en paramètres (ils l'emportent), par exemple :
#   sh mettre-a-jour.sh --dossier /volume1/simplyasso --projet simplyasso --version 0
set -u

# ---- Réglages -------------------------------------------------------------------------------------------------
# Dossier de l'installation (celui qui contient le fichier compose et les dossiers config, donnees, sauvegardes).
# Vide : le dossier où se trouve ce script.
DOSSIER=""
# Nom du projet, exactement celui donné dans Container Manager (Synology) ou Container Station (QNAP).
# Vide : le nom que Docker choisit lui-même (celui du dossier, en minuscules), comme « docker compose » sans option.
PROJET=""
# Version à installer : vide = celle du fichier compose (par défaut, la dernière de la série en cours).
# Exemple pour rester sur une version précise : VERSION="0.9.19"
VERSION_VOULUE=""
# Effacer les anciennes images devenues inutiles, pour libérer de la place sur le disque (oui ou non).
NETTOYER="non"
# ---------------------------------------------------------------------------------------------------------------

while [ $# -gt 0 ]; do
  case "$1" in
    --dossier) DOSSIER="${2:-}"; shift 2 ;;
    --projet) PROJET="${2:-}"; shift 2 ;;
    --version) VERSION_VOULUE="${2:-}"; shift 2 ;;
    --nettoyer) NETTOYER="oui"; shift ;;
    -h|--help) sed -n '2,14p' "$0"; exit 0 ;;
    *) echo "Paramètre inconnu : $1 (voir : sh $0 --help)" >&2; exit 2 ;;
  esac
done

# Une tâche planifiée (Synology, QNAP) n'a pas toujours docker dans son chemin de recherche
PATH="$PATH:/usr/local/bin:/usr/bin:/bin:/usr/local/sbin:/usr/sbin:/sbin"
export PATH

arret() {
  echo "ARRÊT : $1" >&2
  echo "Rien n'a été modifié." >&2
  exit 1
}

[ -n "$DOSSIER" ] || DOSSIER="$(cd "$(dirname "$0")" && pwd)"
[ -d "$DOSSIER" ] || arret "le dossier de l'installation « $DOSSIER » n'existe pas (réglage DOSSIER)."
cd "$DOSSIER" || arret "impossible d'ouvrir le dossier « $DOSSIER »."

trouve=""
for f in compose.yaml compose.yml docker-compose.yml docker-compose.yaml; do
  [ -f "$f" ] && trouve="$f" && break
done
[ -n "$trouve" ] || arret "aucun fichier compose dans « $DOSSIER » : ce n'est pas le dossier de l'installation (réglage DOSSIER)."

# Dossier chiffré non ouvert (Synology) : les sous-dossiers manquent. Ne rien démarrer dans ce cas.
for d in config donnees sauvegardes; do
  [ -d "$d" ] || arret "le dossier « $DOSSIER/$d » manque (dossier chiffré non ouvert ?). Ouvrez-le, puis relancez."
done

if docker compose version >/dev/null 2>&1; then
  compose() { docker compose "$@"; }
elif command -v docker-compose >/dev/null 2>&1; then
  compose() { docker-compose "$@"; }
else
  arret "Docker (« docker compose ») est introuvable. Docker Desktop, Container Manager ou Container Station est-il lancé ?"
fi

if [ -n "$PROJET" ]; then
  projet() { compose -p "$PROJET" "$@"; }
else
  projet() { compose "$@"; }
fi
# Version : la variable VERSION, lue par le fichier compose (${VERSION:-0}), l'emporte sur le fichier .env
[ -n "$VERSION_VOULUE" ] && VERSION="$VERSION_VOULUE" && export VERSION

echo "Simply Asso Web : mise à jour"
echo "  dossier : $DOSSIER (fichier $trouve)"
echo "  projet  : ${PROJET:-nom choisi par Docker}"
echo "  version : ${VERSION_VOULUE:-celle du fichier compose}"
echo "  début   : $(date '+%d/%m/%Y %H:%M:%S')"

echo "1/3 Téléchargement de la nouvelle version…"
projet pull || arret "le téléchargement a échoué (connexion Internet ? pare-feu du NAS ?)."

echo "2/3 Redémarrage avec la nouvelle version (les données sont gardées)…"
# Pas de « down » : « up -d » ne recrée que les conteneurs dont l'image a changé
if ! projet up -d; then
  echo "ARRÊT : le redémarrage a échoué. Journal des dernières lignes :" >&2
  projet logs --tail 30 >&2 2>/dev/null
  exit 1
fi

echo "3/3 Attente du démarrage (jusqu'à 5 minutes : la base peut être mise à jour)…"
i=0
etat=""
while [ $i -lt 60 ]; do
  id="$(projet ps -q application 2>/dev/null)"
  [ -n "$id" ] && etat="$(docker inspect -f '{{.State.Health.Status}}' "$id" 2>/dev/null)"
  [ "$etat" = "healthy" ] && break
  i=$((i + 1))
  sleep 5
done

if [ "$etat" != "healthy" ]; then
  echo "ATTENTION : Simply Asso Web ne répond pas encore (état : ${etat:-inconnu})." >&2
  echo "Attendez quelques minutes puis ouvrez-le ; s'il ne répond toujours pas, voici le journal :" >&2
  projet logs --tail 30 application >&2 2>/dev/null
  exit 1
fi

installee="$(projet exec -T application printenv SIMPLYASSO_VERSION 2>/dev/null)"
echo "Terminé : Simply Asso Web ${installee:-?} fonctionne ($(date '+%d/%m/%Y %H:%M:%S'))."

if [ "$NETTOYER" = "oui" ]; then
  echo "Nettoyage des anciennes images…"
  docker image prune -f >/dev/null 2>&1 && echo "Anciennes images effacées."
fi

echo "Sur les ordinateurs où Simply Asso Web était ouvert, cliquez « Recharger » dans l'avis « Nouvelle version installée »."
exit 0
