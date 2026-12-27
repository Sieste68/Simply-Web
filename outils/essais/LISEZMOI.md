# Outils d'essai de Simply Asso Web

Scripts de vérification utilisés pendant le développement. Ils restent **hors de l'image Docker** (`outils` est exclu par `.dockerignore`)
et ne touchent jamais la base réelle : chaque essai démarre un PostgreSQL jetable dans Docker (mot de passe `jetable`, ports locaux seulement).
Les fichiers produits (compilation, copies, captures, rapports) vont dans un dossier jetable hors du projet :
`$TMPDIR/simplyasso-essais` (ou `SIMPLYASSO_ESSAIS`).

Prérequis : Docker démarré, `npm install` fait dans `backend` et `frontend`.

## Contrôles du code
| Commande (depuis la racine du projet) | Rôle |
|---|---|
| `bash outils/essais/verifier.sh` | Tout : `ecart` (prettier), `tsc`, `lint`, `build` (interface), `unit`, `e2e`. Une ligne `nom=0` par contrôle réussi. Environ 3 minutes. |
| `bash outils/essais/e2e-un.sh "cloture\|caisse"` | Seulement les tests e2e dont le nom correspond au motif. |
| `python3 outils/essais/secrets.py` | Après `git add`, avant `git commit` : refuse (code 1) si un fichier indexé contient une valeur des `.env` ou un jeton GitHub (`ghp_…`, `github_pat_…`), un `.env`, `node_modules`, `dist`… N'affiche jamais les valeurs. |

`ecart` vaut 3 tant que trois anciens fichiers ne sont pas reformatés (`chiffrement.service.spec.ts`, `faux-smtp.ts`, `jest-e2e.json`) ; `activites.service.ts` en fait un quatrième.
Avertissement de lint connu : `test/factures.e2e-spec.ts:1136`.

## Parcours navigateur (`parcours/`)
Une fois : `cd outils/essais/parcours && npm install && npx playwright install chromium`.

Avant chaque série : `bash outils/essais/compiler.sh` (le parcours utilise le serveur compilé, pas `backend/dist`).

Puis : `bash outils/essais/parcours/lancer.sh cloture.mjs`. Base, serveur (clé de chiffrement tirée au hasard) et copie de l'interface sont jetables ;
le Vite habituel (port 5173) n'est pas dérangé. Un parcours à la fois (ports fixes 55440, 34872, 5199). Captures dans `…/parcours/vues`.

| Script | Ce qu'il parcourt |
|---|---|
| `general.mjs` | Premier utilisateur, connexion, membres, activités, paramètres… (le plus complet) |
| `assistant.mjs` | Assistant de première ouverture |
| `non-admin.mjs` | Inventaire de ce qui reste actionnable dans Paramètres pour un non-administrateur |
| `bureau.mjs`, `passation.mjs`, `datefin.mjs`, `convocation.mjs` | Bureau : mandats, passation, date effacée, convocation (faux serveur SMTP) |
| `caisse.mjs` | Caisse et mouvements de facture |
| `devis.mjs`, `factures.mjs`, `acompte.mjs`, `envois.mjs` | Devis, factures, factures d'acompte déduites (S4), envois |
| `colonnes.mjs` | Colonnes au choix des factures, des activités et de la caisse (impression avec totaux, export, choix par liste) |
| `captures-guide.mjs` | Copies d'écran du guide sur une base fictive ; lancer par `captures-guide.sh`, qui les range dans `frontend/guide/images` |
| `guide.mjs` | Guide d'utilisation : lien de l'écran de connexion (sans être connecté), bouton de Paramètres, Version, bouton « ? » de chaque rubrique, menu entier à 1 280 px, liens entre pages ; deux profils : édition complète pour l'administrateur, édition utilisateur (sans passage réservé) et refus de l'édition complète pour un utilisateur simple (`lancer.sh` construit le guide dans la copie de l'interface) |
| `chorus.mjs` | Organisme public : SIRET d'un prospect, code service et n° d'engagement de la facture, XML joint et PDF (`vues/chorus-facture.xml`, à passer à `facturx/valider.sh`) |
| `dons.mjs`, `dons-31-envois.mjs` | Dons, reçus fiscaux, envoi groupé (rythme sur 31 messages : long) |
| `import-membres.mjs` | Import CSV des membres |
| `sauvegardes.mjs` | Sauvegardes chiffrées (préparé par `sauvegardes.avant.sh`) |
| `licence.mjs`, `rna.mjs`, `cloture.mjs`, `menu.mjs` | Licence, n° RNA, clôture des exercices, menu |
| `autre-version.mjs` | Avis « Nouvelle version installée » : `bash lancer.sh autre-version.mjs SIMPLYASSO_VERSION=9.9.9` |
| `plateforme.mjs` | Plateforme agréée : réglages, secret, essai de connexion (faux serveur de jetons en http) : `bash lancer.sh plateforme.mjs PLATEFORME_HTTP_PERMIS=oui` |

Les scripts écrits avant le 25/12/2026 (général, bureau, caisse, devis, envois, factures, dons, import, sauvegardes) n'ont pas été relancés
depuis les derniers changements d'écran : un échec peut venir du script (libellé changé) et non du logiciel.

`parcours/docker/` : essais ponctuels contre l'**image Docker d'essai** (`sh docker/construire.sh`, application sur http://localhost:18080 ; relais HTTPS sur 18443
pour `relais.mjs`). Pas de lanceur : l'installation d'essai se monte à la main (voir `installation/INSTALLATION.md`). Gardés comme exemples, non maintenus.

## Factur-X (`facturx/`)
`bash outils/essais/facturx/valider.sh [fichier.xml]` : schéma Factur-X 1.09 (XSD), règles EN 16931 et règles françaises BR-FR.
Sans fichier, valide une facture finale S4 écrite par le code (`facture-s4.cjs`) ; `CHORUS=oui` : même facture pour un client public (SIRET, code service, n° d'engagement). Télécharge une fois le paquet Python `factur-x` 7.10
(schémas et schematrons) et `xslt3` (npm). Aucune ligne « !! » = aucune erreur.
