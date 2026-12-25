#!/usr/bin/env bash
# Valide le XML Factur-X produit par le code : schéma Factur-X (XSD), règles EN 16931 et règles françaises BR-FR.
# Usage : bash valider.sh [fichier.xml]   (sans fichier : facture S4 d'essai, facture-s4.cjs ; CHORUS=oui : client public)
# Outils (une fois, dans $TRAVAIL/facturx) : schémas du paquet Python factur-x 7.10, xslt3 (npm), xmllint.
set -eu
source "$(dirname "$0")/../commun.sh"
ICI="$(cd "$(dirname "$0")" && pwd)"; X="$TRAVAIL/facturx"; mkdir -p "$X"
if [ ! -d "$X/roue/facturx" ]; then
  (cd "$X" && python3 -m pip download --quiet --no-deps --dest . factur-x==7.10 && mkdir -p roue && unzip -q -o factur_x-7.10-py3-none-any.whl -d roue)
fi
[ -x "$X/node_modules/.bin/xslt3" ] || (cd "$X" && npm init -y >/dev/null && npm install --silent xslt3@2)
V="$X/roue/facturx/xsd_and_schematron"
if [ $# -ge 1 ]; then XML="$1"; else
  bash "$ICI/../compiler.sh" >/dev/null
  XML="$X/facture-s4.xml"; TRAVAIL="$TRAVAIL" CHORUS="${CHORUS:-}" node "$ICI/facture-s4.cjs" > "$XML"
fi
xmllint --noout --schema "$V/facturx-en16931/Factur-X_EN16931.xsd" "$XML"
for r in "en:facturx-en16931/FACTUR-X_EN16931.xslt" "fr:cii-schematron-fr-ctc/BR-FR-Flux2-Schematron-CII.xslt"; do
  n=${r%%:*}; f=${r#*:}
  [ -f "$X/$n.sef.json" ] || "$X/node_modules/.bin/xslt3" -xsl:"$V/$f" -export:"$X/$n.sef.json" -nogo
  "$X/node_modules/.bin/xslt3" -s:"$XML" -xsl:"$X/$n.sef.json" -o:"$X/$n.svrl"
  echo "$n :"; python3 "$ICI/lire.py" "$X/$n.svrl"
done
