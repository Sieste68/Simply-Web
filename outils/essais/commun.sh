# Chemins communs aux scripts d'essai (sourcé, pas exécuté).
# RACINE : dossier du projet ; TRAVAIL : dossier jetable hors du projet (compilation, copies, captures).
RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TRAVAIL="${SIMPLYASSO_ESSAIS:-${TMPDIR%/}/simplyasso-essais}"
mkdir -p "$TRAVAIL"
