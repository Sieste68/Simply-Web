#!/bin/sh
# Lanceur du script de licence (voir licence.ts) : sans l'avertissement de Node sur le type de module
# du code partagé avec l'application (backend en CommonJS).
exec node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON "$(dirname "$0")/licence.ts" "$@"
