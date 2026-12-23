#!/bin/sh
# Construit l'image pour PC et NAS Intel (amd64) et ARM (arm64), puis la publie sur le registre
# de GitHub (paquet public : les associations l'installent sans identifiant). À lancer depuis une copie propre du dépôt (git status vide), après les tests.
#   sh docker/publier.sh 1.0.0
# Avant la première fois : docker login ghcr.io (identifiant GitHub + jeton « write:packages »).
set -eu
cd "$(dirname "$0")/.."
VERSION=${1:?"Indiquer la version, par exemple : sh docker/publier.sh 1.0.0"}
case "$VERSION" in
  [0-9]*.[0-9]*.[0-9]*) ;;
  *) echo "Version attendue au format 1.2.3" >&2; exit 1 ;;
esac
if [ -n "$(git status --porcelain)" ]; then
  echo "Des modifications ne sont pas commitées : publication refusée." >&2
  exit 1
fi
IMAGE=ghcr.io/sieste68/simply-asso-web
MINEURE=${VERSION%.*}
MAJEURE=${VERSION%%.*}
# compose.yaml installe par défaut la dernière version de la série majeure : elle doit être celle-ci
if ! grep -q "simply-asso-web:\${VERSION:-$MAJEURE}" installation/compose.yaml; then
  echo "installation/compose.yaml doit installer par défaut la version $MAJEURE (\${VERSION:-$MAJEURE})." >&2
  exit 1
fi
docker buildx inspect simplyasso >/dev/null 2>&1 || docker buildx create --name simplyasso >/dev/null
docker buildx build --builder simplyasso \
  --platform linux/amd64,linux/arm64 \
  --build-arg VERSION="$VERSION" \
  -t "$IMAGE:$VERSION" -t "$IMAGE:$MINEURE" -t "$IMAGE:$MAJEURE" \
  --push .
git tag -a "v$VERSION" -m "Image Docker $VERSION"
echo "Publiée : $IMAGE:$VERSION (et :$MINEURE, :$MAJEURE). Pousser l'étiquette : git push origin v$VERSION"
echo "Première publication : sur GitHub, Packages, simply-asso-web, Package settings, rendre le paquet public."

