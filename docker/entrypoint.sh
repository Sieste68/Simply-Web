#!/bin/sh
# Point d'entrée du conteneur Simply Asso Web.
#   preparation : crée les réglages au premier démarrage (mot de passe de la base, clé de chiffrement)
#   serveur     : applique les migrations puis démarre le serveur (par défaut)
#   restaurer   : restaure une sauvegarde (serveur arrêté) : restaurer /sauvegardes/<fichier>
set -eu

CONFIG=/config
FICHIER_APP=$CONFIG/app/simplyasso.env
MOT_DE_PASSE_BASE=$CONFIG/base/mot-de-passe
# Utilisateur « postgres » de l'image officielle postgres (Debian)
UID_POSTGRES=999

aleatoire() {
  node -e "process.stdout.write(require('node:crypto').randomBytes($1).toString('$2'))"
}

preparation() {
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

  mkdir -p /donnees/fichiers /sauvegardes
  chown node:node /donnees /donnees/fichiers
  # Un partage réseau monté peut refuser le changement de propriétaire : il doit alors être accessible en écriture
  chown node:node /sauvegardes 2>/dev/null || echo "Dossier des sauvegardes : propriétaire inchangé (partage réseau ?)."
  echo "Préparation terminée."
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
  DATABASE_URL="postgresql://simplyasso:$(cat "$MOT_DE_PASSE_BASE")@base:5432/simplyasso"
  export DATABASE_URL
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
    preparation
    ;;
  serveur)
    environnement
    en_node sh -c './node_modules/.bin/prisma migrate deploy --config prisma.config.mjs && exec node dist/main.js'
    ;;
  restaurer)
    environnement
    en_node sh -c './node_modules/.bin/prisma migrate deploy --config prisma.config.mjs && exec node dist/sauvegardes/restaurer.js "$@"' restaurer "$@"
    ;;
  *)
    exec "$action" "$@"
    ;;
esac
