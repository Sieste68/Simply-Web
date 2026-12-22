#!/bin/sh
# Construit l'image pour la plateforme de cette machine, sans rien publier (essais).
#   sh docker/construire.sh [étiquette]      (étiquette par défaut : essai)
set -eu
cd "$(dirname "$0")/.."
ETIQUETTE=${1:-essai}
docker build --build-arg VERSION="$ETIQUETTE" -t "ghcr.io/sieste68/simply-asso-web:$ETIQUETTE" .
echo "Image construite : ghcr.io/sieste68/simply-asso-web:$ETIQUETTE"
