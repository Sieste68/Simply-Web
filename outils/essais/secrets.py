"""Contrôle avant commit : aucune valeur des fichiers .env (mots de passe, clés) dans les fichiers indexés.

Lancer après `git add`, avant `git commit` : python3 outils/essais/secrets.py
N'affiche jamais les valeurs, seulement les noms des fichiers suspects. Code de sortie 1 s'il y en a.
"""
import os, re, subprocess, sys, urllib.parse as u

depot = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
valeurs = set()
for f in (os.path.join(depot, ".env"), os.path.join(depot, "backend", ".env")):
    if not os.path.exists(f):
        continue
    for l in open(f):
        if "=" in l and not l.lstrip().startswith("#"):
            x = l.split("=", 1)[1].strip().strip("\"'")
            valeurs.add(x)
            if "://" in x:
                p = u.urlsplit(x).password
                if p:
                    valeurs |= {p, u.unquote(p)}
valeurs = {x for x in valeurs if len(x) >= 6}
noms = subprocess.run(["git", "-C", depot, "diff", "--cached", "--name-only", "-z", "--diff-filter=ACMR"], capture_output=True).stdout.decode().split("\0")[:-1]
suspects = [n for n in noms if any(x.encode() in subprocess.run(["git", "-C", depot, "show", ":" + n], capture_output=True).stdout for x in valeurs)]
suspects += [n for n in noms if re.search(r"(^|/)\.env|node_modules/|(^|/)dist/|src/generated|^backend/fichiers/|prive\.pem", n)]
print(len(noms), "fichiers contrôlés ; suspects :", sorted(set(suspects)) or "aucun")
sys.exit(bool(suspects))
