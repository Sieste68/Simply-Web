#!/usr/bin/env bash
# Compile le serveur dans $TRAVAIL/serveur/dist (backend/dist n'est pas touché).
# À lancer avant chaque parcours navigateur : le parcours utilise ce serveur compilé.
source "$(dirname "$0")/commun.sh"
B="$RACINE/backend"; C="$TRAVAIL/serveur"
mkdir -p "$C" && ln -sfn "$B/node_modules" "$C/node_modules" && cp "$B/package.json" "$C/"
cd "$B" && npx --no-install tsc -p tsconfig.build.json --outDir "$C/dist" --incremental --tsBuildInfoFile "$C/info"
echo "build=$?"
