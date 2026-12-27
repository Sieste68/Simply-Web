#!/bin/sh
# Paquet du guide d'utilisation pour le site de QualiSoft : version publique (sans les pages « interne », avec
# la page Installation et les fichiers compose à télécharger),
# pages HTML autonomes, liens relatifs, aucun script. Le contenu du zip se dépose tel quel dans un dossier du site.
#   sh outils/guide/site.sh          → version de la dernière étiquette vX.Y.Z
#   sh outils/guide/site.sh 0.9.2    → version donnée
# Résultat : dist/guide-simply-asso-web-X.Y.Z.zip (dossier dist ignoré par Git).
set -eu
RACINE=$(cd "$(dirname "$0")/../.." && pwd)
VERSION=${1:-$(git -C "$RACINE" describe --tags --abbrev=0 --match 'v[0-9]*' | sed 's/^v//')}
TRAVAIL=$(mktemp -d)
trap 'rm -rf "$TRAVAIL"' EXIT
VITE_VERSION="$VERSION" node "$RACINE/frontend/guide/construire.mjs" --site --sortie "$TRAVAIL/guide"
mkdir -p "$RACINE/dist"
ZIP="$RACINE/dist/guide-simply-asso-web-$VERSION.zip"
rm -f "$ZIP"
# Sans les fichiers propres au Mac (.DS_Store)
(cd "$TRAVAIL" && zip -qr -X "$ZIP" guide -x '*.DS_Store')
echo "Paquet : $ZIP ($(unzip -Z1 "$ZIP" | grep -c '\.html$') pages, $(du -h "$ZIP" | cut -f1))"
