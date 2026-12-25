#!/usr/bin/env bash
# Tests e2e choisis par motif, sur un PostgreSQL jetable (Docker, port 55440) : bash e2e-un.sh "cloture|caisse"
source "$(dirname "$0")/commun.sh"
cd "$RACINE/backend"
docker run -d --rm --name simplyweb-e2e-un -e POSTGRES_PASSWORD=jetable -e POSTGRES_DB=simplyweb_test -p 127.0.0.1:55440:5432 postgres:18 >/dev/null || exit 1
trap 'docker stop simplyweb-e2e-un >/dev/null' EXIT
T=postgresql://postgres:jetable@127.0.0.1:55440/simplyweb_test
for i in $(seq 200); do docker exec simplyweb-e2e-un pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 0.2; done
DATABASE_URL=$T npx --no-install prisma migrate deploy 2>&1 | tail -1
DATABASE_URL=$T DATABASE_URL_TEST=$T npm run test:e2e -- "${1:?motif}" 2>&1 | grep -E -A25 "^Tests|●|✕" ; echo "e2e=${PIPESTATUS[0]}"
