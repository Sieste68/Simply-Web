#!/usr/bin/env bash
# Refait les copies d'écran du guide d'utilisation (base fictive) et les range dans frontend/guide/images.
# Usage : bash ../compiler.sh puis bash captures-guide.sh
set -u
source "$(dirname "$0")/../commun.sh"
ICI="$(cd "$(dirname "$0")" && pwd)"
bash "$ICI/lancer.sh" captures-guide.mjs || { echo "Captures non faites : voir ci-dessus" >&2; exit 1; }
mkdir -p "$RACINE/frontend/guide/images"
cp "$TRAVAIL/parcours/vues/guide/"*.png "$RACINE/frontend/guide/images/"
echo "Copies d'écran rangées dans frontend/guide/images ($(ls "$TRAVAIL/parcours/vues/guide" | wc -l | tr -d ' ') fichiers)"
