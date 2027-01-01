#!/bin/sh
# Simply Asso Web : mise à jour en une fois (NAS Synology ou QNAP, Mac, serveur Linux).
#
# Télécharge la nouvelle version, puis recrée les conteneurs avec elle. Les données (dossiers config, donnees et
# sauvegardes) ne sont jamais touchées : rien n'est supprimé. La base est mise à jour au démarrage, comme d'habitude.
# Sur un Synology, il télécharge seulement : ensuite, dans Container Manager, Action « Arrêter », « Nettoyer », puis
# « Créer » (des conteneurs recréés en dehors de Container Manager ne peuvent plus y être arrêtés ni suivis ; « Arrêter »
# puis « Démarrer » relance l'ancienne version).
#
# Utilisation :
#   - Synology : tâche planifiée DSM (voir le guide d'installation, « Mettre à jour »), commande
#       sh /volume1/simplyasso/mettre-a-jour.sh
#   - Mac ou Linux : dans un terminal,  sh mettre-a-jour.sh
#
# Réglages : modifiables ci-dessous, ou en paramètres (ils l'emportent), par exemple :
#   sh mettre-a-jour.sh --dossier /volume1/simplyasso --projet simplyasso
#
# Sans version demandée, le script installe la dernière version publiée de la série en cours (par exemple 0.x).
# Si une nouvelle série est publiée (par exemple 1.0.0), il demande d'abord la confirmation ; dans une tâche planifiée,
# où personne ne peut répondre, il s'arrête sans rien modifier : relancez-le avec --majeure pour accepter.
set -u

# ---- Réglages -------------------------------------------------------------------------------------------------
# Dossier de l'installation (celui qui contient le fichier compose et les dossiers config, donnees, sauvegardes).
# Vide : le dossier où se trouve ce script.
DOSSIER=""
# Nom du projet, exactement celui donné dans Container Manager (Synology) ou Container Station (QNAP).
# Vide : le nom que Docker choisit lui-même (celui du dossier, en minuscules), comme « docker compose » sans option.
PROJET=""
# Version à installer : vide = la dernière de la série en cours (nouvelle série : voir MAJEURE).
# Exemple pour rester sur une version précise : VERSION_VOULUE="0.9.19"
VERSION_VOULUE=""
# Passer à une nouvelle série (changement du premier chiffre, par exemple de 0.x à 1.x) sans rien demander (oui ou non).
MAJEURE="non"
# Effacer les anciennes images devenues inutiles, pour libérer de la place sur le disque (oui ou non).
NETTOYER="non"
# Télécharger seulement, sans redémarrer (oui, non, ou auto : oui sur un Synology).
TELECHARGER_SEULEMENT="auto"
# ---------------------------------------------------------------------------------------------------------------

while [ $# -gt 0 ]; do
  case "$1" in
    --dossier) DOSSIER="${2:-}"; shift 2 ;;
    --projet) PROJET="${2:-}"; shift 2 ;;
    --version) VERSION_VOULUE="${2:-}"; shift 2 ;;
    --nettoyer) NETTOYER="oui"; shift ;;
    --majeure) MAJEURE="oui"; shift ;;
    --telecharger-seulement) TELECHARGER_SEULEMENT="oui"; shift ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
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
DEPOT="sieste68/simply-asso-web"
if [ "$TELECHARGER_SEULEMENT" = "auto" ]; then
  if [ -f /etc/synoinfo.conf ]; then TELECHARGER_SEULEMENT="oui"; else TELECHARGER_SEULEMENT="non"; fi
fi

# Dernière version publiée (x.y.z) d'après le registre public ; rien si le registre est injoignable
derniere_publiee() {
  command -v curl >/dev/null 2>&1 || return 0
  jeton="$(curl -fsS --max-time 20 "https://ghcr.io/token?scope=repository:$DEPOT:pull" 2>/dev/null |
    sed -n 's/.*"token":"\([^"]*\)".*/\1/p')"
  [ -n "$jeton" ] || return 0
  curl -fsS --max-time 20 -H "Authorization: Bearer $jeton" "https://ghcr.io/v2/$DEPOT/tags/list?n=1000" 2>/dev/null |
    tr ',[]' '\n\n\n' | sed -n 's/^ *"\([0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\)" *$/\1/p' |
    awk -F. '{ print $1, $2, $3, $0 }' | sort -n -k1,1 -k2,2 -k3,3 | tail -n 1 | cut -d' ' -f4
}

# Garde la série choisie dans le fichier .env du dossier : Container Manager la relit s'il relance le projet
ecrire_env() {
  if [ -f .env ] && grep -q '^VERSION=' .env; then
    sed "s/^VERSION=.*/VERSION=$1/" .env >.env.tmp && cat .env.tmp >.env && rm -f .env.tmp
  else
    [ -s .env ] && [ -n "$(tail -c 1 .env)" ] && echo >>.env
    echo "VERSION=$1" >>.env
  fi
}

# Version : la variable VERSION, lue par le fichier compose (${VERSION:-0}), l'emporte sur le fichier .env
version_env="$(sed -n 's/^VERSION=//p' .env 2>/dev/null | tail -n 1 | tr -d '\r" ')"
nouvelle_serie=""
if [ -n "$VERSION_VOULUE" ]; then
  choix="$VERSION_VOULUE"
elif [ -n "$version_env" ] && ! echo "$version_env" | grep -q '^[0-9][0-9]*$'; then
  # Version précise fixée dans .env : respectée
  VERSION_VOULUE="$version_env"
  choix="$version_env (fixée dans .env)"
else
  id="$(projet ps -a -q application 2>/dev/null | head -n 1)"
  avant=""
  [ -n "$id" ] && avant="$(docker inspect -f '{{range .Config.Env}}{{println .}}{{end}}' "$id" 2>/dev/null |
    sed -n 's/^SIMPLYASSO_VERSION=//p')"
  if ! echo "$avant" | grep -q '^[0-9][0-9]*\.'; then
    choix="celle du fichier compose"
  else
    serie="${avant%%.*}"
    VERSION_VOULUE="$serie"
    choix="dernière de la série $serie (installée : $avant)"
    derniere="$(derniere_publiee)"
    if [ -z "$derniere" ]; then
      echo "Registre des versions injoignable : mise à jour dans la série $serie."
    elif [ "${derniere%%.*}" -gt "$serie" ]; then
      nouvelle="${derniere%%.*}"
      echo "Nouvelle série publiée : $derniere (installée : $avant)."
      echo "Un changement de série peut modifier le fonctionnement : faites d'abord une sauvegarde (Paramètres, Sauvegardes)."
      if [ "$MAJEURE" = "oui" ]; then
        reponse="oui"
      elif [ -t 0 ]; then
        printf "Passer à la version %s ? (oui/non) " "$derniere"
        read -r reponse || reponse=""
      else
        arret "nouvelle série $nouvelle disponible ($derniere). Pour la télécharger, relancez avec --majeure (ou réglage MAJEURE=\"oui\")."
      fi
      case "$reponse" in
        [oO] | [oO][uU][iI] | [yY] | [yY][eE][sS])
          VERSION_VOULUE="$nouvelle"
          nouvelle_serie="$nouvelle"
          choix="dernière de la série $nouvelle ($derniere, installée : $avant)"
          ;;
        *) echo "Série $serie gardée." ;;
      esac
    fi
  fi
fi
[ -n "$VERSION_VOULUE" ] && VERSION="$VERSION_VOULUE" && export VERSION

echo "Simply Asso Web : mise à jour"
echo "  dossier : $DOSSIER (fichier $trouve)"
echo "  projet  : ${PROJET:-nom choisi par Docker}"
echo "  version : $choix"
echo "  début   : $(date '+%d/%m/%Y %H:%M:%S')"

if [ "$TELECHARGER_SEULEMENT" = "oui" ]; then
  echo "1/1 Téléchargement de la nouvelle version…"
  projet pull || arret "le téléchargement a échoué (connexion Internet ? pare-feu du NAS ?)."
  image="$(projet config --images 2>/dev/null | grep "$DEPOT" | head -n 1)"
  telechargee=""
  [ -n "$image" ] && telechargee="$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.version"}}' "$image" 2>/dev/null)"
  if [ -n "$telechargee" ] && [ "$telechargee" = "${avant:-}" ]; then
    echo "Déjà à jour : Simply Asso Web $telechargee est installé. Rien à faire ($(date '+%d/%m/%Y %H:%M:%S'))."
    exit 0
  fi
  echo "Téléchargé : Simply Asso Web ${telechargee:-?} ($(date '+%d/%m/%Y %H:%M:%S')). Rien n'a encore été redémarré."
  if [ -n "$nouvelle_serie" ]; then
    echo "Nouvelle série : dans Container Manager, Projet, ${PROJET:-le projet}, arrêtez le projet, puis dans sa configuration"
    echo "(fichier compose du projet), remplacez « \${VERSION:-${serie:-0}} » par « \${VERSION:-$nouvelle_serie} », enregistrez, puis Action, « Nettoyer » et « Créer »."
  else
    echo "Pour démarrer la nouvelle version : Container Manager, Projet, ${PROJET:-le projet}, Action, « Arrêter »,"
    echo "puis Action, « Nettoyer » (conteneurs supprimés, données gardées), puis Action, « Créer ». (« Démarrer » relancerait l'ancienne version.)"
  fi
  echo "Sur les ordinateurs où Simply Asso Web était ouvert, cliquez ensuite « Recharger » dans l'avis « Nouvelle version installée »."
  exit 0
fi

echo "1/3 Téléchargement de la nouvelle version…"
projet pull || arret "le téléchargement a échoué (connexion Internet ? pare-feu du NAS ?)."

echo "2/3 Redémarrage avec la nouvelle version (les données sont gardées)…"
# Pas de « down » : « up -d » ne recrée que les conteneurs dont l'image a changé
if ! projet up -d; then
  echo "ARRÊT : le redémarrage a échoué. Journal des dernières lignes :" >&2
  projet logs --tail 30 >&2 2>/dev/null
  exit 1
fi
if [ -n "$nouvelle_serie" ]; then
  ecrire_env "$nouvelle_serie" && echo "Série $nouvelle_serie notée dans $DOSSIER/.env (VERSION=$nouvelle_serie)."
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
