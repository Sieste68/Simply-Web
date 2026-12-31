#!/usr/bin/env bash
# Parcours navigateur (Playwright) sur une installation jetable :
#   PostgreSQL dans Docker (port 55440), serveur compilé par ../compiler.sh (port 34872),
#   copie de l'interface servie par Vite (port 5199 ; le Vite habituel sur 5173 n'est pas dérangé).
# Clé de chiffrement tirée au hasard, fichiers et sauvegardes dans un dossier jetable.
# Usage : bash lancer.sh cloture.mjs [VARIABLE=valeur ...]   (ex. SIMPLYASSO_VERSION=9.9.9 pour autre-version.mjs)
# Captures d'écran : $TRAVAIL/parcours/vues. Un seul parcours à la fois (ports fixes).
set -u
source "$(dirname "$0")/../commun.sh"
ICI="$(cd "$(dirname "$0")" && pwd)"; SCRIPT="${1:?script .mjs}"; shift
B="$RACINE/backend"; S="$RACINE/frontend"; W="$TRAVAIL/parcours"; F="$TRAVAIL/interface"
[ -f "$TRAVAIL/serveur/dist/main.js" ] || { echo "Lancer d'abord : bash $ICI/../compiler.sh" >&2; exit 1; }
[ -d "$ICI/node_modules/playwright" ] || { echo "Installer d'abord Playwright : (cd $ICI && npm install && npx playwright install chromium)" >&2; exit 1; }
# Copie de l'interface (node_modules cloné une fois, sources recopiées à chaque fois)
mkdir -p "$F"
[ -d "$F/node_modules/dayjs" ] || cp -cR "$S/node_modules" "$F/" 2>/dev/null || cp -R "$S/node_modules" "$F/"
cp -R "$S/src" "$S/index.html" "$S/package.json" "$S/tsconfig.json" "$S/vite.config.ts" "$F/"
# Guide d'utilisation construit dans la copie (servi par Vite sous /guide/)
rm -rf "$F/public" && node "$S/guide/construire.mjs" --sortie "$F/public/guide" >/dev/null
# Édition complète du guide, servie par le serveur aux administrateurs (/api/guide-complet/)
node "$S/guide/construire.mjs" --complet --sortie "$W.guide-complet" >/dev/null
# Dossier de travail neuf : fichiers, sauvegardes, captures ; le script tourne dedans
rm -rf "$W" && mkdir -p "$W/fichiers" "$W/sauvegardes" "$W/vues"
ln -s "$ICI/node_modules" "$W/node_modules"
cp "$ICI/$SCRIPT" "$W/"
[ -f "$ICI/${SCRIPT%.mjs}.avant.sh" ] && (cd "$W" && bash "$ICI/${SCRIPT%.mjs}.avant.sh")
docker run -d --rm --name simplyweb-nav-jetable -e POSTGRES_PASSWORD=jetable -e POSTGRES_DB=simplyweb_test -p 127.0.0.1:55440:5432 postgres:18 >/dev/null || exit 1
P1=; P2=
trap 'kill $P1 $P2 2>/dev/null; docker stop simplyweb-nav-jetable >/dev/null' EXIT
export DATABASE_URL=postgresql://postgres:jetable@127.0.0.1:55440/simplyweb_test
for i in $(seq 200); do docker exec simplyweb-nav-jetable pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 0.2; done
(cd "$B" && npx --no-install prisma migrate deploy | tail -1)
(cd "$B" && exec env DOSSIER_FICHIERS="$W/fichiers" DOSSIER_SAUVEGARDES="$W/sauvegardes" CLE_CHIFFREMENT="$(openssl rand -base64 32)" DOSSIER_GUIDE_COMPLET="$W.guide-complet" PORT=34872 "$@" node "$TRAVAIL/serveur/dist/main.js") > "$W/serveur.log" 2>&1 & P1=$!
(cd "$F" && SERVEUR_API=http://localhost:34872 exec node node_modules/vite/bin/vite.js --port 5199 --strictPort) > "$W/vite.log" 2>&1 & P2=$!
for i in $(seq 150); do curl -sf -o /dev/null localhost:5199/api/premier-utilisateur && break; sleep 0.1; done
(cd "$W" && node "$SCRIPT") 2>&1 | tee "$W/sortie.log"; code=${PIPESTATUS[0]}
# Un échec affiché compte, même si le script s'est terminé normalement
[ "$code" = 0 ] && grep -qE '^(ECHEC|ARRET)' "$W/sortie.log" && code=1
grep -E "ERROR|WARN" "$W/serveur.log" | head
echo "parcours=$code (captures : $W/vues)"
exit $code
