#!/usr/bin/env bash
# Vérification complète, une ligne par contrôle (0 = bon) :
# ecart = fichiers mal mis en forme (prettier ; 3 fichiers anciens connus), tsc, lint, build (interface),
# unit, e2e (PostgreSQL jetable dans Docker, port 55441 ; aucune base réelle n'est touchée).
source "$(dirname "$0")/commun.sh"
B="$RACINE/backend"; F="$RACINE/frontend"
cd "$B"
e=$(npx --no-install prettier --list-different "src/**/*.ts" "test/**/*.ts" 2>/dev/null | wc -l)
f=$(cd "$F" && npx --no-install prettier --single-quote --list-different "src/**/*.{ts,tsx}" 2>/dev/null | wc -l)
echo "ecart=$((e + f))"
npx --no-install tsc --noEmit -p tsconfig.json; t1=$?
(cd "$F" && npx --no-install tsc -b); echo "tsc=$((t1 + $?))"
npm run lint 2>&1 | grep -E "warning|error" ; echo "lint=${PIPESTATUS[0]}"
(cd "$F" && npm run build >/dev/null 2>&1); echo "build=$?"
npm test 2>&1 | grep -E "^Tests:|●"; echo "unit=${PIPESTATUS[0]}"
docker run -d --rm --name simplyweb-verif -e POSTGRES_PASSWORD=jetable -e POSTGRES_DB=simplyweb_test -p 127.0.0.1:55441:5432 postgres:18 >/dev/null || exit 1
trap 'docker stop simplyweb-verif >/dev/null' EXIT
T=postgresql://postgres:jetable@127.0.0.1:55441/simplyweb_test
for i in $(seq 200); do docker exec simplyweb-verif pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 0.2; done
DATABASE_URL=$T npx --no-install prisma migrate deploy >/dev/null 2>&1
DATABASE_URL=$T DATABASE_URL_TEST=$T npm run test:e2e 2>&1 | grep -E -A25 "^Tests:|●"; echo "e2e=${PIPESTATUS[0]}"
