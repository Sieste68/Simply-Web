#!/bin/sh
# Point d'entrée du conteneur Simply Asso Web.
#   preparation : crée les réglages au premier démarrage (mot de passe de la base, clé de chiffrement)
#                 « preparation veille » : reste ensuite en marche, « sain » une fois les réglages prêts
#   serveur     : applique les migrations puis démarre le serveur (par défaut)
#   restaurer   : restaure une sauvegarde (serveur arrêté) : restaurer /sauvegardes/<fichier>
set -eu

CONFIG=/config
FICHIER_APP=$CONFIG/app/simplyasso.env
MOT_DE_PASSE_BASE=$CONFIG/base/mot-de-passe
# Prise (socket Unix) de PostgreSQL partagée avec la base (compose 0.3.3 et suivants) : aucun trafic
# réseau entre les conteneurs, donc rien que le pare-feu d'un NAS puisse bloquer
PRISE=/prise
# Marque lue par le test de santé de « preparation veille »
PRET=/tmp/simplyasso-pret
# Utilisateur « postgres » de l'image officielle postgres (Debian)
UID_POSTGRES=999

aleatoire() {
  node -e "process.stdout.write(require('node:crypto').randomBytes($1).toString('$2'))"
}

# Vrai si le dossier existe et contient au moins un élément
non_vide() {
  [ -d "$1" ] && [ -n "$(ls -A "$1" 2>/dev/null)" ]
}

# Des données existent sans leurs réglages (dossier config perdu ou remplacé) : en créer de nouveaux
# rendrait la base inaccessible ou les données chiffrées illisibles. Arrêt, sans rien toucher.
refuser_sans_reglages() {
  echo "ARRÊT : il manque $1, alors que des données existent déjà dans « donnees »." >&2
  echo "Remettez le dossier « config » d'origine (copie mise en lieu sûr) dans le dossier de l'installation, puis relancez." >&2
  echo "Rien n'a été modifié." >&2
  exit 1
}

preparation() {
  if non_vide /donnees/base && [ ! -s "$MOT_DE_PASSE_BASE" ]; then
    refuser_sans_reglages "le mot de passe de la base (config/base/mot-de-passe)"
  fi
  if { non_vide /donnees/base || non_vide /donnees/fichiers; } && ! grep -q '^CLE_CHIFFREMENT=.' "$FICHIER_APP" 2>/dev/null; then
    refuser_sans_reglages "la clé de chiffrement (config/app/simplyasso.env)"
  fi

  mkdir -p "$CONFIG/app" "$CONFIG/base"

  if [ ! -s "$MOT_DE_PASSE_BASE" ]; then
    aleatoire 24 hex > "$MOT_DE_PASSE_BASE"
    echo "Mot de passe de la base créé."
  fi
  # Lu par la base seule
  chown -R "$UID_POSTGRES:$UID_POSTGRES" "$CONFIG/base"
  chmod 700 "$CONFIG/base"
  chmod 600 "$MOT_DE_PASSE_BASE"

  if ! grep -q '^CLE_CHIFFREMENT=.' "$FICHIER_APP" 2>/dev/null; then
    {
      echo "# Réglages de Simply Asso Web (une ligne NOM=valeur, sans espaces ni guillemets)."
      echo "# CLE_CHIFFREMENT : à copier en lieu sûr, hors du NAS. Perdue, les RIB, le mot de passe"
      echo "# de la messagerie et la clé des sceaux sont illisibles, même dans les sauvegardes."
      echo "CLE_CHIFFREMENT=$(aleatoire 32 base64)"
    } >> "$FICHIER_APP"
    echo "IMPORTANT : clé de chiffrement créée dans config/app/simplyasso.env. Copiez ce fichier en lieu sûr."
  fi
  chown -R node:node "$CONFIG/app"
  chmod 700 "$CONFIG/app"
  chmod 600 "$FICHIER_APP"

  mkdir -p /donnees/fichiers /donnees/base /sauvegardes
  # Après chaque chown, un chmod : sur un NAS Synology, un dossier créé avec File Station porte des droits
  # (ACL) qui ignorent l'utilisateur du serveur ; chmod les remplace par des droits Linux simples.
  chown node:node /donnees /donnees/fichiers
  chmod 755 /donnees
  chmod 700 /donnees/fichiers
  # Base : lue par PostgreSQL seul (sous-dossier par version créé par l'image postgres)
  chown "$UID_POSTGRES:$UID_POSTGRES" /donnees/base
  chmod 700 /donnees/base
  # Un partage réseau monté peut refuser ces changements : il doit alors être accessible en écriture
  if chown node:node /sauvegardes 2>/dev/null; then
    chmod 700 /sauvegardes 2>/dev/null || true
  else
    echo "Dossier des sauvegardes : propriétaire inchangé (partage réseau ?)."
  fi

  # Le serveur doit pouvoir écrire là où il range ses fichiers : vérifié sous son propre utilisateur
  for dossier in /donnees /donnees/fichiers /sauvegardes "$CONFIG/app"; do
    if ! setpriv --reuid=node --regid=node --init-groups sh -c 'f="$1/.essai-ecriture-$$"; : > "$f" && rm -f "$f"' essai "$dossier" 2>/dev/null; then
      echo "ATTENTION : Simply Asso Web ne peut pas écrire dans « ${dossier#/} » (droits du dossier sur le disque ou le NAS)." >&2
      echo "  Conséquence : $(consequence "$dossier")" >&2
    fi
  done
  echo "Préparation terminée."
}

# Ce qui ne marchera pas si le serveur ne peut pas écrire dans ce dossier
consequence() {
  case "$1" in
    /sauvegardes) echo "sauvegardes automatiques, « Sauvegarder maintenant » et envoi d'une sauvegarde pour la restaurer impossibles." ;;
    /donnees/fichiers) echo "photos, documents et PDF (factures, reçus) impossibles à enregistrer." ;;
    /donnees) echo "restauration d'une sauvegarde impossible." ;;
    *) echo "restauration d'une sauvegarde d'une autre installation impossible (clé de chiffrement non remplaçable)." ;;
  esac
}

environnement() {
  if [ ! -r "$MOT_DE_PASSE_BASE" ] || [ ! -r "$FICHIER_APP" ]; then
    echo "Réglages absents : le service « preparation » doit s'exécuter avant (docker compose up)." >&2
    exit 1
  fi
  set -a
  # shellcheck disable=SC1090
  . "$FICHIER_APP"
  set +a
  if [ -d "$PRISE" ]; then
    DATABASE_URL="postgresql://simplyasso:$(cat "$MOT_DE_PASSE_BASE")@localhost/simplyasso?host=$PRISE"
  else
    # Ancien compose (avant 0.3.3) : par le réseau Docker
    DATABASE_URL="postgresql://simplyasso:$(cat "$MOT_DE_PASSE_BASE")@base:5432/simplyasso"
  fi
  export DATABASE_URL
}

# Attend que la base accepte les connexions réseau (5 minutes au plus ; ATTENTE_BASE_SECONDES pour les essais).
# Au premier démarrage, PostgreSQL crée la base avec un serveur provisoire, sans réseau, puis
# redémarre : son test de santé peut annoncer « prête » trop tôt sur un NAS lent.
attendre_base() {
  essais=0
  limite=$(( $(date +%s) + ${ATTENTE_BASE_SECONDES:-300} ))
  if [ -d "$PRISE" ]; then cible="{\"path\":\"$PRISE/.s.PGSQL.5432\"}"; else cible='{"port":5432,"host":"base"}'; fi
  until node -e '
    const s = require("net").connect(JSON.parse(process.argv[1]));
    s.setTimeout(3000);
    s.on("connect", () => process.exit(0));
    s.on("timeout", () => process.exit(1));
    s.on("error", () => process.exit(1));
  ' "$cible" 2>/dev/null; do
    essais=$((essais + 1))
    # Limite en temps réel : un essai sans réponse dure 3 s de plus que la pause
    if [ "$(date +%s)" -ge "$limite" ]; then
      echo "ARRÊT : la base ne répond pas après ${ATTENTE_BASE_SECONDES:-300} secondes (journal du conteneur « base », pare-feu du NAS)." >&2
      exit 1
    fi
    [ "$essais" -eq 1 ] && echo "En attente de la base…"
    sleep 2
  done
  [ "$essais" -gt 0 ] && echo "Base prête."
  return 0
}

# Commande lancée sous l'utilisateur « node », jamais en root
en_node() {
  exec setpriv --reuid=node --regid=node --init-groups -- "$@"
}

cd /app
action=${1:-serveur}
[ $# -gt 0 ] && shift

case "$action" in
  preparation)
    if [ "${1:-}" = veille ]; then
      # Reste en marche (Container Manager n'affiche plus d'avertissement) ; « sain » seulement si
      # les réglages sont prêts : sinon (ARRÊT), la base et l'application ne démarrent pas.
      rm -f "$PRET"
      # Processus à part : « set -e » y reste actif (il ne l'est pas dans la condition d'un « if »)
      if sh "$0" preparation; then : > "$PRET"; fi
      trap 'exit 0' TERM INT
      sleep infinity &
      wait
    else
      preparation
    fi
    ;;
  serveur)
    environnement
    attendre_base
    en_node sh -c './node_modules/.bin/prisma migrate deploy --config prisma.config.mjs && exec node dist/main.js'
    ;;
  restaurer)
    environnement
    attendre_base
    en_node sh -c './node_modules/.bin/prisma migrate deploy --config prisma.config.mjs && exec node dist/sauvegardes/restaurer.js "$@"' restaurer "$@"
    ;;
  *)
    exec "$action" "$@"
    ;;
esac
