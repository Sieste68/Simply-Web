# Simply Asso Web — passation (état au 02/01/2027, version publiée 0.9.28)

Migration de **Simply Asso** (base 4D 20.5, ORDA, monoposte) vers une application web
installée chez chaque association. Nommée **Simply Asso Web** à l'écran et dans les PDF depuis le 21/12/2026 ;
dossier, dépôt Git et conteneur gardent l'ancien nom « Simply Web » (renommage abandonné le 25/12/2026, décision de l'utilisateur). Ce fichier reprend les décisions prises et l'état du projet.

## Règles de travail (à respecter)
- Répondre en français, de façon concise.
- **Annoncer les risques d'une modification AVANT de la faire**, et laisser l'utilisateur décider.
- **Tester les commandes avant de les donner.** Si un test est impossible, le dire.
- Avancer **par petites étapes**, un module à la fois ; ne rien inventer, demander en cas de doute.
- Commandes npm et Prisma : **toujours depuis `backend`**.

## Emplacements
- Projet web : `~/Documents/Simply Web` (`docker-compose.yaml`, `.env` racine, `backend/`, `frontend/`).
- Dépôt Git : un seul, à la racine de `Simply Web` (déplacé depuis `backend` le 20/12/2026), branche `main`,
  dépôt distant **privé** `https://github.com/Sieste68/Simply-Web` (à garder privé).
  Avant ce déplacement, les chemins de l'historique sont sans `backend/`.
- Projet 4D source (lecture) : `~/SynologyDrive/Simply Assov20/Project` (structure : `Sources/catalog.4DCatalog`).

## Modèle de distribution
- Une base par association, **hébergée par l'association** (poste ou serveur), jamais par l'éditeur.
- Installation par **Docker** (poste et serveur). Vente par **licence** (modèle inchangé).

## Pile technique
| Élément | Choix | Remarque |
|---|---|---|
| Base | PostgreSQL 18 (image `postgres:18`, volume `simplyasso-pgdata`) | MySQL abandonné : Prisma 8 ne le gère qu'en aperçu |
| ORM | **Prisma 7.10** | Prisma 8 encore en version candidate. `npm install prisma` installe le 8 : **toujours `@7`** |
| Serveur | NestJS 12, **CommonJS** | `@nestjs/observe` retiré (envoi de télémétrie externe) |
| Interface | React 19 + Ant Design 6, Vite 8 | commencée, dossier `frontend` |
| Mots de passe | argon2 | |
| Session | session serveur, cookie `httpOnly` (`@nestjs/authentication` 1.0) | JWT abandonné : non révocable |

### Points d'attention Prisma 7
- Connexion dans `prisma.config.ts` (pas d'`url` dans le schéma), adaptateur `@prisma/adapter-pg`.
- Générateur `prisma-client`, sortie `src/generated/prisma`, `moduleFormat = "cjs"`.
- `npx prisma migrate dev` **ne génère pas** le client : lancer ensuite `npx prisma generate`.
- `relationMode = "prisma"` (pas de clés étrangères en base, comme en 4D) ; règles `onDelete/onUpdate: Restrict`
  (seule valeur acceptée avec les auto-relations de Membres).

## Schéma (`prisma/schema.prisma`)
- Généré depuis `catalog.4DCatalog` ; **noms 4D conservés** ; UUID en `CHAR(32)` (32 hex majuscules, généré par l'application).
- Tables abandonnées : XDroits, XProfils, XAttributions, XFonctions, (SETUP).
- `XUtilisateurs.MotsClefs` (recherche par mots-clés de 4D, Soundex compris) : **abandonné** le 25/12/2026 (décision de l'utilisateur) ; colonne gardée, jamais remplie.
- `MembreUUID` (Adresses, Factures, Devis, Interactions) relié à `Membres.PK_UUID` (membre payeur).
- `InfoBancaire.Infos` : `bytea`, chiffré par l'application (AES-GCM). IBAN déchiffrés dans 4D à l'export.
- `XUtilisateurs.Passoire` : hash argon2 (jamais en clair, jamais renvoyé par l'API).
- Montants : `numeric(12,2)` ; taux de TVA : `numeric(7,4)` ; `XData.XValeur` reste réel.
- Images et BLOB : chemin relatif d'un fichier (dossier monté), sauf `InfoBancaire.Infos`.
- Dates nulles 4D → `NULL` ; heures 4D → secondes.
- **Interclassement `fr_ci_ai`** (ICU, insensible casse et accents) sur 94 colonnes texte : migration `collation_fr`.
  PostgreSQL 18 accepte `LIKE` sur ces colonnes mais **refuse `ILIKE`** : ne jamais utiliser `mode: 'insensitive'`.
  Une future migration qui recrée une de ces colonnes doit remettre l'interclassement.

## Décisions fonctionnelles
- **Membres** : pas de suppression physique ; **anonymisation** ; factures et devis émis gardés, leur PDF porte seul le nom et l'adresse du client.
- **XData.XBlob** : conservé ; converti par les méthodes 4D d'export `Export_XData*` (introuvables le 25/12/2026, **réécrites** dans `outils/reprise-4d`,
  voir son LISEZMOI : ensembles → PK_UUID, images en PNG, BLOB bruts ; non encore compilées par l'utilisateur). Clé RSA « mes données privées » non exportée. XTachesDeFond.BlobTdF non repris.
- Reprise des données 4D : **à la fin** ; le développement part d'une base vide.

## Module Utilisateurs (fait, `src/utilisateurs`)
- Routes : `GET /utilisateurs`, `GET /:id`, `POST`, `PATCH /:id`, `PATCH /:id/mot-de-passe` (204), `DELETE /:id` (204).
- Champs : Initiales (identifiant de connexion, **non modifiables**), Nom (majuscules), Prenom (majuscule à
  **chaque partie**, reste inchangé), Email (regex de `ZfCheck_Email`), Anniversaire (`JJMM`), Mec, NomJeuneFille.
- Mot de passe + confirmation obligatoires. **Robustesse** (décision du 25/12/2026) : 12 caractères au moins, une majuscule, une minuscule, un chiffre et un caractère
  spécial (ni lettre ni chiffre, espace compris) ; `defautMotDePasse` (`utilisateurs.regles.ts`, message qui dit ce qui manque), décorateur `@MotDePasseRobuste` sur la création
  (premier utilisateur compris), le changement et le mot de passe oublié ; même règle à l'écran (`ChampsMotDePasse.tsx`). Exigée **à chaque nouveau mot de passe seulement** :
  les mots de passe déjà enregistrés restent valables (la connexion ne contrôle rien).
- Suppression refusée pour le dernier utilisateur et pour l'utilisateur connecté.
- Changer un mot de passe ferme les autres sessions de l'utilisateur.
- Validation globale (`ValidationPipe` : whitelist, champs inconnus refusés) dans `src/configurer-application.ts`.
- Tests : `utilisateurs.regles.spec.ts`, `utilisateurs.service.spec.ts`.
- **Rôle administrateur** (fait le 23/12/2026 ; copie de la base avant : `_backup/base_avant_administrateur_2026-12-23`) :
  - Colonne web `XUtilisateurs.Administrateur` (migration `utilisateurs_administrateur`, **à conserver si le schéma est régénéré** ; `AccesStructure` de 4D
    laissé intact). La migration a rendu administrateurs **tous** les utilisateurs existants. Le premier utilisateur l'est toujours ; les suivants ne le sont
    pas par défaut (case à la création). Il reste toujours au moins un administrateur : retrait du rôle ou suppression du dernier refusés (409, sous verrou).
  - `@nestjs/authorization` 1.0 (`AuthorizationModule` après `AuthenticationModule`) : **toute route doit déclarer qui y a droit**, sinon 403.
    Chaque contrôleur porte `@Can.Anyone()` ; les routes réservées portent `@Can(AdministrationPolicy, 'administrer')` (`src/securite/administration.policy.ts`).
    **Un nouveau contrôleur doit recevoir `@Can.Anyone()`**, et une nouvelle route sensible la règle « administrer ».
  - Réservé : `POST`, `DELETE /utilisateurs` ; `PUT /parametres/association`, `/facturation`, `/lettres-types`, `/options`, `/inactivite` ; `PUT`, `DELETE /parametres/images/:nom` ;
    `PUT /parametres/messagerie` et `POST .../test` ; `PUT /parametres/recus-fiscaux` ; sauvegardes : `POST cle`, `POST cle/verification`, `GET telechargement`,
    `GET fichiers/:nom`, `POST maintenant` ; restauration (`POST depot`, `controle`, lancement) ; `POST /parametres/cle-sceaux`. Les lectures restent ouvertes.
  - `PATCH /utilisateurs/:id` et `.../mot-de-passe` : règle `gererUtilisateur` (soi-même, ou un administrateur) ; changer le champ `Administrateur` : administrateur seulement (403).
  - Le rôle est relu dans la base à chaque requête (`SessionAuth.validate`) : un retrait vaut aussitôt, sans reconnexion.
  - Interface : `frontend/src/connecte.ts` (`useAdministrateur`) ; réglages grisés avec un bandeau (`Formulaire`, `ZoneAdministrateur`) ; **tout contrôle grisé sous certaines conditions écrit `disabled={(condition) || undefined}`** : un `disabled={false}` explicite l'emporte sur le grisé d'ensemble (interrupteurs des Options, corbeilles des taux et image de signature restaient actifs, corrigé le 25/12/2026). Restent actifs pour un non-administrateur : contrôle des sceaux, copie, bon de commande, conditions (lecture seule) ; écran Utilisateurs :
    colonne « Rôle », case « Administrateur », non-administrateur limité à sa propre fiche. Tests : `test/administrateur.e2e-spec.ts`.

## Module Connexion (fait, `src/connexion`)
- Toutes les routes exigent une connexion, sauf celles marquées `@Public()`.
- Routes : `GET` et `POST /premier-utilisateur` (publiques), `POST /connexion`, `POST /deconnexion` (204),
  `GET /utilisateur-courant`.
- **Premier utilisateur** : `GET` renvoie `necessaire` ; si vrai, l'interface impose la création. `POST` exige `ConditionsAcceptees: true` (conditions d'utilisation, voir licence).
  `POST` refusé (409) dès qu'un utilisateur existe ; table verrouillée contre les demandes simultanées.
- **Inactivité** : fiche XData « Temps max identification » (type « Temps », `XEntier` en minutes), lue à chaque
  requête ; 15 minutes si la fiche est absente (5 dans 4D) ; 0 = pas de déconnexion. Contrôle dans `SessionsStore`.
  L'interface devra signaler l'activité pendant une longue saisie.
- **Blocage** : 3 échecs par initiales → 10 minutes (429, `secondesRestantes`), même avec le bon mot de passe ;
  avant cela, 401 avec `essaisRestants`. Initiales inconnues traitées à l'identique. Les sessions ouvertes restent
  valables. Levé par un changement de mot de passe. Table `XTentatives` (web), `Initiales` en `fr_ci_ai`.
- Durée maximale d'une session : 7 jours, même active (valeur par défaut du paquet).
- Tables `XSessions`, `XTentatives` et `XCodes` : propres au web, **à conserver si le schéma est régénéré** depuis le catalogue 4D.
- `COOKIE_SECURE=false` dans `.env` : seulement pour un serveur en HTTP sur le réseau local (mot de passe en clair sur le réseau). Docker : non utilisé, HTTPS par le relais du NAS.
- **Mot de passe oublié** : `POST /mot-de-passe-oublie` (202, réponse identique si les initiales sont inconnues),
  puis `POST /mot-de-passe-oublie/valider` (204). Code à 6 chiffres, 10 minutes, usage unique, 3 essais ;
  un seul code par période de 10 minutes. Ferme toutes les sessions et lève le blocage.
- Tests e2e : `DATABASE_URL_TEST` obligatoire, base dont le nom finit par `_test` (**tables vidées**).

## Module Messagerie (fait, `src/messagerie`)
- Réglages SMTP dans une fiche XData **séparée** : `XNom` « Messagerie », `XType` « Configuration », dans `XObjet`
  (Hote, Port, Utilisateur, MotDePasse chiffré, Expediteur, NomExpediteur). Un seul compte, celui de l’association (décidé ; plusieurs dans 4D).
- Routes : `GET` et `PUT /parametres/messagerie`, `POST /parametres/messagerie/test` (envoi à l'utilisateur connecté).
- Mot de passe jamais renvoyé ; à ressaisir si le serveur, le port ou l'utilisateur change.
- TLS direct sur le port 465, STARTTLS obligatoire ailleurs ; pas d'option « connexion non sécurisée ».
- **`CLE_CHIFFREMENT`** (`.env`, 32 octets en base64, `openssl rand -base64 32`) : AES-256-GCM, une clé par
  installation. **À sauvegarder à part** : perdue, les données chiffrées sont illisibles.
- Échec d'envoi : cause probable en français (`erreurs-messagerie.ts`) suivie du détail technique. Écran : réglages de Gmail, Free et Orange, et conseils si
  l'adresse, le serveur et l'identifiant ne vont pas ensemble. Adresses Outlook et Hotmail : OAuth exigé par Microsoft, non géré.
- **Signature des e-mails** (29/12/2026, demande de l'utilisateur ; décisions : une pour l'association, texte simple, e-mails écrits seulement) : `Signature` dans la fiche
  Messagerie (`PUT /parametres/messagerie` : absente = inchangée, vide = « Cordialement, » + nom de l'association ; 2 000 caractères ; aucune migration), `messagerie/signature.ts`.
  Placée à la fin du texte proposé (factures, devis, reçus fiscaux ; `Signature` de `GET /publipostage` et de la convocation, utilisée par l'écran) ; **ajoutée après une lettre
  type seulement si elle est réglée** (sinon la lettre garde sa propre formule), jamais deux fois. Code de mot de passe oublié, essai, commande de licence : sans signature.
  Tests : `signature.spec.ts`, `test/messagerie.e2e-spec.ts`, `test/envois.e2e-spec.ts` ; parcours `envois.mjs`.
- **Copie cachée à l'association** (29/12/2026, demande de l'utilisateur ; décisions : adresse = `Email` de la fiche Association, **Cci**, **une seule copie** pour un envoi
  en série) : réglage par défaut `CopieAssociation` de la fiche Messagerie (absent = inchangé, faux au départ ; aucune migration) ; chaque écran d'envoi a la case, cochée
  d'après ce réglage (`frontend/src/CopieAssociation.tsx`) ; champ `CopieAssociation` des envois (factures, devis, reçus : booléen ; e-mail aux membres et convocation :
  `oui`/`non` en multipart ; commande de licence : booléen), absent = réglage par défaut. `MessagerieService.adresseCopie` (400 si copie demandée sans adresse, **avant**
  toute trace ou envoi), `copieProposee` (renvoyée par chaque préparation : `CopieAssociation`, `EmailAssociation`). Série : Cci sur le premier message parti (retentée
  tant qu'aucun n'est parti) ; envoi groupé des reçus : une copie par reçu (PDF différents). Jamais pour le code de mot de passe oublié ni l'essai. La copie n'est pas notée
  dans `Destinataires`. Tests : `test/envois.e2e-spec.ts`, `test/publipostage.e2e-spec.ts` ; parcours `envois.mjs` (RCPT du faux serveur).
  **Depuis la 0.9.13** : plus de case pour l'e-mail aux membres et la convocation (l'association y est toujours le destinataire « À », voir « Évolutions du 30/12/2026 ») ;
  la case reste pour les factures, devis, reçus et la commande de licence.
- Reprise 4D : reporter le compte principal de la fiche Configuration dans cette fiche.

## Module Paramètres (fait, `src/parametres`)
- La fiche 4D « Configuration » est éclatée en fiches XData (`XType` « Configuration », valeurs dans `XObjet`) :
  **Association**, **Facturation**, **Options**, et Messagerie. Écriture par `FichesXDataService` (verrou, une seule fiche).
- Routes `GET` et `PUT` : `/parametres/association`, `/facturation`, `/options`, `/inactivite` ; `GET /parametres/moyens-paiement`.
- **Numéro RNA** (`NumeroRNA`, déplacé des reçus fiscaux le 24/12/2026, demande de l'utilisateur) : dans la fiche Association (`PUT` : absent = inchangé, vide = effacé ;
  RNA `W` + 9 caractères, ou n° au registre d'Alsace-Moselle). **Sans migration** (une migration rendrait les sauvegardes 0.5.0 non restaurables) : tant que la fiche
  Association n'a pas la clé `NumeroRNA`, `lireAssociation` reprend celui de la fiche « Reçus fiscaux » ; vide mais présent, l'ancien ne revient pas.
  `GET /parametres/recus-fiscaux` renvoie celui de l'Association (reçus, bureau) ; `PUT` l'accepte encore (interface restée ouverte) mais l'ignore et garde l'ancien.
  Licence et bon de commande le lisent dans l'Association. Écran Reçus fiscaux : simple rappel. Reprise de cette lecture de secours possible quand toutes les installations auront enregistré leur Association.
- Association : SIREN tiré du SIRET ; n° de TVA calculé si `NumTVA` est absent de la requête, sinon contrôlé.
- Facturation : `ExonerationTVA` = régime de TVA `aucune`, `293B`, `261` ou `mixte` (remplace Windependant et horsChampTVA ; voir « Régimes de TVA ») ; `Penalite` vide = texte
  légal par défaut ; `MoyenPaiement` = code BT-81. `TauxTVA` : taux proposés (web, absent de 4D ; 20, 10, 5,5, 2,1 et 0 au départ),
  triés sans doublon ; `TauxTVADefaut` (dans la liste) : taux d'une nouvelle activité, 0 si l'association est exonérée.
- À contrôler **à l'émission de la facture** (comme Facture_controleCoherence) : IBAN obligatoire pour un virement (30, 58),
  SIRET, adresse et e-mail présents, n° de TVA obligatoire sans exonération et non imprimé si `261`.
- **Saison de gestion** : option `DebutSaison` (mois du premier jour, 1 par défaut = année civile ; demandée le 21/12/2026, absente de 4D), une seule règle pour toutes les années.
  `saison.ts` (serveur), `saisons.ts` (interface) : graphiques et périodes proposées en caisse. À reprendre pour les dons **sauf** le reçu fiscal (année civile). Numéros de factures et de devis : toujours par année civile.
- Options : `DonSansCaisse` **faux** par défaut (vrai dans 4D, décidé). Post-it : `PostItActifs`, `PostItAuDemarrage`, `PostItDelaiJours` (voir Module Post-it ; réaffichés le 23/12/2026).
- Longueurs d'IBAN et majuscule à chaque mot (reste inchangé) : mêmes règles que le composant 4D QualiSoft, corrigé le
  20/12/2026 (`IBAN_Valider`, `ZCapitaliseChaine` ; **non testé dans 4D**).
- **Abandonnés** : téléphone, site web, fax, pays, adresse du dossier de constitution, rappel automatique des impayés,
  sauvegarde cloud (remplacée par les sauvegardes chiffrées, dossier partagé possible), logs techniques, comptes mail multiples et POP/IMAP.
- **Logo et image du RIB** : `GET /parametres/images` (présence), `GET`, `PUT`, `DELETE /parametres/images/logo` et `/rib`. Fiches XData
  « Logo » et « RIB » comme dans 4D, chemin dans `XImage`, fichiers dans `images/`. JPEG ou PNG (WebP exclu : PDF des factures), 5 Mo.
- **Lettres types** : `GET`, `PUT /parametres/lettres-types` ; `MailFacture` (e-mail de facture), `MailDevis`, `MailRecu`
  (e-mails de devis et de reçu fiscal, absents de 4D) et `ConditionsSpecifiques` (pied des devis), en texte simple. Reprise 4D : `mailFacture`, `conditionsSpecifiques`, balises de style à retirer.

## Interface (faite, `frontend`)
- Démarrage : base Docker, puis `npm run start:dev` dans `backend` et `npm run dev` dans `frontend` ; http://localhost:5173.
- Le navigateur appelle `/api/…` ; Vite retire `/api` et transmet au serveur (port 3000, ou `SERVEUR_API`). Même origine,
  donc cookie et CSRF inchangés. En production (Docker), le serveur fournit l'interface et ses routes sont sous `/api` (voir Distribution Docker).
- Écrans faits : premier utilisateur, connexion, mot de passe oublié, liste des membres (filtres, recherche),
  fiche membre complète (`src/membre` : identité, famille, facturation, photo, contacts, adresses, suivi, documents, RIB, suppression),
  liste et création des utilisateurs. **Utilisateurs et membres sont deux tables sans lien**, comme dans 4D.
- **Services externes gratuits, sans clé, appelés par le navigateur** (`src/membre/geo.ts`) : IGN `data.geopf.fr` (Base Adresse
  Nationale, France seulement, **une demande par seconde**) pour l'aide à la saisie et la position ;
  `geo.api.gouv.fr` pour les villes d'un code postal ; OpenStreetMap (Nominatim) pour les adresses à l'étranger et la carte (adresse introuvable à l'étranger : code postal et ville, puis ville seule, « Position approchée »). L'adresse leur est envoyée, jamais le nom.
  Carte dans chaque fenêtre d'adresse (et l'adresse de l'association) : position de la proposition choisie, sinon
  demandée au service à l'ouverture ou après 1,5 s de pause dans la frappe (coordonnées non enregistrées : pas de colonne dans 4D). Sans connexion : saisie à la main, rien n'est bloqué.
- Filtre `inactifs` nommé « Cohérence », comme dans 4D.
- `inactivite.ts` : ferme la session après le délai du serveur, la garde ouverte pendant une saisie, commun aux onglets.
- Utilisateurs : modification, mot de passe, suppression (son propre compte exclu).
- Activités (`src/activites`) : liste, filtre, recherche, création, modification, duplication, suppression.
- Sur téléphone, les rubriques sont sous un bouton « Menu ».
- **Découpage** (25/12/2026) : les 9 rubriques sont chargées à leur première ouverture (`differe.ts`, `React.lazy` dans `ecrans/Cadre.tsx`) ; React, Ant Design et
  les icônes dans des fichiers à part (`vite.config.ts`, `codeSplitting`), gardés en cache d'une version à l'autre. Premier chargement : 1,47 Mo au lieu de 1,72
  (Ant Design seul : 1,08 Mo ; code du logiciel au démarrage : 80 ko). Morceau introuvable (onglet ouvert pendant une mise à jour) : page rechargée **une fois**
  (`sessionStorage`). Parcours `morceau-perime.mjs` ; essayé aussi sur l'interface compilée (`vite preview`).
  Menu (26/12/2026) : rubriques resserrées (`itemPaddingInline` 8 au lieu de 12 sous 1 600 px, `Cadre.tsx`) : les 9 rubriques tiennent dès 1 200 px, post-it compris
  (parcours `menu.mjs`, cas le plus chargé).
  **26/12/2026** : le cadre (`Cadre.tsx`) est lui aussi chargé après la connexion (`App.tsx`), et Ant Design n'est plus regroupé en un seul fichier : chaque écran
  n'en charge que ce qu'il utilise. Écran de connexion : 834 ko (262 ko gzip) au lieu de 1 455 ko (451 ko gzip) ; plus aucun fichier au-dessus de 500 ko
  (`chunkSizeWarningLimit` retiré). Tous les parcours repassés (`autre-version` et `plateforme` demandent leur variable, voir
  `outils/essais/LISEZMOI.md` ; `dons.mjs` corrigé : deux boutons « Imprimer » depuis l'impression des membres).
- **Paramètres** (`src/parametres`) : association, facturation, logo et RIB, lettres types, messagerie (+ message d'essai), options, sécurité (inactivité), contrôle des sceaux, sauvegardes.
  Icônes : Ant Design Icons (licence MIT), toutes déclarées dans `src/icones.tsx`.
- Fiche membre : onglets Activités (participations), Devis et Factures.
- Devis (`src/devis`) : saisie commune avec les factures (`factures/SaisieCommune.tsx`, `LignesFacture.tsx`) ; listes lues par `useListe.ts`.
- Factures (`src/factures`) : liste avec totaux HT, TVA, TTC et reste en haut (comme la caisse, demandé le 21/12/2026 ; fiche membre : total en bas), recherche, saisie d'un brouillon, totaux en direct, aperçu PDF, émission.
- **Guide d'utilisation** (commencé le 26/12/2026, décisions de l'utilisateur : accès par Paramètres, Version ; pages aussi publiées sur le site de QualiSoft ; lisible sans être connecté ;
  boutons « ? » par rubrique plus tard ; `marked`, outil de travail seulement). Sources Markdown `frontend/guide/pages` (une page par rubrique, ordre dans `PAGES` de
  `frontend/guide/construire.mjs`, mise en forme `guide.css`, copies d'écran prévues dans `guide/images`) ; le guide d'installation (`installation/INSTALLATION.md`, copié aussi dans
  l'image) y est repris. `npm run guide` (aussi lancé par `dev` et `build`) écrit des pages HTML autonomes dans `frontend/public/guide` (ignoré par Git), servies sous `/guide/`
  (Docker : sans cache, `main.ts`). Pour le site : `sh outils/guide/site.sh [x.y.z]` (par défaut la dernière étiquette) écrit `dist/guide-simply-asso-web-x.y.z.zip`, dont le dossier `guide` se dépose tel quel (fait le 26/12/2026 pour la 0.9.2) ; `--site` retire les pages marquées `interne` (« Venir de Simply Asso 4D » : migration faite par l'éditeur, décision du 26/12/2026) et leurs lignes du sommaire. **Depuis le 27/12/2026** (demande de l'utilisateur) : la page Installation (`site: true`) est publiée sur le site, avec `compose.yaml` et `compose.override.yaml` (Windows) à télécharger dans `guide/fichiers` (bloc `<!-- site -->` de `INSTALLATION.md`) ; dans le logiciel, elle reste réservée aux administrateurs.
  Liens : bouton « Guide d'utilisation » (Paramètres, Version) et lien sous les écrans de connexion, premier utilisateur et mot de passe oublié (`PageAccueil`, `frontend/src/guide.ts`).
  **Étapes 1 et 2 faites** (26/12/2026) : 15 pages (sommaire, Démarrer, Membres, Activités, Devis, Factures, Caisse, Dons, Bureau, Post-it, Paramètres et utilisateurs,
  Sécurité des données, Venir de Simply Asso 4D, Questions fréquentes et lexique, Installation), écrites d'après les libellés des écrans. **Liens contrôlés à la construction** :
  un lien vers une page ou une ancre absente fait échouer `construire.mjs` (donc `npm run build`). **Un écran qui change de libellé doit changer aussi dans le guide.**
  **Étape 3 faite** (26/12/2026) : 19 copies d'écran (`frontend/guide/images`, 1,6 Mo, PNG 1280 × 800) faites sur une **base fictive** (association « des Tilleuls », membres
  inventés, adresses `@exemple.fr`) par le parcours `captures-guide.mjs` ; **à refaire après un changement d'écran** : `bash outils/essais/compiler.sh` puis
  `bash outils/essais/parcours/captures-guide.sh` (les recopie dans `frontend/guide/images`, à relire avant de commiter). Images cliquables (taille réelle) ; une image absente
  fait aussi échouer la construction. Profils (fait le 26/12/2026, demandé par l'utilisateur) : tableau « Qui peut faire quoi » (Démarrer), tableau des onglets « Qui modifie quoi » (Paramètres), encadré violet `> **Réservé aux administrateurs** —` (Sauvegardes, Clôture, Licence, Reçus fiscaux, Utilisateurs) ; à tenir à jour avec `AdministrationPolicy`. **Deux éditions** (26/12/2026, demande de l'utilisateur : un utilisateur simple ne doit pas lire ce qui est réservé ; choix « un guide, parties masquées », site public = édition utilisateur seule) :
  repères `<!-- administrateur -->…<!-- /administrateur -->` et `<!-- utilisateur -->…<!-- /utilisateur -->` dans les pages, pages entières `administrateur: true` (installation, reprise) ;
  `construire.mjs` (édition utilisateur, `public/guide`, seules les images citées sont copiées) et `--complet` (`frontend/guide-complet`, ignoré par Git, hors de `public`) ; `npm run guide` fait les deux.
  L'édition complète est servie par `GuideCompletController` (`backend/src/guide`, `GET /guide-complet/:page` et `/images/:image`, **administrateur**, noms filtrés, CSP sans script) depuis
  `DOSSIER_GUIDE_COMPLET` (image : `/app/guide-complet` ; développement : `../frontend/guide-complet`). Interface : `adresseGuide`, `adresseAide(rubrique, administrateur)`. Écran de connexion :
  édition utilisateur. Tests : `test/administrateur.e2e-spec.ts` ; parcours `guide.mjs` (deux profils). **Un passage réservé ajouté au guide doit être entouré des repères.**
  Bouton « ? » de l'en-tête (fait le 26/12/2026) : page du guide de la rubrique affichée (`adresseAide`, table `PAGES_RUBRIQUES` de `frontend/src/guide.ts` ; Utilisateurs → `parametres.html#utilisateurs`). Parcours `guide.mjs` (y compris le menu entier à 1 280 px).
- Parcours navigateur (Playwright) rangés le 25/12/2026 dans `outils/essais/parcours` (lanceur jetable `lancer.sh`), avec la vérification complète (`outils/essais/verifier.sh`),
  les e2e par motif, le contrôle des secrets avant commit et la validation Factur-X : voir `outils/essais/LISEZMOI.md`. Hors de l'image Docker.

## Fichiers (`src/fichiers`)
- Photos et documents hors de la base, dans `DOSSIER_FICHIERS` (`.env`, `backend/fichiers` par défaut, ignoré par Git) ;
  la base garde le chemin relatif (`photos/…`, `documents/…`), le nom sur disque est généré. **Non chiffrés sur le disque.**
- Le fichier est écrit avant la base et effacé après elle : en cas de panne, il peut rester un fichier en trop, jamais l'inverse.
- `Documents.Extension` garde le point (`.pdf`), `RefTable` le numéro de table 4D (37 = Interactions, 12 = Membres : documents de la fiche).

## Module Membres (fait, `src/membres`)
- Routes : `GET /membres` (`filtre` = `tous`, `membres`, `entreprises`, `anciens`, `inactifs` ; `recherche` dans nom, prénom,
  entreprise), `GET` et `PATCH /membres/:id`, `POST /membres`, `GET /membres/types-prospect`, `GET /membres/natures-contact`,
  `POST`, `PUT`, `DELETE` sur `/membres/:id/adresses` et `/membres/:id/contacts`.
- Dates au format `AAAA-MM-JJ` ; naissance et inscription jamais dans le futur. `Actif` obligatoire à la création.
- Nom ou entreprise obligatoire. `Civilite` : vrai = Monsieur (défaut), faux = Madame.
- Fiche (écran, 25/12/2026, demandes de l'utilisateur) : « Actif » sur la ligne du type de fiche, à droite ; libellé « Associé à » (plus de « famille ») ; pour un
  **prospect**, ni n° de licence, ni droit à l'image, ni assurance, ni certificat médical, ni dates de naissance, d'inscription et de sortie (champs masqués, valeurs gardées ; 26/12/2026 pour les dates). Bouton **« Nouvelle fiche »** (27/12/2026, au lieu de « Nouveau membre », ambigu pour un prospect) : type prospect proposé d'office si la liste affiche les Prospects ; titre de la fenêtre « Nouveau membre » ou « Nouveau prospect » selon le type choisi.
- **`Regroupement`** = « Facturation à », **`Famille`** = « Associé à » ; le membre lui-même par défaut. Effacement par la croix : l'écran envoie `null`
  (corrigé le 27/12/2026, signalé par l'utilisateur : la valeur vidée n'était pas envoyée, donc gardée par le serveur ; parcours `general.mjs`). On se rattache à la
  tête du groupe du membre choisi ; refusé (409) si d'autres membres sont déjà rattachés à celui que l'on rattache.
- **Adresses** : celles du membre « Facturation à », partagées par tout le groupe (comme dans 4D). `DefautCourrier` et
  `DefautFacturation` (colonnes web, **à conserver si le schéma est régénéré**) : toujours une seule de chaque dès qu'il y a
  une adresse ; si elle disparaît, la première des autres prend le relais. 4D prend la première adresse : les factures web
  devront prendre `DefautFacturation`, les courriers `DefautCourrier`. À la reprise, marquer la première de chaque membre.
- `GET /membres` : `Contacts` (téléphone puis e-mail principal ; à défaut ceux du payeur, nommé dans `ContactsDe`), `Ville` (courrier).
- `GET /membres` renvoie aussi `FactureA` et `AssocieA` (noms, null si rattaché à lui-même).
- **Contacts** : e-mail invalide refusé (simple alerte dans 4D). Téléphone vérifié et mis en forme (`libphonenumber-js`) :
  métropole en `06 01 02 03 04` ; outre-mer (Guadeloupe, Réunion, Martinique, Guyane, Mayotte) et étranger avec l'indicatif
  (`+262 692 87 10 51`, même saisi `0692…` ; `+32 …`) — règle du 01/01/2027, voir « Évolutions ». Toujours **un seul principal par type** (téléphone, e-mail,
  autre) ; s'il disparaît, le premier des autres prend le relais. À la reprise 4D : numéros invalides à signaler sans bloquer
  l'import, et principaux multiples à réduire.
- **RIB** : `GET`, `PUT` (204), `DELETE /membres/:id/rib`. Un seul par membre ; banque, IBAN et BIC chiffrés ensemble
  (`CLE_CHIFFREMENT`) dans `InfoBancaire.Infos`. La fiche ne donne que `RibEnregistre` ; `PUT` remplace sans demander :
  la confirmation est à faire par l'interface. Reprise 4D : chiffrer un JSON `{Banque, IBAN, BIC}`.
- **Interactions** : `GET`, `POST /membres/:id/interactions`, `PUT`, `DELETE .../:idInteraction`,
  `GET /membres/natures-interaction` (propositions, saisie libre). Date jamais future ; sujet ou commentaire obligatoire.
  Supprimer une interaction supprime ses documents et leurs fichiers.
- **Photo** : `GET`, `PUT`, `DELETE /membres/:id/photo` ; JPEG, PNG ou WebP reconnus au contenu, 5 Mo au plus, non réduite
  (4D fait une vignette de 130 × 115). Image par défaut à afficher par l'interface (`PhotoEnregistree` faux).
- **Pièces jointes** : `GET`, `POST .../interactions/:idInteraction/documents`, `GET`, `DELETE .../documents/:idDocument` ;
  20 Mo au plus, toujours téléchargées. Même nom : 409, sauf `?remplacer=true`. Envoi multipart, champ « fichier ».
- **Documents de la fiche** (01/01/2027, voir « Évolutions ») : `GET`, `POST /membres/:id/documents`, `GET`, `DELETE .../documents/:idDocument`, `GET /membres/:id/documents-interactions`.
- **Suppression** : `DELETE /membres/:id` (204), sans retour en arrière ; la confirmation est à faire par l'interface.
  **Refusée (409)** si : le PDF d'une facture ou d'un devis émis manque (`Documents`, hors « …_imp »), un brouillon de
  facture a un règlement, ou des personnes sont rattachées (facturation ou famille). Émis = `Statut` ≥ 2 (et `IDFacture`
  hors « Brouillon… ») : gardés. En préparation : supprimés avec leurs lignes. Fiche vidée et gardée, marquée par `DateSuppression` (colonne web, **à conserver si le schéma
  est régénéré**) ; toute requête sur les membres doit filtrer `DateSuppression: null`. Effacés : contacts, adresses propres,
  RIB, interactions et leurs documents, participations, groupes, envois de mails. Archive XData « Archivage Suppression »
  (`XType` « Membre ») : identifiant, nom, date,
  et référence, date et totaux des factures et devis gardés (justificatifs comptables). Les fiches du CA (`CA_Membres`) gardent leur copie du nom, comme dans 4D.
- **Graphique** (22/12/2026, `graphique-membres.service.ts`, `GET /membres/totaux-saisons` ; « Evolution du nombre de membres » de 4D) : bouton « Graphique »
  de la liste des membres. Par saison de gestion : nouveaux (date d'inscription), départs (date de sortie), effectif en fin de saison (courbe, sans total).
  Chaque saison de la première inscription à aujourd'hui. Prospects et membres supprimés exclus (dates effacées) ; sans date d'inscription : comptés à part.
  Écart avec 4D : effectif calculé pour chaque saison (4D cumulait et ne retirait pas les membres partis avant la première année affichée).
- **Import** (22/12/2026, `src/membres/import`, `START_ImportMembres` de 4D ; décisions de l'utilisateur : CSV par titres, doublons complétés, aperçu puis lignes valides, contacts en colonnes nommées) :
  - `POST /membres/import/analyse` (multipart « fichier », 5 Mo, 5 000 lignes) : aperçu, rien d'enregistré. `POST /membres/import/enregistrement` (même fichier, `Creer`, `Completer` annoncés) :
    analyse refaite dans une transaction, tables `Membres`, `Adresses`, `Contacts` verrouillées ; 409 si les totaux ont changé. Trace XData « Import membres » (`XType` « Membre », `XAlpha` = nom du fichier ; initiales, totaux, identifiants).
  - Fichier (`lecture-csv.ts`) : UTF-8 (BOM accepté), sinon Windows-1252 ; séparateur `;`, tabulation ou `,` d'après les titres ; guillemets RFC 4180. Colonnes reconnues **par leur titre**
    (casse, accents et ponctuation ignorés, synonymes : `COLONNES` de `analyse-import.ts`) ; titre inconnu : colonne ignorée et signalée ; « Nom » ou « Entreprise » obligatoire.
  - Chaque ligne contrôlée et mise en forme comme une saisie (nom en majuscules, téléphone, e-mail, SIREN, dates JJ/MM/AAAA ou AAAA-MM-JJ, naissance et inscription jamais futures) ;
    une erreur refuse la ligne, pas le fichier. Vide : Monsieur, actif, pas prospect, pays France. Contacts : colonnes « Tél perso », « Tél mobile », « Tél travail », « Mail perso », « Mail travail », « Autre ».
  - **Fiche existante** : même nom et prénom (entreprise : dénomination), casse et accents ignorés ; si la ligne a un code postal, la fiche doit l'avoir dans ses adresses ou n'en avoir aucune.
    Plusieurs fiches : ligne refusée. Même membre deux fois dans le fichier : la seconde refusée. **Seules les données vides sont remplies** (dates, type, SIREN, licence, notes, entreprise) ; une valeur
    différente est signalée, jamais remplacée (oui/non et civilité compris). Adresse ajoutée si elle est nouvelle et que le membre est son propre « Facturation à » ; sans rue, le code postal ne sert qu'à retrouver la fiche.
    Contact ajouté s'il manque (comparé sans espaces ni casse). Première adresse : courrier et facturation ; premier contact d'un type sans principal : principal.
  - Écran : bouton « Importer » de la liste des membres (`membre/ImportMembres.tsx`) : modèle CSV, aide, aperçu ligne par ligne (filtres), confirmation, export des lignes refusées
    (mêmes colonnes + erreurs, à corriger puis réimporter). Écarts avec 4D (ordre fixe de 21 colonnes) : défauts de 4D corrigés (prénom comparé à « Adresse 2 », e-mails mis en majuscules, rien vérifié).
- **Impression et export** (25/12/2026, inventaire 4D n° 4 ; `Membres_impression_form` et `Membres_impression_liste` de 4D) : `GET /membres/details` (même filtre, même
  recherche que la liste) : fiche sans notes ni RIB, adresse de courrier (celle du « Facturation à »), tous les contacts (à défaut ceux du payeur, `ContactsDe`), rattachements,
  `PhotoEnregistree`. Écran (`membre/sortiesMembres.ts`) : bouton « Imprimer » (liste en paysage : adresse, téléphone et e-mail, licence, certificat médical, assurance, droit à
  l'image ; ou annuaire avec photos, deux cartes par ligne) et « Exporter » (CSV, toutes les informations). Photos imprimées telles qu'enregistrées (non réduites : une longue liste
  peut être lourde). Tests : `test/membres.e2e-spec.ts` ; parcours `impression-membres.mjs`.
  **Colonnes au choix** (25/12/2026, inventaire 4D n° 9 ; `LBImpressionListe`, `ZLBColonnes*` de 4D) : « Imprimer », « Liste avec colonnes au choix… » (`ChoixColonnes.tsx`, moteur commun `colonnes.ts`) :
  27 colonnes (`COLONNES_MEMBRES` de `sortiesMembres.ts` : nom, état, photo, dates, adresse ou ses parties, contacts, pièces du dossier, rattachements, signature…), cochées
  et ordonnées par flèches, puis Imprimer (paysage au-delà de 6 colonnes) ou Exporter (CSV des mêmes colonnes, sans la signature). Par défaut : celles de la « Liste des membres ».
  Choix gardé **par utilisateur** (`src/preferences` : `GET`, `PUT /preferences/colonnes/:liste`, seule liste `membres` ; 60 clés au plus ; permis en lecture seule de la licence ;
  fiche XData « Préférences de listes <id> », `XType` « Préférences », effacée avec l'utilisateur ; aucune migration). Clé inconnue d'une version à l'autre : ignorée.
  Tableau à l'écran inchangé. Tests : `test/preferences.e2e-spec.ts` ; parcours `impression-membres.mjs`.
  **Autres listes** (25/12/2026) : bouton « Colonnes au choix » des **factures**, des **activités** et de la **caisse** (listes `factures`, `activites`, `caisse` de
  `/preferences/colonnes/:liste`, un choix par liste dans la même fiche). Même fenêtre (`frontend/src/ChoixColonnes.tsx`) et même moteur (`frontend/src/colonnes.ts` :
  `imprimerColonnes`, `exporterColonnes`, `colonneMontant`) : montants alignés à droite et **totalisés en bas** de la liste imprimée (en centimes). Factures : avoirs en négatif,
  reste vide pour un brouillon ; caisse : « Recette TTC » et « Dépense TTC » séparées, HT, TVA, TTC signés (dépense en négatif), origine (facture, don). Données de la liste
  affichée (filtres compris), aucune route nouvelle. Les impressions existantes (liste des factures et journal de caisse avec l'empreinte des sceaux) restent à part, inchangées.
  Parcours `colonnes.mjs`.
  **Étiquettes d'adresses** (25/12/2026, absentes de 4D ; `membre/Etiquettes.tsx`, aucune route) : « Imprimer », « Étiquettes d'adresses… », d'après la liste affichée. Planches A4
  (`FORMATS` : 3 × 8 en 70 × 37 et 70 × 36, 3 × 7 en 63,5 × 38,1, 2 × 7 en 99,1 × 38,1 ; cotes des fabricants **non mesurées** : essai sur papier ordinaire conseillé à l'écran,
  impression à 100 %), case de départ (planche entamée), décalage vertical et horizontal (± 20 mm) ; réglages gardés **par le navigateur** (`localStorage`, propres à l'imprimante
  du poste ; la case de départ revient à 1). Adresse de courrier (celle du « Facturation à »), localité et pays en majuscules (norme postale), nom « M. / Mme Prénom NOM »
  (entreprise : dénomination, puis la personne si elle a un prénom). **Une étiquette par foyer** (cochée d'office) : membres facturés à un même membre réunis, à son nom.
  Membres sans adresse écartés et comptés. Parcours `impression-membres.mjs`.
- **Groupes** (25/12/2026, inventaire 4D n° 1 ; bouton « Groupes » de 4D, tables `Groupes` et `Associations` sans migration, `src/groupes`) : `GET`, `POST /groupes`,
  `PUT`, `DELETE /groupes/:id` (membres non touchés), `POST /groupes/:id/duplication` (`Nom` ; mêmes membres), `GET /groupes/:id/membres`, `POST /groupes/:id/membres` (`Membres` ;
  déjà présents, supprimés et inconnus ignorés ; `Ajoutes`), `POST /groupes/:id/membres/retrait` (`Retires`). Ouvert à tous. Nom obligatoire et unique (casse et accents ignorés,
  `fr_ci_ai`, verrou « Groupes/nom »). `NbMembres` : membres non supprimés (la suppression d'un membre le retire déjà de ses groupes). **Filtre `groupe`** de `GET /membres`
  (et de `details`, du publipostage). Écran (`membre/Groupes.tsx`) : bouton « Groupes » de la liste des membres (création, renommage, copie, suppression ; ajout par recherche ou de
  la **liste affichée** entière, comme « associer tous » de 4D ; retrait des cochés) ; liste « Tous les groupes » à côté de la recherche. Tests : `test/groupes.e2e-spec.ts` ; parcours `groupes.mjs`.
- **E-mail aux membres** (publipostage, 25/12/2026, inventaire 4D n° 2 ; « Maileur » de 4D, `membres/publipostage.*`) : destinataires = **liste affichée** (filtre, recherche,
  groupe) ; `GET /publipostage` (destinataires avec l'adresse, la leur sinon celle du « Facturation à » ; historique : 50 derniers messages sans membre ni fiche d'origine, ceux
  de 4D compris), `GET /publipostage/etat`, `GET /publipostage/:id` (texte et destinataires, pour le relire ou le reprendre), `POST /publipostage` (multipart comme la convocation :
  `Objet`, `Texte`, `Membres` retenus, pièces « pieces » 10 fichiers et 10 Mo, en mémoire seulement ; 202), `POST /publipostage/arret` (permis en lecture seule). Écarts avec 4D :
  ~~un message par adresse~~ (**depuis la 0.9.13 : lots de 50 en Cci**, voir « Évolutions du 30/12/2026 »), pas de brouillon enregistré, pièces jointes non gardées. **Moteur commun avec la convocation**
  (`messagerie/envoi-serie.service.ts`, `envoi-serie.regles.ts`) : **un seul envoi en série à la fois**, convocation et publipostage confondus (même rythme pour le serveur SMTP).
  Écran : bouton « E-mail » de la liste des membres (`membre/Publipostage.tsx`), texte proposé « Bonjour, … Cordialement, <association> », historique avec « Voir » et « Reprendre
  l'objet et le texte ». Tests : `test/publipostage.e2e-spec.ts` (convocation inchangée : `test/convocation.e2e-spec.ts`) ; parcours `groupes.mjs`.
- **Anniversaires et fête du jour** (25/12/2026, inventaire 4D n° 3 ; `Anniversaires_Calcul`, `Anniversaire_Affiche`, `ZfJourDeFete` de 4D) : `GET /membres/anniversaires`
  (`Fete`, `Prochain` : date, `DansJours`, membres et âge atteint). Membres actifs, ni sortis ni supprimés, avec une date de naissance ; seule la **prochaine date** (aujourd'hui compris,
  année glissante), comme 4D ; né un 29 février : 1er mars les années non bissextiles (comme 4D). Fêtes : jours fériés français (`anniversaires.regles.ts`, Pâques par l'algorithme de
  Meeus), **Toussaint ajoutée** (absente de 4D), Vendredi saint et Saint-Étienne si l'option `DroitLocal` est cochée ; la fête personnelle du 17 mars de 4D n'est pas reprise.
  Écran : bandeau au-dessus des filtres de la liste des membres (`membre/Anniversaires.tsx`), nom cliquable (ouvre la fiche). Tests : `anniversaires.regles.spec.ts`,
  `test/membres.e2e-spec.ts` ; parcours `anniversaires.mjs`.
- **Filtre « Factures non payées »** (`impayes`, 25/12/2026) : membres « Facturation à » d'au moins une facture émise ou payée en partie, hors avoirs (même règle que le filtre « impayées » des factures).
  Dans 4D, ce bouton (« mauvaisPayeur ») était dans la liste des factures.

## Module Activités et participations (fait, `src/activites`)
- Routes : `GET /activites` (`filtre` = `toutes`, `avenir` ; `recherche` dans code et description), `GET`, `PUT`, `DELETE /activites/:id`, `POST`.
- Nouvelle activité : quantité 1, taux de TVA par défaut des paramètres ; taux choisi dans la liste (taux libre côté serveur, 0 à 100).
- `Code` obligatoire et unique (casse et accents ignorés) ; `Duree` s'appelle « Quantité » à l'écran, comme dans 4D.
- Prestation = sans dates ; une activité sans aucune date devient une prestation (4D). Écran : nouvelle activité = **prestation sans date** par défaut (demande du 25/12/2026) ; case « Ouvre droit à reçu fiscal » (ancien libellé « Cotisation ouvrant droit à reçu fiscal »). Fin avant début refusée (accepté dans 4D).
- Duplication : faite par l'interface, code à saisir (4D met « - », impossible deux fois avec un code unique).
- `DELETE` supprime aussi les participations, comme 4D, mais seulement si `?participations=` donne leur nombre exact, sinon 409.
- TVA : taux ou motif d'exonération, selon le régime de l'association (voir « Régimes de TVA »).
- **Participations** (`participations.service.ts`) :
  - Côté activité : `GET /activites/:id/participations`, `GET /activites/:id/candidats` (`recherche`, `sansEntreprises`),
    `POST /activites/:id/participations` (`Membres`, déjà inscrits ignorés), `POST .../participations/retirer`,
    `PUT .../participations/presence` (`Participations`, `Present`). Écrans Attribution et Participations de 4D réunis.
  - Côté membre : `GET`, `POST /membres/:id/participations`, `PUT`, `DELETE .../:idParticipation` ; `NbAbsences` = non présent
    à une activité déjà commencée (cf_Membres). `DatePresta` par défaut : date de début de l'activité ; `Detail` remplace la description.
  - Un membre n'est inscrit qu'une fois à une activité datée (choix web : 4D ne le vérifie qu'à l'attribution en masse) ;
    une prestation peut être répétée. Membres supprimés exclus.
  - Feuille de présence imprimée par le navigateur (logo, nom de l'association, participants, case Présent).
  - Libellés (27/12/2026, demande de l'utilisateur : une prestation n'a pas de « participants ») : colonne « Inscrits / fournies » (prestation : « N fois », nombre de participations) ;
    prestation : bouton et fenêtre « Bénéficiaires », sans case Présent, « Tous présents/absents » ni feuille de présence (présences gardées en base, non affichées).
- **Export** (`Export_Activites`) : bouton « Exporter la liste », fait par l'interface à partir de la liste affichée (filtre et
  recherche compris, toutes pages). `frontend/src/csv.ts`, à réutiliser pour factures, caisse et dons : `;`, virgule décimale,
  montants avec centimes et « € » (`enEuros`, demandé le 21/12/2026 : le tableur affichait « 12 »), UTF-8 avec BOM, textes commençant par `=`, `+`, `-` ou `@` précédés d'une apostrophe (formules neutralisées).
  Écart avec 4D : titres de colonnes en clair, colonne « Inscrits » ajoutée.

## Régimes de TVA (fait, `src/parametres/tva.regles.ts`)
- Demandés le 21/12/2026 pour que le logiciel serve à toutes les associations. `aucune` : tout est taxé ; `293B` : franchise ; `261` : tout est
  exonéré, motif commun `MotifExoneration` ; `mixte` : chaque activité et chaque ligne a un taux **ou** un motif. Fondement du mixte :
  l'article 261 du CGI exonère opération par opération ; BOI-TVA-CHAMP-30-10-30-10, § 440 (opérations accessoires imposées au droit commun).
- `MotifTVA` : `261-7` (services aux membres), `261-4` (formation, 4-4°-a), `293B`, ou vide si un taux s'applique. Colonne web dans
  `Activites`, `LignesFacture` et `LignesDevis`, **à conserver si le schéma est régénéré**. À la reprise 4D : `293B` ou `261-7` selon l'option.
- `tvaApplicable` : seule règle, appliquée par le serveur à l'enregistrement d'une activité ou d'un brouillon (même règle dans `frontend/src/taux.ts`).
  Après un changement de régime, rien n'est modifié d'office : `GET /factures/tva-a-revoir` (alerte dans Paramètres, Facturation) et refus à l'émission.
- 0 % sans motif : refusé à l'émission, et dès la fiche activité en régime mixte. Client non membre avec `261-7` : simple avertissement.
- XML : un seul bloc « exonéré » permis (BR-E-01) ; deux motifs = deux textes réunis, sans code. PDF : renvois (1) et (2).
- Non géré : franchise 293 B **et** exonération 261 chez une même association (mention 293 B partout) ; droits à déduction (comptabilité).
- Textes des mentions à faire valider par un comptable.

## Module Factures (fait, `src/factures`)
- Lire `docs/ANALYSE_DEVIS_FACTURES.md` avant de continuer : règles de 4D, points faibles, étapes, décisions prises, essai technique.
- Fait : brouillons, **émission**, **règlements**, **avoirs** et **devis** (module à part, voir plus bas). Étape 7 faite : envoi, export, contrôle des sceaux.
- Routes : `GET /factures` (`filtre` = `toutes`, `brouillons`, `impayees`, `avoirs` ; `recherche` dans numéro et client ; `membre`), `POST /factures/totaux`
  (calcul sans enregistrer), `GET`, `PUT`, `DELETE /factures/:id`, `POST`. `PUT` et `DELETE` refusés (409) dès `Statut` ≥ 2.
- Client : toujours le « Facturation à » du membre choisi ; non modifiable ensuite. Fiche membre : factures du payeur.
- **Calcul** (`factures.regles.ts`) en centimes entiers ; l'interface ne calcule rien, elle appelle `/factures/totaux`.
  `Factures.TotalHT` = total **avant** remise (4D) ; l'API renvoie `HT` après remise. `Remise` (%) non nulle : fixe `RemiseCalculee`.
- Même activité choisie de nouveau : quantité + 1, fait par l'interface (4D ajoute une ligne) ; si code, description, prix ou TVA
  diffèrent, nouvelle ligne. Lignes libres jamais regroupées.
- `DateEmission` d'un brouillon = jour de création, remplacé par le jour de l'émission.
- **Émission** (`emission.service.ts`), sans retour en arrière ; « imprimer » = créer le PDF Factur-X, XML inclus (utilisateur, 21/12/2026) :
  - `GET /factures/:id/controle` (`Problemes` bloquants, `SansEmail`, `Avertissements`), `POST /factures/:id/emission` (`TTC` affiché,
    refus s'il a changé ; `SansEmail` accepté ou non), `GET /factures/:id/pdf` (émise : fichier enregistré ; brouillon : épreuve marquée
    « BROUILLON », sans XML ni numéro).
  - Tout ou rien, dans une transaction : contrôles (`controles.ts`), numéro `AAAA-NNNNN` (verrou, plus grand + 1, repart à 1 chaque
    année), PDF écrit sur le disque et dans `Documents` (`RefTable` 16, `Nom` = numéro, **sans le nom du client**), totaux, sceau.
    Refusée si la dernière facture est datée après le jour du serveur. Fuseau horaire : `TZ=Europe/Paris` dans l'image Docker.
  - `document-facture.ts` : contenu unique dont viennent le PDF (`facture-pdf.ts`, `pdfkit`) et le XML (`facturx-xml.ts`).
  - Sceau (`sceau.ts`, `Checksum` = `v1:` + SHA-256) : données, lignes (motif de TVA seulement s'il existe), PDF et sceau de la facture précédente.
    **Ne pas changer sa composition** sans passer à `v2`.
  - Écarts avec 4D : adresse du client obligatoire ; pays converti en code (`pays.ts`, inconnu = refus) ; échéance à 30 jours comme
    dans 4D, non enregistrée. Taux 0 % sans exonération refusé, comme dans 4D. Logo en couleurs CMJN refusé (PDF/A).
  - Cadre BT-23 toujours `S1` (services), comme dans 4D : confirmé le 21/12/2026 (prestations, formations, activités sportives ;
    aucune vente de biens).
- **Contrôle des sceaux** (`sceaux.service.ts`, `GET /factures/sceaux`, écran Paramètres, Contrôle des sceaux) : lecture seule. Signale facture, ligne ou PDF
  modifié, numéro manquant ou double, facture remise en brouillon ou supprimée. Factures de 4D : comptées à part, non vérifiables hors de 4D.
  Sans la clé des sceaux (voir ce titre), qui a accès à la base **et** connaît le calcul peut tout resceller. À voir avec la conformité (justificatif de l'éditeur).
- **Graphique** (`graphique.service.ts`, `GET /factures/totaux-saisons`, absent de 4D, demandé le 21/12/2026) : facturé, payé et reste TTC par saison d'émission ; facturé par activité
  (total de la facture partagé entre ses lignes, remise comprise). Brouillons, factures annulées et avoirs exclus.
- **Export CSV** (`Export_Factures`) : liste affichée des factures (avoirs en négatif) ou des devis, fait par l'interface.
- `IDFacture` d'un brouillon : « Brouillon - nom », comme dans 4D ; non affiché.
- Colonnes web, **à conserver si le schéma est régénéré** : `LignesFacture.Ordre` (rang ; à la reprise 4D, à remplir) et
  `Membres.SIREN` (contrôlé, effacé à la suppression du membre).
- Écarts avec 4D : prix négatif et quantité nulle refusés dès la saisie ; type 380 ou 386 (**factures d'acompte utilisées**,
  confirmé le 21/12/2026 ; `S1` accepté par les règles françaises). Suppression refusée si un règlement, un acompte ou un mouvement de caisse existe.
- **Factures d'acompte déduites, cadre S4** (fait le 25/12/2026 ; décisions de l'utilisateur, toutes selon la recommandation ; copie de la base avant :
  `_backup/base_avant_acomptes_2026-12-25`) :
  - Colonne web `Factures.DeduiteDansUUID` (migration `factures_acompte_deduit`, **à conserver si le schéma est régénéré**) : sur la facture d'acompte (386), la facture
    finale qui la déduit. Relations Prisma `oneFinale` / `allAcomptesDeduits`.
  - Méthode EN 16931 : la finale garde **toutes** ses lignes et toute sa TVA ; le TTC de chaque facture d'acompte s'ajoute au « déjà payé » (BT-113, avec l'acompte versé),
    chacune est citée (BG-3 : BT-25, BT-26), cadre BT-23 `S4` (BR-FR-CO-08 : jamais sur une 386). PDF : une ligne par facture d'acompte, puis « Net à payer ».
    XML vérifié le 25/12/2026 : schéma Factur-X 1.09, EN 16931 et BR-FR sans erreur.
  - Choix sur un brouillon de type 380 : `GET /factures/:id/acomptes-deductibles`, `PUT /factures/:id/acomptes-deduits` (`Factures`, liste vide = aucune). Déductibles : 386 émises,
    non annulées, du même client, libres (ou reliées à ce brouillon, ou à une facture annulée). Une non payée reste due sur elle-même (signalé). Vérifié de nouveau à l'émission
    (verrou sur les factures d'acompte) ; total déduit + acompte jamais au-dessus du TTC.
  - Reste et statut de la finale : TTC − déduit − versé (`resteCentimes`) ; caisse : sa TVA moins celle des factures d'acompte (`actualiserCaisse`) ; graphique : finale comptée
    pour TTC − déduit ; reçu : somme nette, factures d'acompte citées.
  - **Hors du sceau** (inchangé, v1/v2) : le PDF scellé porte déjà la déduction. Annuler (avoir) une facture d'acompte : refusé tant qu'une finale non annulée ou un brouillon la déduit.
    Finale annulée : ses factures d'acompte redeviennent déductibles ; « Refaire » les reprend (le lien passe au nouveau brouillon ; la fiche de la facture annulée ne les liste
    plus, son PDF si). Brouillon supprimé (ou membre supprimé) : liens retirés.
  - Écran : section « Factures d'acompte déduites » de la facture (`factures/AcomptesDeduits.tsx`) ; sur une facture d'acompte, lien vers la finale.
  - Tests : `emission.spec.ts`, `test/factures.e2e-spec.ts` (« factures d'acompte déduites (S4) ») ; parcours navigateur.
- **Règlements** (`reglements.service.ts`, `reglements.controller.ts`) : `POST /factures/:id/reglements`, `PUT .../:idReglement`,
  `POST .../:idReglement/retrait`, `GET /factures/imputations`. Chaque appel renvoie la fiche (`Reglements`, `Corrections`, `Reste`, `Acompte`).
  - Même route pour un **acompte** : sur un brouillon, il n'existe que dans `Caisse` (`ReglementUUID` = facture, comme dans 4D) et
    `Factures.Acompte` en est la somme ; figé à l'émission (imprimé et scellé). Règlement : `Reglements` + `Caisse` (`ReglementUUID` = règlement).
  - Jamais plus que le reste à payer (verrou sur la facture). Statut recalculé : 2, 3 ou 4 ; 4 dès l'émission si l'acompte couvre tout.
  - Correction ou retrait : motif obligatoire, trace dans `XData` (`XNom` « Correction règlement », `XAlpha` = facture ; avant, après, initiales).
    Refusés si le mouvement est vérifié ou clos : le module Caisse devra verrouiller la ligne avant de la vérifier.
  - `caisse-facture.ts` : HT et TVA de chaque mouvement répartis sur les montants cumulés (4D : TTC seul) ; texte **sans le nom du client**.
  - Interface : bouton « Régler » dans la liste (et la fiche membre) sans ouvrir la facture ; dans la facture, bouton d'ajout dans l'en-tête, toujours
    visible, et règlements au-dessus du détail (demandé le 21/12/2026).
- **Reçu** (`recu.service.ts`) : `POST` et `GET /factures/:id/recu`, facture entièrement payée seulement. PDF enregistré (`Documents`, `RefTable` 17,
  « Reçu 00001 »), numéro = plus grand + 1. Un règlement corrigé l'annule (« Reçu 00001 annulé », gardé) ; le suivant a un nouveau numéro.
- **Avoirs** (`emission.service.ts`, `annuler`) : `GET /factures/:id/avoir/controle`, `POST /factures/:id/avoir` (`Motif`, `ARembourser` affiché,
  `SansEmail`), `POST /factures/:id/refaire` (nouveau brouillon depuis une facture annulée).
  - Annulation **totale** seulement, en une transaction : avoir (type 381, mêmes lignes, montants positifs, même suite de numéros) émis et scellé,
    facture passée à `Statut` 5. Contenu, PDF et sceau de la facture inchangés. Un avoir ne s'annule pas.
  - `Factures.FactureOrigineUUID` (unique, colonne web, **à conserver si le schéma est régénéré**) : facture annulée ; dans le XML (BT-25, BT-26), le PDF et le sceau.
  - TVA de la facture d'origine reprise même si le régime a changé. Pas de RIB ni de pénalités sur le PDF ; mentions gardées dans le XML.
  - Facture déjà payée (refusée dans 4D) : l'avoir porte la somme à rembourser (acompte + règlements). Remboursement : mêmes routes que les
    règlements, sur l'avoir ; `Reglements.Montant` positif, `Caisse` en **recette négative** (HT, TVA, TTC), comme l'annulation d'acompte de 4D.
  - `Statut` d'un avoir : 2 à rembourser, 3 remboursé en partie, 4 soldé. Dans la liste, ses montants sont négatifs.
  - Refusé si le client a été supprimé (nom et adresse absents de la base). Avoir partiel : non géré.
- Membre : suppression refusée si un brouillon a un acompte en caisse ; un reçu ne compte pas comme PDF de la facture.
- À confirmer par un comptable : un acompte versé avant une prestation demande en principe une **facture d'acompte** (386), pas un simple acompte.

## Module Devis (étape 6 faite, `src/devis`)
- Mêmes calculs, contrôles et PDF que les factures : `DevisService` et `EmissionDevisService` réutilisent `FacturesService` et `EmissionService`.
- Routes : `GET /devis` (`filtre` = `tous`, `brouillons`, `attente`, `acceptes`, `refuses` ; `recherche` ; `membre`), `GET`, `PUT`, `DELETE /devis/:id`, `POST`,
  `GET .../controle`, `GET .../pdf`, `POST .../emission` (`TTC` affiché), `.../acceptation`, `.../refus`, `.../duplication`. Totaux : `POST /factures/totaux`.
- `Statut` : 0 et 1 brouillon, 2 émis (« En attente »), 3 accepté, 4 refusé. Rien ne se modifie à partir de 2 ; refus sans retour, comme dans 4D.
- Client : le « Facturation à » du membre choisi, comme pour une facture (4D : le membre lui-même, mais avec les adresses du payeur).
- **Émission** : numéro `DAAAA-NNNNN` (suite propre aux devis, verrou, repart à 1 chaque année ; numéros 4D `AAAAMM-xxx` ignorés), daté du jour,
  PDF/A-3b sans XML ni sceau, dans `Documents` (`RefTable` 30). Pied : `ConditionsSpecifiques`. Cadre à signer, avec la mention manuscrite « Bon pour accord » (demandé le 21/12/2026, absent de 4D). Validité proposée : option `DevisValiditeMois`, 3 mois au départ (4D : 3 ou 2), jamais déjà passée.
  E-mail de l'association non exigé (il l'est pour une facture).
- **Acceptation** : crée un brouillon de facture de même contenu, remarque « Conforme au devis … ». Une seule facture par devis (`Factures.DevisUUID`) ;
  recréée si le brouillon a été supprimé. Un devis expiré peut être accepté (signalé). Si le régime de TVA a changé, la facture suit le nouveau régime et l'interface le signale.
- Client supprimé : devis émis et PDF gardés ; plus de facture ni de copie possibles.
- Colonnes web, **à conserver si le schéma est régénéré** : `LignesDevis.Ordre` (à la reprise 4D, à remplir) et `Factures.DevisUUID`.
- Option `DevisActif` fausse : rubrique et onglet masqués, rien d'effacé, routes toujours ouvertes.

## Module Caisse (fait, `src/caisse`)
- Lire `docs/ANALYSE_CAISSE.md` avant de continuer : règles de 4D, points faibles, décisions A à E prises, étapes.
- **Logiciel de caisse sécurisé** (article 286 du CGI) : `docs/ANALYSE_CONFORMITE_CAISSE.md` (27/12/2026) : **non conforme** aujourd'hui (correction libre avant vérification, sceau seulement à la vérification, ni heure, ni clôtures journalière et mensuelle, ni archive) ; **aucune attestation de l'éditeur à délivrer** avant les décisions et développements qu'elle décrit.
  **« Aide au suivi »** (27/12/2026, demande de l'utilisateur) : section « Caisse » des conditions d'utilisation (`VERSION_CONDITIONS` 2026-12-27 : non certifiée ni attestée, l'association reste seule responsable) ; bandeau en haut de la caisse si le régime de TVA est `aucune` ou `mixte` (fermable, lien vers le guide) ; guide : page Caisse (section « Une aide au suivi, pas une caisse certifiée ») et questions fréquentes. Parcours `caisse.mjs`.
- Journal de **toutes** les recettes et dépenses. Routes : `GET /caisse` (`filtre` = `tous`, `recettes`, `depenses` ; `du`, `au`, `imputation`, `recherche`),
  `POST /caisse`, `PUT /caisse/:id`, `PUT /caisse/:id/classement` (pièce et imputation), `POST /caisse/:id/retrait` (`Motif`), `GET /caisse/corrections`.
- Mouvement manuel : montant TTC positif, le sens décide ; HT = TTC - TVA, calculé par le serveur. Association exonérée : pas de TVA sur une recette.
- Mouvement lié (`ReglementUUID`) : classement seul en caisse, imputation reportée sur le règlement ; le reste se corrige dans la facture. Non duplicable (4D : si).
- Trace de chaque modification ou retrait : XData « Correction caisse » (`XAlpha` = mouvement ; avant, après, motif, initiales).
  `GET /caisse/corrections` (`du`, `au` : jours des corrections), sans limite de nombre, règlements corrigés dans leur facture compris (HT et TVA non gardés) ; impression et export CSV faits par l'interface (demandés le 21/12/2026).
  Impressions du navigateur : `frontend/src/impression.ts`, commun avec la feuille de présence.
- Verrous toujours dans l'ordre facture, puis caisse. `DateCloture` = date de **vérification** dans 4D, pas une clôture d'exercice (voir « Clôture des exercices »).
- **Vérification** (`verification.service.ts`) : `POST /caisse/verification` (`Mouvements`, `Total` affiché, refus s'il a changé), sans retour. Fige aussi le règlement lié.
  `RangVerification` (suite sans trou) et `Checksum` (`sceau-caisse.ts`, `v1:` : contenu, sens compris, et sceau précédent). Imputation **hors du sceau**, pour rester
  renommable. **Ne pas changer sa composition** sans passer à `v2`. Trace XData « Vérification caisse » (`XEntier` = dernier rang : révèle la suppression des derniers).
- **Contrôle** : `GET /caisse/sceaux`, écran Paramètres, Contrôle des sceaux (avec les factures). Sceau `v2:` avec la clé des sceaux, une fois créée.
- **Mouvement inverse** : `POST /caisse/:id/annulation` (`Motif`), mouvement vérifié seulement, une seule fois ; même sens, montants négatifs, daté du jour, vérifié aussitôt.
  Facture émise : un `Reglements` **négatif** compense le règlement (ou l'acompte imprimé), la somme redevient due, le reçu est annulé. Facture déjà annulée : la somme à
  rembourser sur l'avoir baisse ; refusé si elle a déjà été remboursée. Le PDF de l'avoir garde l'ancienne somme.
  Les paires annulées sont exclues du statut, de la répartition de TVA et du reçu (`sansAnnulations`). Mouvement venu d'un don : le don devient annulé.
- Colonnes web, **à conserver si le schéma est régénéré** : `Caisse.RangVerification`, `Caisse.AnnuleUUID`, `Reglements.AnnuleUUID`.
- **Justificatifs** (`justificatifs.service.ts`, absents de 4D) : `GET`, `POST /caisse/:id/justificatifs`, `GET`, `DELETE .../:idDocument`. Table `Documents`, `RefTable` 19.
  PDF, JPEG, PNG ou WebP reconnus au contenu, 20 Mo au plus, affichés dans le navigateur ; même nom : « nom (2) », jamais de remplacement. Aussi à la création d'un mouvement.
  Bouton ou glisser-déposer (`caisse/ZoneJustificatif.tsx`, demandé le 21/12/2026).
  **Corrigé le 23/12/2026** (signalé par l'utilisateur) : plusieurs fichiers lâchés **sur le bouton** « Choisir des fichiers » étaient envoyés deux fois (le bouton est une zone d'envoi
  dans la zone de dépôt : les deux traitaient le lâcher). Fichiers déjà reçus mémorisés (`WeakSet`) ; vaut aussi pour les documents d'un mandat. Essayé dans l'image Docker.
  Mouvement vérifié : ajout permis, suppression refusée. Suppression avant vérification : fichier effacé, nom gardé dans les corrections. Un mouvement ou un règlement
  dont le mouvement a un justificatif ne se retire pas (`exigerSansJustificatif`). **Hors du sceau** : le contrôle ne signale pas un justificatif changé ou absent du disque.
- **Imputations** (`imputations.service.ts`) : `GET /caisse/imputations` (codes utilisés, renommages faits), `POST /caisse/imputations/renommage` (`Ancien`, `Nouveau`, `Fusion`).
  Mouvements vérifiés et règlements compris ; variantes de casse et d'accents réunies ; code d'arrivée déjà utilisé : 409 sans `Fusion`. Trace XData « Renommage imputation »,
  avec l'ancien code de chaque ligne. Les mouvements vérifiés dans 4D et renommés ici ne seraient plus contrôlables dans 4D (son sceau contient l'imputation).
- **Solde de départ** (décision D, faite le 25/12/2026 ; un seul solde, banque et espèces réunies) : `SoldeDepart` et `DateSoldeDepart` dans la fiche Facturation
  (`PUT /parametres/facturation` : absents = inchangés ; date vide = pas de solde ; jamais future ; négatif permis). `GET /caisse/solde` : solde de départ + recettes
  − dépenses datées du jour de départ (compris) à aujourd'hui, filtres ignorés ; `Solde` null sans date. Écran : Paramètres, Facturation (section « Solde de départ
  de la caisse ») ; caisse : « Solde au JJ/MM/AAAA » à droite des totaux (infobulle : détail). Tests : `test/caisse.e2e-spec.ts` ; parcours `solde.mjs`.
- **Graphique** (`GET /caisse/totaux`) : recettes, dépenses et résultat TTC par **saison de gestion**, ou par imputation ;
  5 dernières saisons au départ (4D : 2 années civiles), tableau des montants dessous, impression. Dessin commun avec les factures : `frontend/src/graphiques`, SVG sans bibliothèque. Mouvements sans date exclus. Graphiques des dons et des membres : faits (voir Dons et Membres). Fenêtre commune : `unite` `nombre` (sinon euros) et `sansTotal` par série. Mouvement d'un don : bouton vers le don, annulation permise (le don est annulé).

## Module Dons (étapes 1 à 3 faites, `src/dons`)
- Lire `docs/ANALYSE_DONS.md` : cadre légal, décisions A à G (21/12/2026), étapes.
- Routes : `GET /dons` (`annee`, `recherche` : chaque mot dans nom, prénom ou numéro), `GET`, `PUT /dons/:id`, `POST /dons`,
  `POST /dons/:id/retrait` (`Motif`, mouvement non vérifié), `POST /dons/:id/annulation` (`Motif`, mouvement vérifié : mouvement inverse).
- Colonnes web de `Donateurs`, **à conserver si le schéma est régénéré** : `Entreprise` (`Nom` = dénomination) et `MembreUUID` (vidé à la suppression du membre ;
  le don garde nom et adresse, justificatif fiscal). Le reste dans `cerfaDon` (format web : adresse, nature, forme, détail, paiement ; **à convertir à la reprise 4D**).
- Numéro `00001` : plus grand + 1 (numéros retirés compris, trace XData « Retrait don »), verrou. 4D : nombre de fiches + 1, doublons possibles.
- Natures : numéraire, titres cotés, abandon de revenus, frais de bénévole, en nature ou autre (description obligatoire). Entreprise : numéraire ou nature.
- **Caisse** : don en numéraire = mouvement dès l'enregistrement (décision C ; 4D : à l'impression du CERFA), sauf `DonSansCaisse`. `ReglementUUID` = don,
  description « Don n° 00001 » **sans le nom**, TVA nulle. Corrigé depuis le don, tracé dans les corrections de la caisse. Mouvement vérifié : montant, date, nature,
  paiement et imputation figés ; nom et adresse corrigeables ; annulation par mouvement inverse (relié au don, qui devient « annulé »). Verrous : don, puis caisse.
- **Réglages des reçus** (`recus-fiscaux.service.ts`, fiche XData « Reçus fiscaux ») : `GET`, `PUT /parametres/recus-fiscaux`, `GET .../organismes`. RNA (rappelé : il se saisit dans l'Association depuis le 24/12/2026), pays,
  objet, type d'organisme (`organismes.ts` : textes des modèles 11580*05 et 16216*03), dates propres au type, articles 200, 978, 238 bis, signataire,
  **IFI (article 978)** réservée par la loi à une liste d'organismes (lue dans le BOFiP BOI-PAT-IFI-40-20-10 le 22/12/2026 ; Légifrance refuse la lecture
  automatique, texte de l'article non relu) : `IFI` de chaque type = `oui`, `non` (case grisée, refus 400, et `Manques` si un ancien réglage l'avait cochée)
  ou `selon` (« Association ou fondation reconnue d'utilité publique », patrimoine, création d'entreprises, Union européenne : condition affichée),
  confirmation du droit (datée, initiales ; à refaire si le type ou les articles changent). `Manques` : ce qui bloquera les reçus. Signature : image
  `signature` de `/parametres/images` (absente de 4D). Écran Paramètres, Reçus fiscaux.
- Interface : rubrique Dons (si `DonActif`), liste (année, recherche, totaux hors dons annulés, export CSV), fenêtre de saisie (membre facultatif, coordonnées
  recopiées), bouton « Don n° … » en caisse. Imputation d'un nouveau don : celle du dernier don en caisse, sinon « DONS » (`GET /dons/imputation-proposee`,
  demandé le 21/12/2026), facultative et modifiable.
- Signature électronique des PDF : étudiée le 21/12/2026, **non retenue** pour l'instant (décision de l'utilisateur).
- **Reçu des particuliers** (`recus.service.ts`, `recu-fiscal-pdf.ts`, étape 2 faite le 21/12/2026) : `GET /dons/:id/recu/apercu` (spécimen sans numéro, même si les
  réglages sont incomplets), `POST /dons/:id/recu` (émission), `GET /dons/:id/recu` (PDF), `POST /dons/:id/recu/annulation` (`Motif`).
  - Table web `RecusFiscaux` et colonne `Donateurs.RecuUUID` (reçu en vigueur), **à conserver si le schéma est régénéré**. `Contenu` : tout ce qui est imprimé, figé ;
    `Dons` : liste, prête pour le reçu annuel. Numéro `AAAA-NNNNN` par année d'émission (verrou `Recus/numero`), `Rang` sans trou pour le sceau.
  - PDF dessiné (A4, une page) avec toutes les mentions du 11580*05, renvois compris ; PDF/A-3b ; `Documents` `RefTable` 20, `RefUUID` = reçu, nom sans le donateur.
  - Sceau `sceau-recu.ts` (`v1:`, JSON aux clés triées : jsonb ne garde pas l'ordre).
  - **Contrôle des sceaux des reçus** (`sceaux-recus.service.ts`, `GET /dons/sceaux`, écran Paramètres, Contrôle des sceaux ; fait le 22/12/2026), lecture seule :
    sceau recalculé (contenu relu du jsonb, PDF, sceau du rang précédent), rangs sans trou, numéros par année (`numerosManquants` des factures), PDF présent ;
    reçu en vigueur : chaque don rattaché (`RecuUUID`) au même montant, aucun don en plus ; reçu supprimé (PDF noté sans reçu) ; don rattaché à un reçu supprimé
    ou annulé. Annulation hors du sceau (vient après). Sceau `v2:` avec la clé des sceaux, une fois créée.
  - Refus : réglages incomplets (`Manques`), don annulé, adresse incomplète, IFI seule pour une autre nature que numéraire ou titres.
  - **Reçu des entreprises** (16216*03, fait le 21/12/2026) : mêmes routes, choisi d'après `Donateurs.Entreprise` ; même suite de numéros ; `RecusFiscaux.Entreprise` vrai.
    Dons en nature (valeur et description exhaustive = `Detail`) et versements (formes cochées) séparés, total, date ou période. Exige l'article 238 bis
    coché, le SIREN et la forme juridique. Textes des types d'organisme : colonne « Entreprises » de `organismes.ts`. Dessin commun : classe `Dessin`.
  - **Reçu annuel ou par période** (décision E, fait le 22/12/2026) : `GET /dons/recus-periode` (`du`, `au` : un an au plus) donne les dons sans reçu en vigueur,
    réunis par donateur (même membre ; sinon nom, prénom et code postal, casse et accents ignorés ; dénomination et SIREN pour une entreprise), avec ce qui
    bloquerait chaque reçu (`Probleme`). `GET /dons/recus-periode/apercu?dons=…` (spécimen), `POST /dons/recus-periode` (`Dons`) : un reçu, même suite de numéros.
    Coordonnées du don le plus récent. Particulier : dons d'une même année civile (sinon refus) ; cases cochées pour chaque forme, nature et paiement présents ;
    IFI cochée seulement si tous les dons y ouvrent droit. Entreprise : période libre (renvoi 9 : pas à cheval sur deux exercices, rappelé à l'écran),
    nature et versements additionnés. Page 2 : détail des dons. L'annulation, faite depuis n'importe lequel de ses dons, les libère tous.
    `Contenu` des particuliers : `Formes`, `Natures`, `Paiements` (listes) depuis le 22/12/2026 ; les reçus émis avant gardent `Forme`, `Nature`, `Paiement`.
    Écran : bouton « Reçus annuels » de la liste des dons (période, cases, spécimen, émission de plusieurs reçus, refus listés).
  - Précision lue sur les modèles : « reconnue d'utilité publique par **arrêté** en date du » (pas « arrêté préfectoral »), corrigé.
  - **Vérification en caisse exigée** (22/12/2026) : un don qui a un mouvement de caisse (argent) n'a de reçu qu'une fois ce mouvement vérifié (argent encaissé).
    Sans mouvement (nature, frais, ou option `DonSansCaisse`) : rien à attendre. Aussi pour le reçu annuel (`Probleme` du groupe).
  - **Avant de délivrer** : `GET /dons/:id/recu/controle` (`Problemes` réunis : reçu existant, réglages, caisse, don ; `Apercu` : spécimen possible). La fenêtre
    « Délivrer » (`dons/FenetreRecu.tsx`) montre le spécimen dans la page et les problèmes ; bouton grisé tant qu'il en reste.
  - Tant qu'un reçu vaut : don non modifiable, non retirable, non annulable (ni depuis la caisse). Annulation du reçu : PDF et numéro gardés (« annulé »), motif et initiales.
  - **Récapitulatif de la déclaration** (article 222 bis, fait le 22/12/2026) : `GET /dons/recapitulatif` (`du`, `au`). Dons **perçus** pendant la période, non annulés,
    couverts par un reçu en vigueur : montant (arrondi à l'euro pour la déclaration) et nombre de reçus, particuliers et entreprises à part ; aucun nom. Signale les dons
    sans reçu (non comptés) et les reçus couvrant aussi des dons hors période (comptés une fois). Reçus annulés exclus. Écran « Récapitulatif » de la liste des dons :
    l'année dernière par défaut, saisons proposées si l'exercice n'est pas l'année civile, impression, délai et lien vers
    [la page de l'administration](https://www.impots.gouv.fr/professionnel/declaration-des-dons-et-recus).
  - **Registre** (22/12/2026 ; pièces à garder six ans, article L. 102 E du LPF) : bouton « Registre » de la liste des dons, pour une période (saisons proposées).
    Registre des dons : imprimé par l'interface depuis `GET /dons` (du plus ancien au plus récent, caisse, reçu, annulés barrés, totaux). Registre des reçus :
    `GET /dons/registre-recus` (`du`, `au` ; reçus émis dans la période, ordre des rangs, annulés avec date, initiales et motif), impression et export CSV ;
    numéros absents de la suite signalés (par année). Liste des dons : filtre « Sans reçu » / « Reçu délivré ».
  - **Envoi par e-mail** (22/12/2026) : `GET`, `POST /dons/:id/recu/envoi` (le don ; son reçu en vigueur part). Adresse : `Email` du don. Trace `Messages` avec
    `MembreUUID` nul si le donateur n'est pas membre, `RefUUID` = reçu (historique commun aux dons d'un reçu annuel). Reçu annulé : refusé, aussi s'il l'est
    pendant l'envoi (verrou). Lettre type `MailRecu` (absente de 4D), sinon remerciement court. Bouton « Envoyer » sous le numéro du reçu dans la liste.
    **Envoi groupé** (22/12/2026) : `GET /dons/recus/envois` (`du`, `au` : délivrance, un an au plus) donne les reçus en vigueur, l'adresse du don le plus
    récent (`cerfaDon.Email`) et le dernier envoi réussi. Fenêtre « Envoyer les reçus » de la liste des dons (`dons/EnvoiRecus.tsx`) : cochés d'office ceux qui ont
    une adresse et ne sont jamais partis ; l'envoi passe par la route d'un seul reçu (même texte, trace, refus si annulé), un à la fois.
    **Rythme** (demandé le 22/12/2026, `dons/rythmeEnvois.ts`) : 3 s entre deux messages, pause de 30 s après chaque série de 30 ; durée annoncée avant l'envoi ;
    avancement « n sur N » et compte à rebours de la pause ; arrêt à la première erreur ou à la demande. Essayé avec 31 messages (faux serveur) : 89 s pour 30, 30 s de pause.
    **Compteur** dans la liste des dons : « N reçus fiscaux pas encore envoyés par e-mail » (12 derniers mois, adresse présente, jamais partis), avec un bouton d'envoi ;
    la fenêtre s'ouvre sur la même période. Pas de file d'attente côté serveur : fenêtre fermée ou page quittée = envoi interrompu (les partis restent notés).
- **Reçu fiscal d'une cotisation** (25/12/2026, décisions de l'utilisateur 1 à 6, toutes selon la recommandation, point 3 corrigé ; `cotisations.*` du module dons,
  `src/factures/cotisation-verrou.ts`, `frontend/src/factures/RecuCotisation.tsx`) :
  - Migration `recu_cotisation` (ajout seul, dans `MIGRATIONS_AJOUT_SEUL`) : `Activites.CotisationRecu` (case « Ouvre droit à reçu fiscal », avertissement sur
    les contreparties ; absente de `PUT` : inchangée) et `Donateurs.FactureUUID`, **à conserver si le schéma est régénéré**.
  - `GET /factures/:id/cotisation` (analyse) et `POST` (préparation, 409 si un problème bloque) : facture 380 entièrement payée, sans facture d'acompte déduite, client non
    supprimé, règlements **vérifiés en caisse**. Montant : part TTC des lignes dont le code est une activité cochée (remise et TVA au prorata du TTC brut des lignes).
    **Une part par année civile de versement** (article 200 du CGI : sommes versées pendant l'année ; mouvements de caisse de la facture, annulations retirées), datée du
    dernier versement de l'année, paiement le plus fort. **Seule la « Participation CE » est écartée** (`Exclu` : le CE verse à la place du membre) ; chèques-vacances
    (ANCV), coupons et chèques sport, « Autre » comptent comme versés par le membre (décision du 25/12/2026 : ils lui appartiennent et sont remis en son nom ;
    aucun texte officiel trouvé dans un sens ou dans l'autre). Reçu des particuliers : ces paiements n'ont pas de case sur le modèle 11580, aucune case n'est
    cochée pour eux et ils sont écrits en clair (« Autre mode de versement », `Contenu.PaiementsAutres`, clé absente sinon) ; entreprises : case « Autre ».
    **À confirmer par un comptable.**
  - Chaque part = un **don** en numéraire (`FactureUUID`, membre « Facturation à », adresse de facturation, e-mail principal ; entreprise : dénomination et SIREN, reçu 16216),
    forme « autres » (**à confirmer par un comptable**), `Detail` « Cotisation, facture … », **sans mouvement de caisse** (l'argent y est par les règlements). Le reçu se délivre,
    s'envoie, s'annule et entre dans le récapitulatif et le registre comme celui de tout don. Pas de contrôle de l'exercice clos (aucune écriture d'argent).
  - Don de cotisation : non modifiable (409), retirable (puis à préparer de nouveau). Tant qu'il existe, **avoir, correction ou retrait de règlement et mouvement inverse
    de la caisse refusés** (`exigerSansDonCotisation`).
  - Écran : bouton « Reçu fiscal de la cotisation » d'une facture payée (option `DonActif`) : part, années, problèmes, « Enregistrer le don », puis « Délivrer le reçu »
    (fenêtre des reçus). Liste des dons : étiquette « Cotisation », caisse « Par la facture ». Tests : `cotisations.regles.spec.ts`, `test/cotisations.e2e-spec.ts` ;
    parcours `cotisation.mjs`.
- **Graphique** (22/12/2026, `graphique-dons.service.ts`, `GET /dons/totaux-saisons` ; 4D : par année civile) : bouton « Graphique » de la liste des dons, fenêtre commune
  `frontend/src/graphiques`. Par saison de gestion (date du don) : particuliers et entreprises, total dans le tableau ; par nature. Avec ou sans reçu ; dons annulés
  exclus (mouvement de caisse compensé) ; `Nombre` renvoyé mais non affiché (les tableaux sont en euros).
- **Veille des modèles** (`parametres/veille-formulaires.ts`) : à la lecture des réglages, si la dernière vérification a plus de 30 jours, lecture en arrière-plan des
  pages impots.gouv.fr des formulaires 2041-RD et 2041-MEC-SD (rien n'est envoyé ; hors tests ; `VEILLE_FORMULAIRES=non` la coupe). Nom du PDF publié comparé à la version
  imprimée (`2041-rd_4298`, `2041-mec-sd_4811`) ; différent : alerte dans les réglages et la liste des dons. Pas de mise à jour automatique (le reçu est dessiné par le code).
  Sans Internet ou page sans lien (impots.gouv.fr en maintenance le 25/12/2026) : rien ne bloque ; nouvel essai **6 heures après** au plus tôt (mémoire du serveur) ;
  jour du premier échec gardé dans la fiche (`EchecDepuis`, une écriture par série) ; **échecs pendant plus de 30 jours** : avertissement aux mêmes endroits (site en panne
  durable ou page changée de forme ; demandé le 25/12/2026). `VERIFICATION_MISES_A_JOUR=non` la coupe aussi (`veilleCoupee`), l'écran le dit ; documenté dans le guide.

## Clôture des exercices (faite le 25/12/2026, `src/cloture`)
- Lire `docs/ANALYSE_CLOTURE.md` (décisions du 25/12/2026 : saison de gestion, aucune condition, réouverture par un administrateur avec motif et trace, verrou et dossier).
- Exercice = saison de gestion ; clôturé dans l'ordre, une fois terminé. Fiche XData « Clôture exercice » (`XType` « Comptabilité ») ; dossier PDF scellé
  (`Documents` `RefTable` 101) sans nom de personne. Aucune migration.
- **Verrou** (`cloture/verrou.ts`, `exigerExerciceOuvert`) : caisse, règlements et acomptes, dons (argent) refusés (409) si une date (ancienne ou nouvelle) tombe dans un exercice clos ;
  **toute nouvelle écriture datée doit l'appeler** dans sa transaction. Mouvements d'une facture datés dans un exercice clos : figés (`actualiserCaisse`).
- Routes `GET /clotures`, `GET /clotures/apercu`, `POST /clotures` et `POST /clotures/:id/reouverture` (administrateur), `GET /clotures/:id/pdf`. Écran : Paramètres, Clôture.

## Reprise des fiches XData de 4D (faite le 25/12/2026, `src/reprise`, `frontend/src/parametres/Reprise4D.tsx`)
- Côté 4D : méthodes `Export_XData*` (`outils/reprise-4d`, voir son LISEZMOI) → dossier `export-xdata` (`xdata.json`, `images/`, `blobs/`). Essayées par l'utilisateur
  le 25/12/2026 sur sa base (3 158 fiches). Dossier `export_data/` du projet ignoré par Git (données sensibles).
- Décisions de l'utilisateur (25/12/2026) : **bouton administrateur** (Paramètres, Reprise 4D), **base neuve seulement**, fiches reprises en plus des réglages :
  post-it, sceaux 4D, archives de suppression (pas les journaux).
- Routes `POST /reprise/xdata…` **retirées le 25/12/2026** (décision A1 : une seule reprise, voir « Import ») ; l'écriture des fiches XData est devenue
  `ecriture-xdata.ts` (`ecrireXData`, `obstaclesBase`), appelée dans la transaction de la reprise complète. Base neuve = aucun membre, activité, facture, devis,
  mouvement, don, mandat, post-it ni archive, et aucune trace « Reprise 4D » ni « Reprise XData 4D » (ancienne) : une seule reprise.
- Conversion (`conversion-xdata.ts`, sans base, testée) : Configuration → Association (SIRET et n° de TVA contrôlés, sinon vides et signalés), Facturation
  (`Windependant` → `293B`, `horsChampTVA` → `261`, moyen de paiement, assureur ; **banque, IBAN, BIC hors XData** : à saisir), Options (modules, post-it,
  `news_delais` → délai), Messagerie (**jamais le mot de passe** ; connexion non sécurisée de 4D signalée) ; Logo (fichier PNG de l'export) ; lettres types (la plus
  récente : `mailFacture`, `conditionsSpecifiques`, sans style ; les autres signalées) ; « Temps max identification » ; fiche `15380*03` → Reçus fiscaux (`btType1` à `btType19`
  → types du web, `TYPES_4D` ; 4 et 16 sans équivalent exact, signalés ; droit à confirmer). Recopiés avec leur identifiant 4D : post-it (texte sans style, heure tirée de
  `XTexteSup`), « Archivage Suppression » (`XType` « Membre », `XObjet` = `NomComplet` + `Origine4D`), « Checksum » (`XType` « Archive 4D »). Ignorés et comptés :
  ensembles, clé RSA, compteurs, journaux, préférences de listes, licence 4D, Cerfa 13971, réglages techniques.
- Tests : `conversion-xdata.spec.ts`, `test/reprise.e2e-spec.ts` ; parcours `outils/essais/parcours/reprise.mjs` (`EXPORT_REPRISE=` dossier), essayé avec l'export réel.
- **Reprise des autres tables** : lire `docs/ANALYSE_REPRISE.md` (tables, données sensibles, étapes). Décisions du 25/12/2026, toutes selon la recommandation :
  une seule reprise (XData + tables + fichiers), utilisateurs repris (mot de passe 4D, **en clair dans 4D**, haché à l'import ; `Administrateur` = `AccesStructure`),
  dossier d'export en clair à supprimer après, factures 4D figées avec leur sceau, imputation de la caisse gardée pour le règlement, dons au CERFA imprimé marqués
  « reçu délivré par 4D », groupes repris (boîte mail, journal, notes non), envoi du dossier par paquets. Méthodes 4D d'export **essayées sur la base réelle le 25/12/2026** (sans erreur) ; constat et décisions sur
  les anomalies (règlements orphelins repris sans facture, fiches dépendantes orphelines non reprises, PDF reconstitués pour les factures 4D émises,
  9 factures `2026-0000N` scellées à l'import) : `ANALYSE_REPRISE.md` §7.
- **Conversion des tables (étape 3, faite le 25/12/2026)** : `tables-4d.ts` (lecture et contrôle de `manifeste.json` et des 22 `tables/<Table>.json` : toutes présentes,
  nombres conformes au manifeste, identifiants valides et uniques, fiches remises dans l'ordre `Rang4D`) et `conversion-tables.ts` (`planifierTables`, sans base).
  Entrées : tables, régime de TVA (fiche Facturation de la conversion XData), initiales du compte qui lance la reprise. Sortie : fiches Prisma (identifiants 4D gardés),
  `MotsDePasse` (en clair, à hacher), `RIB` (à chiffrer), `Fichiers` (photos et documents à enregistrer, chemin noté ensuite dans `Membres.Photo` / `Documents.Doc`),
  `PdfAReconstituer`, `ASceller` (ordre des numéros), `Repris`, `Ignores`, `Avertissements` (comptés, sans nom de personne).
  Règles : `Type` 0 → 380 ; motif de TVA d'un taux 0 tiré du régime (`aucune` : vide, signalé) ; `Ordre` des lignes = rang dans 4D ; première adresse de chaque membre
  = courrier et facturation ; téléphones remis en forme (sinon gardés, signalés) ; un principal par type ; rattachement vers un membre disparu → lui-même ;
  caisse : lien gardé vers un règlement, une facture (acompte) ou un don, retiré sinon ; règlement : imputation de son premier mouvement de caisse (E1) ;
  `cerfaDon` 4D → format web (nature, forme, paiement ; `Recu4D` si `ImpressionCERFA`) ; don rattaché au membre de même nom, prénom et code postal s'il est seul ;
  entreprise = ni civilité ni prénom ; mandat vide écarté ; date d'AG de 4D postérieure au début (AG qui termine) remplacée par celle du mandat précédent (premier : son début) ;
  utilisateur aux initiales d'un compte web existant non repris ; mouvement de caisse à `DateCloture` sans `Verifie` ni sceau dans 4D : date retirée (sinon figé
  et signalé « vérifié hors du logiciel » par le contrôle ; 2 dans l'export réel) ; `Administrateur` = `AccesStructure` ; PDF « …_imp » non comptés comme PDF de la facture.
  Essayée sur l'export réel (77 ms) : 2 643 PDF à reconstituer, 9 factures à sceller, 8 utilisateurs sans mot de passe ; aucun fichier manquant. Tests : `conversion-tables.spec.ts`.
- **Import (étape 4, fait le 25/12/2026)** : `reprise.service.ts`, `reprise.controller.ts`, `depot-reprise.ts` ; écran `frontend/src/parametres/Reprise4D.tsx`.
  - Routes (administrateur) : `POST /reprise/depot` (nouveau dépôt ; dépôts de plus de 12 h effacés), `POST /reprise/depot/:depot/fichiers` (multipart « fichiers » + `chemins`
    = liste JSON des `webkitRelativePath` ; 100 fichiers de 50 Mo par paquet ; `cheminDepot` ne garde que manifeste, tables, `fichiers/`, `export-xdata/xdata.json` et ses images,
    jamais un chemin qui sort du dépôt), `DELETE /reprise/depot/:depot`, `POST /reprise/analyse` (`Depot` ; aperçu, obstacles : base non neuve, fichier manquant, reprise en cours),
    `POST /reprise` (`Depot` ; 202), `GET /reprise/possible` (tous ; faux dès que la reprise est faite ou que la base a des données : **onglet Reprise 4D masqué**,
    demandé le 25/12/2026 ; l'onglet ouvert garde le compte rendu jusqu'au rechargement), `GET /reprise/etat` (`Etape` : preparation, fichiers, base, pdf, sceaux, terminee, erreur ; `Fait`/`Total` ; `Rapport` ; `RienModifie`).
  - Dépôt dans `<tmp>/simplyasso-reprise/<id>` (700/600), **effacé après la reprise** (mots de passe et IBAN en clair). État en mémoire (perdu au redémarrage, comme la restauration).
  - Déroulement : mots de passe 4D hachés (argon2) et RIB chiffrés hors transaction ; photos, documents et logo enregistrés (effacés en cas d'échec) ; **une transaction**
    (verrou « Reprise 4D », base neuve recontrôlée, délai 1 h) : fiches XData, 21 tables par lots de 1 000, RIB, **PDF reconstitués** (`EmissionService.reconstituer` :
    `composer` + `construirePdf` avec `Reconstitution` = mention « Reconstitution d'une facture de Simply Asso 4D - n'est pas l'original » et filigrane ; client supprimé : nom tiré
    du numéro ; `Documents` `RefTable` 16, `Nom` « numéro - reconstitution 4D »), **scellement** des factures `AAAA-NNNNN` émises sans sceau (sceau précédent = celui de la
    facture précédente de la suite, 4D compris, comme le contrôle), trace XData « Reprise 4D » (`XType` « Sécurité », `XAlpha` = initiales ; rapport complet).
  - **Essai sur l'export réel** (base jetable, 25/12/2026) : 169 fichiers déposés en 0,1 s, reprise en **176 s** (PDF : ~65 ms chacun, 2 643), **134 Mo** de fichiers (PDF/A
    avec polices incorporées, ~45 Ko chacun) ; contrôle des sceaux des factures : 9 contrôlées, 1 de 4D, **aucune anomalie** ; caisse : aucune anomalie ; listes lisibles.
    Parcours navigateur (`reprise.mjs`, export réel) : aperçu, avancement, reprise, seconde refusée, aucune erreur.
  - Tests : `depot-reprise.spec.ts`, `test/reprise.e2e-spec.ts` (droits, aperçu sans écriture, dossier incomplet, reprise complète : photo, adresse par défaut, RIB relu,
    PDF de 4D gardé et 4 reconstitués, sceaux chaînés par-dessus un sceau 4D sans anomalie, règlement orphelin, don, utilisateur 4D connecté avec son mot de passe, seconde refusée ;
    base déjà utilisée).
  - **Reprise de données fonctionnelle.** Méthode 4D `Export_Reprise` à garder pour la reprise de chaque association (`outils/reprise-4d`).

## Clé des sceaux (faite le 22/12/2026, `src/sceaux`)
- Demandée par l'utilisateur : clé **tirée au hasard**, créée **une seule fois**, jamais affichée ni remplacée, gardée **chiffrée dans la base**
  (fiche XData `XNom` « Clé des sceaux », `XType` « Sécurité » ; `XTexte` = 32 octets chiffrés avec `CLE_CHIFFREMENT`, `XDate` et `XAlpha` = activation).
  Réinstallation : la fiche revient avec la base ; il faut **aussi** l'ancienne `CLE_CHIFFREMENT`.
- Routes : `GET /parametres/cle-sceaux` (`Active`, `Date`, `Par`, `Probleme`), `POST` (création ; 409 si elle existe, ou si des sceaux `v2:` existent alors qu'elle a disparu).
  Écran : Paramètres, Contrôle des sceaux, en tête (confirmation avant création).
- `empreinte.ts` : `v1:` SHA-256 sans clé (inchangé), `v2:` HMAC-SHA256 avec la clé, **même contenu** ; `sceller`, `scellerMouvement`, `scellerRecu` prennent la clé.
  Factures, vérifications de caisse et reçus : clé lue dans la transaction, après le verrou de la suite ; l'activation prend les trois verrous.
- Clé illisible (CLE_CHIFFREMENT changée, fiche abîmée) ou fiche effacée alors que des sceaux `v2:` existent : **plus rien n'est scellé** (503), signalé dans l'écran et par les contrôles.
- `XObjet` (`Depuis`) : dernière facture, dernier rang de caisse et de reçu scellés avant la clé. Les contrôles signalent un sceau `v1:` placé après ce point,
  ou après un `v2:` (pièce rescellée sans clé hors du logiciel, même la dernière).
- Limite : qui a la base **et** `CLE_CHIFFREMENT` peut encore tout resceller. Parade : l'**empreinte imprimée** (ci-dessous). Envoi mensuel par e-mail refusé (lassitude).

## Empreinte imprimée (faite le 22/12/2026, `src/sceaux/empreintes.*`)
- Dernier sceau d'une suite, imprimé au bas de la **liste des factures**, du **registre des reçus fiscaux** et du **journal de caisse** : code de contrôle (12 premiers chiffres du sceau,
  `XXXX-XXXX-XXXX`), dernière pièce scellée, sceau complet. Chaque sceau contenant le précédent, le code témoigne de toutes les pièces jusqu'à elle.
- Routes : `GET /sceaux/empreintes` (`Factures`, `Recus`, `Caisse` ; null si rien n'est scellé), `GET /sceaux/empreintes/recherche?code=` (pièces dont le sceau commence par
  le code ; tirets et casse indifférents ; vide = suite rescellée depuis l'impression ou code mal saisi).
- Écran : Paramètres, Contrôle des sceaux, « Empreinte imprimée » (saisie du code). Retrouvé + contrôle de la suite sans anomalie = intact jusqu'à cette pièce.
- Caisse : seuls les mouvements **vérifiés** sont couverts ; le journal dit combien ne le sont pas.
- Factures (ajoutées le 22/12/2026) : dernière facture ou dernier avoir scellé par Simply Web (ordre des numéros, sceaux de 4D exclus). **Liste des factures imprimée**
  (`frontend/src/factures/ImpressionFactures.ts`, bouton « Imprimer la liste ») : factures et avoirs émis de la liste affichée, ordre des numéros, avoirs en négatif,
  brouillons comptés mais non imprimés, numéros absents signalés (liste complète seulement), totaux, empreinte.
- **Journal de caisse imprimé** (`frontend/src/caisse/Journal.ts`, bouton « Imprimer le journal ») : liste affichée (filtres rappelés), du plus ancien au plus récent,
  recette et dépense TTC, date de vérification, totaux, empreinte.

## Envoi par e-mail (fait, `src/envois`)
- Envoi réel confirmé par l'utilisateur le 21/12/2026 (chez Free, le « SMTP authentifié » doit être activé).
- `GET /factures/:id/envoi`, `/devis/:id/envoi` et `/dons/:id/recu/envoi` (reçus fiscaux, voir Dons) : message proposé (adresse, objet, texte) et envois déjà faits ; `POST` : envoi du PDF enregistré.
  Documents émis seulement ; refusé si le client a été supprimé. Un seul destinataire. Bouton « Envoyer » dans les listes et les fenêtres.
- Texte : lettres types `MailFacture`, `MailDevis` et `MailRecu` (ajoutées, absentes de 4D), sinon un court message. Avoir : toujours le court message.
- Un seul essai (jamais de message en double) ; échec : 502 avec l'erreur du serveur SMTP, trace effacée.
- Trace comme dans 4D : `Messages` et `Destinataires`, mais PDF non recopié. Colonnes web, **à conserver si le schéma est régénéré** :
  `Messages.RefUUID` (facture ou devis) et `Destinataires.Adresse`. Suppression du membre : destinataires et texte effacés, date et objet gardés.
- Ne remplace pas l'envoi par une plateforme agréée, quand la facture électronique sera obligatoire pour l'association.

## Factures aux organismes publics (Chorus Pro, fait le 25/12/2026)
- Demandé par l'utilisateur. Une plateforme agréée qui transmet à Chorus Pro suffit : **pas de second réglage** (à vérifier auprès de la plateforme choisie) ; dépôt à la main sur le portail Chorus Pro possible (PDF Factur-X).
- Migration `chorus_pro` (ajout seul, dans `MIGRATIONS_AJOUT_SEUL`) : `Membres.SIRET`, `Factures.CodeService` et `Factures.NumeroEngagement`, **à conserver si le schéma est régénéré**.
- **SIRET** (décision de l'utilisateur : **prospect seulement**) : `PATCH`/`POST /membres` (`champsSiret`) : contrôlé (`siretValide`), refusé (400) si la fiche n'est pas un prospect,
  **SIREN tiré du SIRET** (SIREN différent : 400 ; effacé : remis), **effacé quand la fiche cesse d'être un prospect** et à la suppression du membre. Écran : sur la fiche d'un prospect, SIRET **avant** le SIREN,
  qui est toujours grisé et rempli d'après le SIRET (vidé si le SIRET est incomplet ; le serveur accepte encore un SIREN seul, fiches anciennes). Colonne « SIRET » des impressions et exports au choix.
- **N° de TVA intracommunautaire du client** (27/12/2026, demande de l'utilisateur « au cas où » : inutile pour un client français, BT-48 facultatif) : migration `membres_num_tva`
  (ajout seul, dans `MIGRATIONS_AJOUT_SEUL`), `Membres.NumTVA` **à conserver si le schéma est régénéré**. **Prospect seulement** (`champsNumTVA` : 400 sinon ; effacé quand la fiche
  cesse d'être un prospect et à la suppression), majuscules sans espaces, contrôlé par `problemeNumTVA` (n° français : clé et SIREN de la fiche). Écran : zone et bouton « Calculer »
  (d'après le SIREN) sur la fiche d'un prospect. Facture : PDF (sous l'adresse du client) et XML (`SpecifiedTaxRegistration` VA de l'acheteur, BT-48), **hors du sceau**.
  Autoliquidation (client assujetti d'un autre pays de l'UE) **non gérée**.
- **Code service** (100 car.) et **n° d'engagement** (50 car., ou n° de bon de commande) : facultatifs, sur le brouillon (`POST`, `PUT /factures` : absents = inchangés, vides à la création ;
  repris par « Refaire ») ; écran : section repliable « Organisme public (Chorus Pro) » de la facture, dépliée s'ils sont remplis (`factures/AcheteurPublic.tsx`).
  **Devis** (même jour, migration `devis_chorus_pro`, ajout seul) : mêmes zones sur `Devis` (**à conserver si le schéma est régénéré**), `POST`, `PUT /devis` (mêmes règles), copiées par la
  duplication et **reprises par la facture à l'acceptation** ; imprimées sur le PDF du devis. Même section dans la fenêtre du devis.
- XML : code service = `BuyerReference` (BT-10), n° d'engagement = `BuyerOrderReferencedDocument` (BT-13), SIRET d'un prospect = `GlobalID` schemeID 0009 de l'acheteur
  (BT-46 ; BR-FR-09 : commence par le SIREN, qui reste en BT-47). Usage pour Chorus Pro lu chez un éditeur, **non relu dans la documentation officielle de Chorus Pro**. Validé
  (schéma Factur-X 1.09, EN 16931, BR-FR) sur l'essai et sur une facture émise. PDF : SIRET (au lieu du SIREN), code service et n° d'engagement sous l'adresse du client.
  Hors du sceau (composition inchangée) mais imprimés sur le PDF scellé.
- Tests : `emission.spec.ts`, `test/membres.e2e-spec.ts`, `test/factures.e2e-spec.ts`, `test/devis.e2e-spec.ts` ; parcours `chorus.mjs`.

## Plateforme agréée (réglages faits le 25/12/2026, `src/plateforme`, `frontend/src/parametres/Plateforme.tsx`)
- Demandé par l'utilisateur : préparer le raccordement à une plateforme agréée (facture électronique). **Envoi des factures non fait** (plus tard, avec une plateforme précise).
- Norme : **AFNOR XP Z12-013** (API entre logiciel et plateforme agréée ; 84 % des plateformes l'ont mise en œuvre d'après la DGFiP, mai 2026 ; texte payant, **non lu**).
  Connexion par jeton OAuth 2 « client credentials » (d'après des exemples publics, à confirmer avec la plateforme choisie). Lien vers la norme et vers
  les spécifications de la DGFiP dans l'écran.
- Fiche XData « Plateforme agréée » (`XType` « Configuration », aucune migration) : `Nom`, `AdresseApi`, `AdresseJeton`, `IdentifiantClient`, `Secret` (chiffré avec
  `CLE_CHIFFREMENT`, jamais renvoyé : `SecretDefini`), `Mode` (`essai` | `production`). Adresses vides ou en `https://` (HTTP seulement avec
  `PLATEFORME_HTTP_PERMIS=oui`, pour les tests). Secret absent = inchangé, sauf si l'adresse du jeton ou l'identifiant change (à ressaisir) ; identifiant vidé : secret effacé.
- Routes : `GET /parametres/plateforme` (tous), `PUT` et `POST .../test` (administrateur ; permis en lecture seule de la licence). L'essai demande seulement un jeton
  (identifiants en HTTP Basic, 15 s, pas de redirection) ; jeton ni gardé ni renvoyé ; échec : 502 avec le code, `error`/`error_description` et une explication.
- Écran : Paramètres, onglet « Plateforme agréée ». Tests : `test/plateforme.e2e-spec.ts` (faux serveur de jetons) ; parcours `plateforme.mjs` (`PLATEFORME_HTTP_PERMIS=oui`).

## Sauvegardes chiffrées (faites le 22/12/2026, `src/sauvegardes`)
- Demandées le 20/12/2026 : compressées, **chiffrées** (vol de données), avec `CLE_CHIFFREMENT`. Décisions du 22/12/2026 : phrase secrète + paire de clés ;
  bouton + automatique **seulement si la base a été modifiée**, dans un dossier où un partage peut être monté ; conservation 7 jours + 4 semaines + 12 mois ;
  restauration par une commande sur le serveur (**remplacé le 23/12/2026 par le bouton**, voir « Restauration par le bouton » ; la commande reste).
- **Clés** (`cles.ts`, `cle-sauvegarde.service.ts`) : phrase choisie **une seule fois** (12 caractères au moins), jamais gardée. Paire X25519 ; clé privée enfermée par
  scrypt (N = 2^17) + AES-256-GCM. Fiche XData `XNom` « Sauvegardes », `XType` « Sécurité » (`XObjet` : clé publique, clé privée enfermée, empreinte).
  Le serveur ne sait que chiffrer. **Phrase perdue = sauvegardes illisibles** (personne ne peut la retrouver). Changement de phrase : non prévu.
- **Fichier** (`format.ts`, version 1) : en-tête en clair et authentifié (date, empreinte, **copie de la clé privée enfermée**, clé jetable) ; le fichier et la phrase
  suffisent donc à restaurer. Contenu gzip puis AES-256-GCM, clé tirée d'un échange X25519 avec une clé jetable (HKDF). Un octet changé : refus.
  Entrées : `cle-chiffrement`, `base/<Table>/NNNNNN.json` (2 000 lignes, JSON fait par PostgreSQL), `fichiers/<chemin>`, `manifeste.json` (migrations, lignes par table, nombre de fichiers).
- **Lecture de la base** (`export.ts`) : une transaction `REPEATABLE READ` en lecture seule (copie cohérente), toutes les tables sauf `XSessions`, `XTentatives`, `XCodes`
  et `_prisma_migrations`. Pas de `pg_dump` : il n'existe que dans le conteneur de la base. Fichiers : tout `DOSSIER_FICHIERS`, liens symboliques ignorés.
- Routes (`parametres/sauvegardes`) : `GET` (état), `POST cle` (`Phrase`, `Confirmation` ; 409 si déjà choisie), `POST cle/verification` (`Correcte`), `GET telechargement`
  (sauvegarde créée dans un dossier temporaire, envoyée puis effacée), `GET fichiers/:nom` (une sauvegarde du dossier), `POST maintenant` (dans le dossier, sans attendre).
- **Automatique** (`sauvegardes.service.ts`, minuterie propre, sans `@nestjs/schedule`) : contrôle 2 minutes après le démarrage puis toutes les 15 minutes ; au plus **une par jour**,
  et seulement si le compteur de modifications de PostgreSQL (`pg_stat_user_tables`, tables des connexions exclues) a changé, ou si le dernier fichier a disparu.
  Un poste éteint la nuit est donc sauvegardé dans la journée. Le compteur se met à jour en 10 secondes au plus. État dans `.etat-sauvegardes.json` du dossier (pas dans la base).
  Écrit `auto-AAAA-MM-JJ-HHMMSS.sauvegarde.partiel`, puis renommé. Échec : message à l'écran et dans le journal du serveur ; nouvel essai 15 minutes après.
- **Conservation** (`conservation.ts`) : la plus récente de chacun des 7 derniers jours, des 4 dernières semaines et des 12 derniers mois **qui ont une sauvegarde** (pas le calendrier :
  sans modification pendant un an, rien ne disparaît). Seuls les fichiers `auto-…` sont effacés ; une copie déposée sous un autre nom est gardée.
- `.env` : `DOSSIER_SAUVEGARDES` (par défaut `backend/sauvegardes`, ignoré par Git ; un dossier partagé ou un NAS peut y être monté), `SAUVEGARDE_AUTO=non` coupe l'automatique.
  Dossier créé en 700, fichiers en 600. Docker : dossier `./sauvegardes` monté (voir Distribution Docker).
- Écran : Paramètres, Sauvegardes (choix de la phrase confirmé, case « J'ai noté la phrase », vérification de la phrase, téléchargement, sauvegarde immédiate, liste du dossier).
- Limites : chaque sauvegarde est complète (pas d'incrémental) ; les fichiers sont lus après la base (un fichier ajouté entre les deux peut manquer) ;
  sauvegarde **sur le même disque** que le serveur si le dossier n'est pas un partage monté : la garder aussi ailleurs (téléchargement).

### Restauration par le bouton (faite le 23/12/2026, `restauration.service.ts`, `restauration.controller.ts`, `pause.ts`)
- Demandée le 23/12/2026 (la commande demandait des compétences) : **administrateur seulement**, tout le monde doit se reconnecter ensuite.
- Routes (`parametres/sauvegardes/restauration`) : `GET` (état, **public** : les sessions sont effacées pendant l'opération) ; administrateur : `POST depot`
  (multipart « fichier », 2 Gio, en-tête contrôlé, rangé dans le dossier des sauvegardes sous `depot-<date>.sauvegarde`), `POST controle` (`Nom`, `Phrase` : date de la
  sauvegarde, `Securite` = une sauvegarde de sécurité sera faite ; 400 si la phrase est fausse), `POST` (`Nom`, `Phrase`, `Confirmation` = `REMPLACER` ; 202, 409 si une restauration tourne).
- Tâche en arrière-plan (`EtatRestauration` : `verification`, `securite`, `restauration` avec `Fait`/`Total`, `terminee`, `erreur` avec `RienModifie`) :
  1. fichier relu en entier et version de la base contrôlée, **sans rien modifier** ;
  2. **pause** (`middlewarePause`) : toute requête `/api` reçoit 503 « Restauration d'une sauvegarde en cours… », sauf l'état ; sauvegardes automatiques et manuelles exclues (même verrou) ;
  3. **sauvegarde de sécurité** des données actuelles (`avant-restauration-<date>.sauvegarde`, avec la clé de cette installation ; impossible si la phrase n'est pas choisie : annoncé avant) ;
  4. restauration (même code que la commande : une transaction, sessions vidées, ancien dossier des fichiers mis de côté) ;
  5. clé différente : `CLE_CHIFFREMENT` remplacée **sans redémarrage** (`ConfigService.set`) et dans le fichier de réglages (`FICHIER_ENV`, sinon `.env`), ancien gardé
     (`….avant-restauration-<date>`, 600) ; l'écran demande d'en garder une nouvelle copie ;
  6. trace XData « Restauration » (`XType` « Sécurité » : par, date de la sauvegarde, sauvegarde de sécurité, clé remplacée, lignes, fichiers).
- Noms de fichiers datés à la seconde : `nomLibre` ajoute `-2`, `-3`… (sinon la sauvegarde de sécurité, faite dans la même seconde, écrasait le fichier restauré : trouvé par les tests).
- Écran (`frontend/src/parametres/Restauration.tsx`, Paramètres, Sauvegardes) : choix dans le dossier ou envoi depuis l'ordinateur, phrase, fenêtre d'avertissement (date, données
  perdues, comptes de la sauvegarde, clé, sauvegarde de sécurité) avec `REMPLACER` à taper, avancement, puis « Se reconnecter ».
- Tests : `test/restauration.e2e-spec.ts` (droits, contrôle, dépôt, pause, aller-retour avec la sauvegarde de sécurité, clé remplacée dans un fichier temporaire).
  Essayé dans l'image Docker (23/12/2026) : déménagement d'une installation vers une installation neuve (autre clé) par l'écran ; mauvaise phrase refusée ;
  ancien compte refusé, compte de la sauvegarde accepté, RIB relu, aussi après redémarrage du conteneur. **Non essayé** : gros volume, envoi de 2 Gio par le relais du NAS (limite de taille du relais inconnue).

### Sauvegarde d'une version plus ancienne (25/12/2026, `restauration.ts`)
- Acceptée (bouton et commande) si **chaque** migration absente de la sauvegarde figure dans `MIGRATIONS_AJOUT_SEUL` : migrations qui n'ajoutent que des tables, ou des colonnes
  avec valeur par défaut (ou NULL), sans toucher aux données. Lignes insérées par colonnes nommées : celles absentes de la sauvegarde prennent leur valeur par défaut,
  les tables absentes restent vides. Toute autre migration en plus : refus, comme avant ; colonne de la sauvegarde absente de la base : refus.
- **Une nouvelle migration n'est ajoutée à la liste qu'après relecture de son SQL.** Première : `20261225100000_factures_acompte_deduit` (sauvegardes 0.5.x restaurables en 0.6).
- Test : `test/restauration.e2e-spec.ts` (colonne NOT NULL avec défaut ajoutée pour l'essai, refus puis restauration).

### Restauration par la commande, pas à pas (`restauration.ts`, `restaurer.ts` ; gardée en secours)
1. Sur la machine de destination : base PostgreSQL démarrée, schéma créé (`npx prisma migrate deploy` dans `backend`), **même version de Simply Asso Web** que la sauvegarde
   (refus sinon : plus récente, mettre le logiciel à jour ; plus ancienne, acceptée seulement si les migrations en plus sont « ajout seul », voir ci-dessous).
2. **Arrêter le serveur** Simply Asso Web.
3. Dans `backend` : `npm run build` (une fois), puis `npm run restaurer -- /chemin/de/la/sauvegarde`.
4. La commande affiche la date de la sauvegarde et la base visée, demande la **phrase secrète** (non affichée, 3 essais), puis **relit tout le fichier** sans rien modifier.
5. Base vide : « Restaurer dans cette base ? » → `oui`. Base qui contient des données : refus, sauf avec `--remplacer` **et** la saisie de `REMPLACER`
   (ce qui a été saisi après la date de la sauvegarde est perdu).
6. Base restaurée en une seule transaction (tout ou rien), tables des connexions vidées (chacun se reconnecte). Fichiers écrits à côté, puis l'ancien dossier des fichiers
   **mis de côté** (`fichiers.avant-restauration-<date>`), jamais effacé.
7. Si `CLE_CHIFFREMENT` de `.env` diffère de celle de la sauvegarde : proposition de la remplacer (`oui`) ; l'ancien `.env` est gardé (`.env.avant-restauration-<date>`, droits 600),
   le nouveau passe en droits 600. Sinon, à corriger avant de démarrer (RIB, messagerie et clé des sceaux illisibles).
8. Démarrer le serveur ; contrôler (Paramètres, Contrôle des sceaux).
- Essayé le 22/12/2026 sur des bases jetables : mauvaise phrase, refus final, base vide, base pleine sans et avec `--remplacer`, fichier modifié, `.env` mis à jour. Tests e2e : aller-retour identique
  (empreinte MD5 de chaque table : json, réels, dates, bytea, montants), fichiers, sessions vidées. Saisie masquée essayée dans un pseudo-terminal (phrase non affichée). **Non essayé** : restauration sur une autre machine, gros volume.

## Bureau / comité de direction (fait le 22/12/2026, étapes 1 à 6, `src/bureau`)
- Lire `docs/ANALYSE_BUREAU.md` : 4D (tables `CA`, `CA_Membres`, émargement, composant CERFA 13971), cadre légal, étapes. **Décisions A à G prises le 22/12/2026 : toutes selon la recommandation.**
- Aucune colonne ajoutée : tables `CA` (mandat) et `CA_Membres` (personne) de 4D. Rubrique « Bureau » (option `BureauActif`, déjà présente).
- Routes : `GET /bureau` (du plus récent au plus ancien), `GET /bureau/fonctions`, `POST /bureau/nouveau` (`DateDebut`, `ClorePrecedent`), `GET`, `PUT`, `DELETE /bureau/:id`, `POST /bureau`,
  `GET /bureau/:id/candidats`, `POST /bureau/:id/personnes` (`MembreUUID`, `Fonction`), `PUT`, `DELETE /bureau/:id/personnes/:idPersonne`. Écritures et ajouts : renvoient la fiche.
- **Dates** (décision F) : début obligatoire, fin future permise, fin avant début refusée ; `Chevauchements` signalé, jamais bloqué ; `EnCours` d'après la date du jour.
  **Passation de pouvoir** (demandée le 24/12/2026) : fin d'un mandat le jour du début du suivant = passation le jour de l'AG, **pas un chevauchement** (seuls comptent un jour
  en commun au-delà, ou le même début). **Date d'AG** d'un mandat = l'AG qui l'**élit** (décision du 24/12/2026 ; dans 4D, `CA_DupliquerCA` la traitait comme l'AG qui le
  **termine** : à la reprise 4D, décaler d'un mandat, la date d'AG du mandat N venant de celle du mandat N-1). Création d'un mandat (`POST /bureau`) : le mandat au début
  antérieur le plus proche, s'il n'a pas de fin, se termine le jour de ce début (dans la même transaction). Écran : le début suit la date d'AG saisie tant qu'il lui est égal.
  **Date effacée au clavier (bug corrigé le 24/12/2026, signalé sur la fin de mandat)** : le `DatePicker` d'Ant Design vidé au clavier paraissait vide mais gardait
  l'ancienne valeur dans le formulaire (seule la croix effaçait). `ChampDate` (`frontend/src/dates.tsx`, commun à toutes les dates) passe par `SelecteurDate` :
  zone vide à la sortie du champ ou sur Entrée = `null`. Les propriétés de `Form.Item` (dont `id`, qui relie le libellé) sont transmises.
- **Fonctions** (décision A, `fonctions.ts`) : liste proposée et classée (Président … Administrateur), variantes ramenées à son nom (« présidente » → « Président »), accord féminin à l'affichage
  (`Libelle`, d'après la civilité « Madame ») ; fonction libre acceptée, rangée après, orthographe d'une fonction libre déjà utilisée reprise. Personnes triées par rang, puis nom.
- **Personnes** : membres sans entreprise (comme 4D), non supprimés, une fois par mandat. Civilité (« Monsieur »/« Madame »), nom et prénom recopiés à l'ajout ; affichés **depuis la fiche membre**
  tant qu'elle existe (décision G) ; à la suppression du membre, la copie est mise à jour ce jour-là (`suppression-membre.service.ts`) et marquée « Membre supprimé ».
- **Nouveau mandat** : recopie le mandat au début le plus récent (4D : plus grande date d'AG) : description et personnes (noms à jour), fin vide. `POST /bureau/nouveau`
  (`DateAG`, `ClorePrecedent`) : début **et** date d'AG = jour de l'AG qui élit le nouveau bureau (aujourd'hui proposé) ; doit suivre le début du précédent.
  `ClorePrecedent` : fin du précédent, s'il n'en a pas, fixée **au même jour** (passation ; c'était la veille avant le 24/12/2026).
- Suppression d'un mandat : avec ses personnes, confirmée par l'interface ; refusée (409) s'il a des documents (`Documents`, `RefTable` 21, étape 4).
- Écran : `frontend/src/bureau` (liste, fiche avec dates et personnes, ajout, fonction, nouveau mandat). Tests : `fonctions.spec.ts`, `test/bureau.e2e-spec.ts` ; parcours navigateur essayé (ordinateur et téléphone).
- **Feuille d'émargement** (étape 2, `frontend/src/bureau/Emargement.ts`, `CA_Emargement` de 4D) : bouton de la fiche du mandat, imprimée par le navigateur (`impression.ts` : logo, nom de l'association).
  Titre proposé (réunion du bureau, du comité, du CA, AG, AGE) ou libre ; date et lieu facultatifs (vides : ligne à remplir à la main) ; chaque personne (civilité, nom, prénom), sa fonction accordée,
  case de signature ; lignes vides en plus (0 à 30) pour les invités. Rien n'est enregistré. Personnes des membres supprimés imprimées aussi (elles font partie du mandat).
  **Assemblée générale**, ordinaire ou extraordinaire (titre contenant « assemblée générale », ou commençant par « AG », « AGO », « AGE ») : **tous les membres** signent (demandé le 22/12/2026),
  c'est-à-dire la liste « Membres » (`GET /membres?filtre=membres` : ni prospects ni anciens), triés par nom, fonction rappelée pour ceux du mandat ; case « Avec les membres inactifs » (cochée).
  Nom imprimé comme dans la liste des membres (sans civilité ; dénomination pour une entreprise membre).
- **Liste des dirigeants à déclarer** (étape 3, 22/12/2026 ; copie de la base avant migration : `_backup/base_avant_dirigeants_2026-12-22`) :
  - Colonne web `CA_Membres.Infos` (JSONB, migration `bureau_declaration`, **à conserver si le schéma est régénéré**) : `Prenoms` (tous), `Profession`, `Nationalite`, domicile
    (`Adresse1`, `Adresse2`, `CP`, `Ville`, `Pays`), `DateNaissance`, `LieuNaissance` (`declaration.ts`). Décision B : gardées dans la ligne du mandat, recopiées par « Nouveau mandat »,
    **effacées à la suppression du membre** (nom gardé). `PUT /bureau/:id/personnes/:idPersonne/declaration` (date de naissance jamais future).
  - Option `DroitLocal` dans la fiche Association (décision E, interrupteur dans Paramètres, Association ; absente de la requête : inchangée). Exigé, loi 1901 : prénoms, profession,
    nationalité, domicile ; droit local : prénoms, nationalité, domicile, date et lieu de naissance (profession non). Nom et fonction viennent du mandat.
  - `GET /bureau/:id/dirigeants` : association (nom, siège, `NumeroRNA` de l'Association), mandat, dirigeants (fonction accordée, domicile sur une ligne, `Manques`).
    Prénoms vides : prénom de la fiche.
  - Écran : bouton « Déclaration » de chaque personne (domicile de courrier et date de naissance repris de la fiche membre **sur demande**), bouton « Liste des dirigeants » du mandat
    (informations manquantes listées, impression permise quand même, cases vides). Impression paysage (décision C : pas de Cerfa dessiné) : « Liste des personnes chargées de
    l'administration » (droit local : « Liste des membres de la direction »), siège, n° RNA ou au registre, mandat et AG, « liste à jour au », cadre « Certifiée exacte » à signer.
- **Documents du mandat** (étape 4, 22/12/2026, `documents-mandat.service.ts`) : `GET`, `POST /bureau/:id/documents` (multipart « fichier », 20 Mo, **tout type** : un PV peut être un fichier Word),
  `GET`, `DELETE .../documents/:idDocument`. Table `Documents`, `RefTable` 21 comme dans 4D. PDF et images (reconnus au contenu) affichés dans le navigateur, autres fichiers téléchargés.
  Même nom et même extension : « nom (2) », jamais de remplacement (4D remplaçait). Suppression confirmée par l'interface, fichier effacé ; un mandat qui a des documents ne se supprime pas.
  Écran : section « Documents » de la fiche du mandat (bouton ou glisser-déposer, `ZoneJustificatif` avec `tousTypes`). Pas de nature du document (PV, récépissé) : à voir avec le registre spécial.
- **Fiche membre** (étape 5, 22/12/2026) : `GET /membres/:id/bureau` (`BureauMembreController`, module bureau) : mandats où le membre a une fonction, du plus récent au plus ancien,
  fonction accordée avec sa civilité, `EnCours` ; 404 pour un membre supprimé. Onglet « Bureau » de la fiche membre (`membre/OngletBureau.tsx`), en lecture, si l'option `BureauActif` est active.
- Registre spécial : **facultatif depuis le 24/07/2015** (ordonnance n° 2015-904 ; article 6 du décret de 1901 abrogé en 2017 ; vérifié le 22/12/2026, voir `ANALYSE_BUREAU.md` § 1),
  remplacé à la demande de l'utilisateur (22/12/2026) par le **suivi des déclarations** (étape 6, `suivi-declaration.ts`) :
  - Colonnes web `CA.DateDeclaration` et `CA.DateRecepisse` (migration `bureau_suivi_declaration`, **à conserver si le schéma est régénéré** ; copie de la base avant :
    `_backup/base_avant_suivi_declarations_2026-12-22`). Dans `PUT /bureau/:id` : absentes = inchangées, `null` = effacées ; jamais futures ; récépissé seulement après une déclaration, et pas avant elle.
  - `EtatDeclaration` de chaque mandat : `recue`, `declaree`, `sans-objet` (loi 1901 : mêmes personnes et mêmes fonctions que le mandat au début antérieur le plus proche ; jamais en droit local),
    `a-faire` / `en-retard` (**seul le mandat le plus récent**, pour ne pas alerter sur les anciens mandats repris de 4D), sinon `non-renseignee`. `Echeance` = AG (sinon début) + 3 mois, fin de mois ramenée au dernier jour.
  - Écran : colonne « Déclaration » de la liste, alerte en tête (orange à faire, rouge en retard, bouton « Ouvrir le mandat »), dates « Déclaré le » et « Récépissé du » dans la fiche avec l'état.
  - Le récépissé lui-même se range dans les documents du mandat. Les modifications des statuts (autre déclaration) ne sont pas suivies.
- **Convocation par e-mail** (24/12/2026, absente de 4D ; `convocation.*` du module bureau, `frontend/src/bureau/Convocation.tsx`, `modeleConvocation.ts`).
  Décisions de l'utilisateur : population à choisir (bureau ou tous les membres), **modèle prérempli**, **un e-mail par personne**, **pièces jointes**.
  - `GET /bureau/:id/convocation` (`population` = `bureau` | `assemblee`, `inactifs=oui`) : personnes (`Convoques` : nom, fonction accordée, adresse, `EmailDe`), nombre de
    messages, durée, historique du mandat, état. Bureau : personnes du mandat (membres non supprimés), par rang de fonction. Assemblée : liste « Membres » comme l'émargement
    (ni prospects, ni anciens ; actifs seuls sauf `inactifs`), fonction rappelée. Adresse : contact « Mail… » du membre (principal d'abord), sinon celle du membre « Facturation à ».
  - `POST /bureau/:id/convocation` (multipart : `Population`, `Inactifs`, `Objet` 200 car., `Texte` 10 000, `Membres` = liste JSON des retenus ; fichiers `pieces`, 10 et
    10 Mo au total, gardés en mémoire le temps de l'envoi, jamais écrits) : 202, envoi **en arrière-plan sur le serveur** (fermer la fenêtre ne l'arrête pas ; un seul à la fois, 409).
    Un message **par adresse** (une famille qui partage une adresse le reçoit une fois), chacun ne voit que la sienne. Rythme des reçus (3 s, 30 s tous les 30 ; `JETON_RYTHME`
    pour les tests). Arrêt après 3 échecs de suite (`interrompu`) ou à la demande (`POST .../arret`). `GET .../etat` : avancement (gardé en mémoire : perdu au redémarrage).
  - Trace : un `Messages` (`MembreUUID` nul, `RefUUID` = mandat, `NbPJ`), un `Destinataires` par personne après chaque envoi (`onError` vrai si refusé). Supprimer le mandat
    supprime ces traces. Suppression d'un membre : ses `Destinataires` partent (règle existante).
  - Écran : bouton « Convoquer par e-mail » de la fiche du mandat. Réunion (bureau, AGO, AGE : choisit la population proposée), date, heure, lieu, ordre du jour ; objet et texte
    refaits tant qu'ils ne sont pas retouchés (bouton « Refaire d'après les informations »). Pas de phrase sur le pouvoir (dépend des statuts). Personnes sans adresse signalées
    « à convoquer autrement », cases à cocher, avancement, échecs, historique. Tests : `convocation.regles.spec.ts`, `test/convocation.e2e-spec.ts` ; parcours navigateur
    (faux serveur SMTP : modèle, AG, adresse partagée, texte retouché, pièce jointe, envoi, historique).
- Menu (corrigé le 22/12/2026, `ecrans/Cadre.tsx`) : sous 1 600 px, rubriques resserrées et « Se déconnecter » réduit à son icône (infobulle gardée) ; les 9 rubriques tiennent dès 1 200 px.

## Distribution Docker (préparée le 22/12/2026, `Dockerfile`, `docker/`, `installation/`)
- Décisions de l'utilisateur (22/12/2026) : image sur le registre de GitHub (`ghcr.io/sieste68/simply-asso-web`),
  **HTTPS par le relais du NAS** (pas de certificat dans l'image), cibles Synology, QNAP, PC Windows ou Mac, serveur Linux,
  **deux conteneurs** (PostgreSQL + application).
- **Simplification (23/12/2026)** : l'utilisateur juge l'installation trop compliquée pour des associations sans compétence. Options présentées :
  A hébergement par l'éditeur, B installateur Windows/Mac, C Docker simplifié. **Choix : essayer C d'abord** (A reste la piste recommandée si C ne suffit pas).
  Décisions : **paquet d'image public** (plus aucun jeton pour les associations ; le dépôt du code reste privé, mais le JavaScript compilé de l'image devient
  téléchargeable : vérifié, l'image ne contient ni `.env`, ni clé, ni sauvegarde, ni `.git`) et **HTTPS guidé** (pas de mode HTTP sur le réseau).
  `compose.yaml` se suffit à lui-même (à coller dans Container Manager, sans `.env`) ; version par défaut `0` (série 0.x) ; `publier.sh` refuse si
  `compose.yaml` n'installe pas par défaut la série majeure publiée, et rappelle de rendre le paquet public à la première publication (GitHub, Packages,
  Package settings). Relais du guide : source HTTPS `*` port 8443 avec le certificat du NAS (avertissement du navigateur une fois), destination
  http://localhost:8080 ; nom DDNS + Let's Encrypt en option.
- Image (`Dockerfile`, Node 26 slim, Intel et ARM 64 bits) : interface construite par Vite et servie par le serveur ; `DOSSIER_INTERFACE` fixé = routes sous `/api`
  et interface sous `/` (`main.ts` ; sans cette variable, rien ne change en développement). `TZ=Europe/Paris`. `prisma` est passé en dépendance de production
  (migrations au démarrage) ; configuration Prisma propre au conteneur (`docker/prisma.config.mjs`, sans dotenv). Taille : **756 Mo** (955 avant le 25/12/2026) : `docker/alleger.mjs` retire, d'après l'arbre `npm ls`, TypeScript, les moteurs Prisma des autres bases, `.map` et `.d.ts` ; npm et npx retirés de l'image livrée. Prisma Studio et `prisma dev` **restent** : le CLI les charge au démarrage (`migrate deploy` échoue sans eux, essayé). Essayé : installation neuve, migrations, facture émise (PDF Factur-X), sceaux, sauvegarde et restauration.
- Point d'entrée `docker/entrypoint.sh` (démarre en root, travaille sous `node`, uid 1000) : `preparation` (une fois à chaque démarrage, s'arrête) crée au premier lancement
  `config/base/mot-de-passe` (hasard, lu par l'uid 999 de postgres) et `config/app/simplyasso.env` (`CLE_CHIFFREMENT` au hasard, options) ; **aucun secret à fabriquer
  par l'association**. `serveur` : `prisma migrate deploy` puis le serveur. `restaurer` : migrations puis `restaurer.js` ; `FICHIER_ENV` = fichier de réglages monté.
- `installation/compose.yaml` (remis aux associations) : services `preparation`, `base` (postgres 18, jamais exposée, mot de passe par `POSTGRES_PASSWORD_FILE`),
  `application` publiée sur **127.0.0.1:8080** seulement (le relais du NAS la publie en HTTPS ; aucun accès HTTP depuis le réseau).
  **Depuis le 23/12/2026 (étape 4), aucun volume Docker** : tout est dans le dossier de l'installation, trois sous-dossiers à créer avant le premier démarrage :
  `./config`, `./donnees` (base dans `donnees/base/18` par `PGDATA`, 700, uid 999 ; fichiers dans `donnees/fichiers`, 700, uid 1000 ; la restauration renomme
  `/donnees/fichiers`) et `./sauvegardes` (ou `DOSSIER_SAUVEGARDES`). Sous-dossiers absents (dossier chiffré non monté) : Synology refuse de démarrer, voulu.
  Plus de `name:` dans `compose.yaml` (nom du projet = Container Manager ou dossier) : un second projet ne reprend pas les conteneurs du premier.
  **Droits sur Synology (23/12/2026, version 0.3.1)** : sur le NAS de l'utilisateur, « EACCES: permission denied » à l'écriture dans `/sauvegardes`
  (sauvegarde automatique, puis envoi d'une sauvegarde à restaurer : « Le serveur a rencontré une erreur »), dans `docker/simplyasso` comme dans le dossier chiffré.
  Cause probable : un dossier créé avec File Station porte des droits Synology (ACL) qui ignorent l'utilisateur du serveur (uid 1000). Indice : `donnees/base`
  (chown **puis chmod**) marche, `sauvegardes` (chown seul) non. Correction : `chmod` après chaque `chown` (`/donnees` 755, `/sauvegardes` 700), puis **essai d'écriture
  sous l'utilisateur du serveur** dans `/donnees`, `/donnees/fichiers`, `/sauvegardes`, `config/app` : « ATTENTION : … ne peut pas écrire dans … » et la conséquence
  dans le journal de `preparation` (non bloquant). Serveur : `messageDisque` (refus de droits, lecture seule, disque plein) pour les sauvegardes, le dépôt et la
  restauration, au lieu de l'erreur brute ou de « erreur du serveur ». Essayé avec un dossier monté en lecture seule (Docker Desktop ne reproduit pas les ACL) ;
  **confirmé sur le NAS avec la 0.3.2 (23/12/2026, dossier non chiffré)** : sauvegarde et restauration fonctionnent ; **dossier chiffré confirmé aussi par l'utilisateur sur le NAS avec la 0.9.4 (26/12/2026)**. Le terminal de Container Manager a échoué chez l'utilisateur (« socket fermé ») : diagnostic par les journaux.
  **Base injoignable sur Synology (23/12/2026, version 0.3.1)** : P1001 « Can't reach database server at base:5432 » en boucle, base pourtant prête.
  Cause : **pare-feu de DSM** activé, qui bloque le trafic entre conteneurs (site ouvert pare-feu désactivé). Le réseau du projet était en **192.168.48.0/20**
  (pas 172.x : plage Docker de repli), et la règle « Autoriser » était d'abord **sous une règle « Refuser »** : corrigé en la plaçant en haut. Guide, « En cas de
  problème » : lire le sous-réseau dans Container Manager, règle en haut, jamais 192.168.0.0 entier (réseau local). Ensuite, au premier démarrage, l'application plantait quelques fois :
  `pg_isready` (socket Unix) voit le serveur provisoire de l'initialisation de PostgreSQL, donc `service_healthy` arrive trop tôt sur un NAS lent.
  Correction dans l'image (pas de compose à recoller) : `attendre_base` dans `entrypoint.sh` (serveur et restaurer) teste une connexion TCP à base:5432
  avec node (pas de `pg_isready` dans l'image ; le serveur provisoire n'écoute pas le réseau), toutes les 2 s, « ARRÊT » après 300 s chronométrées (`ATTENTE_BASE_SECONDES`, pour les essais ; 0.3.1 comptait 100 essais, jusqu'à 8 min sans réponse).
  Essayé : installation neuve, application relancée base arrêtée (« En attente de la base… » puis « Base prête. », 0 redémarrage), sortie après 3 essais sans réseau.
  **Prise partagée (23/12/2026, version 0.3.3)** : le réseau du projet change d'adresse à chaque recréation (192.168.48.0/20 puis 192.168.64.0/20 chez
  l'utilisateur), donc la règle du pare-feu DSM ne tient pas. Choix de l'utilisateur : « sans réseau ». La base écoute seulement sa prise Unix
  (`command: postgres -c listen_addresses=`), partagée par un volume nommé `prise` en **tmpfs** (aucune donnée) : `/var/run/postgresql` dans `base`,
  `/prise` dans `application`. `entrypoint.sh` choisit la prise si `/prise` existe (`DATABASE_URL=…@localhost/simplyasso?host=/prise`), sinon
  `base:5432` (ancien compose : **toujours compatible**, essayé). Prise en 777 (image postgres) ; en local, l'authentification est `trust`
  (réglage de l'image) : seuls nos conteneurs voient la prise, et l'application avait déjà le mot de passe. Test de santé de `base` :
  `/proc/1/comm` = postgres **et** `pg_isready` (pendant l'initialisation, le serveur provisoire répond sur la prise mais le processus 1 est encore
  le script de l'image). **`preparation veille`** (demande de l'utilisateur : `preparation` arrêté = avertissement du projet dans Container Manager) :
  la préparation tourne dans un processus à part (`sh "$0" preparation`, pour garder `set -e`), puis `/tmp/simplyasso-pret` si réussie, puis veille
  (`sleep infinity &` + `wait`, `trap` TERM : arrêt immédiat). Test de santé = la marque ; `base` et `application` dépendent de `service_healthy`.
  `restart: unless-stopped` (redémarrage du NAS). ARRÊT des garde-fous : `preparation` reste « malsain », rien ne démarre. L'ancien compose
  (`command: preparation`) garde l'ancien comportement. Essayé (Docker Desktop) : installation neuve sans P1001 ni redémarrage, base sans port
  TCP ouvert, sauvegarde puis restauration complète par l'API, base arrêtée puis relancée (prise périmée reprise), arrêt et relance de
  `preparation`, ancien compose avec la nouvelle image. Non vérifié : volume tmpfs dans Container Manager.
  Leçon aussi (23/12/2026) : avec l'ancien compose, supprimer le projet et les dossiers n'efface pas les volumes Docker ; le garde-fou a alors (à raison) refusé de créer une nouvelle clé.
  **Réseau à adresse fixe (24/12/2026, compose seul, image inchangée)** : la prise ne suffit pas, l'application sort sur Internet (SMTP,
  recherche de version sur ghcr.io) et le pare-feu DSM le bloque aussi (confirmé sur le NAS : e-mails et version « Inconnue » revenus avec une
  règle pour 192.168.96.0/20). Erreur de ma part : j'avais dit que les règles Docker pouvaient être supprimées après la 0.3.3. Le compose fixe
  `networks.default.ipam.config.subnet: ${RESEAU_DOCKER:-172.31.250.0/24}` ; une seule règle « Autoriser » 172.31.250.0 / 255.255.255.0 en
  haut de liste (guide, étape 4). Essayé : réseau 172.31.250.0/24 gardé après recréation, sortie HTTPS (ghcr.io 401), trois conteneurs sains,
  `RESEAU_DOCKER` du `.env` pris en compte, plage déjà prise → « invalid pool request: Pool overlaps » (message cité dans le guide).
  **Confirmé sur le NAS (24/12/2026, 0.4.1)** : e-mails, recherche de version, convocation, dossier chiffré. **Redémarrage du NAS** : le dossier
  chiffré n'était pas monté (cadenas ; l'utilisateur a choisi ensuite l'ouverture automatique par le Gestionnaire de clés), et même monté
  automatiquement, Docker peut démarrer avant : « Bind mount failed: '/volume1/simplyasso/config' does not exist », sans nouvelle tentative.
  **Cause réelle** : « Monter au démarrage » non coché dans le Gestionnaire de clés ; coché, le redémarrage fonctionne **sans tâche** (essayé par
  l'utilisateur). Guide, étape 3 : la case mise en avant ; en **secours** seulement, tâche planifiée DSM (root, événement Démarrage) qui attend
  `config` (720 × 5 s) puis `docker compose -p simplyasso up -d` dans le dossier. Tâche **non essayée sur un Synology** (boucle et syntaxe `sh`
  vérifiées ; sur Docker Desktop, `up -d` relance les mêmes conteneurs d'un projet arrêté, sans second projet).
  **Garde-fous** de `preparation` : données présentes dans `donnees` mais clé ou mot de passe de la base absents = arrêt (« ARRÊT : il manque… »), rien de créé
  (sinon nouvelle clé : données chiffrées illisibles en silence). `.env.exemple` : version, port, adresse, sauvegardes.
- Guide pour les associations : `installation/INSTALLATION.md`, réécrit le 23/12/2026 pas à pas par appareil (Synology détaillé : Container Manager, dossier,
  projet collé, clé téléchargée par File Station, relais, phrase des sauvegardes, mise à jour ; QNAP, Windows/Mac, Linux ; restauration, désinstallation).
  Menus Synology vérifiés sur l'aide en ligne de Synology (Projet, Créer, source éditeur ; Portail de connexion, Avancé, Proxy inversé), libellés français
  exacts et QNAP **à vérifier sur un vrai NAS**. **À vérifier aussi** : que File Station laisse télécharger `config/app/simplyasso.env` (propriétaire uid 1000,
  droits 600) ; sinon prévoir une autre façon de récupérer la clé ; que le nom d'hôte `*` est accepté par le relais Synology.
- **Essai sur un vrai Synology (23/12/2026)** : Container Manager **ne crée pas** les dossiers des montages (`./config`, `./sauvegardes`) : erreur
  « Bind mount failed: '/volume1/docker/simplyasso/sauvegardes' does not exist ». Le guide demande maintenant de les créer avec File Station (étape 2). Ensuite : `preparation` arrêté (normal), `base` et
  `application` démarrés ; **File Station télécharge bien `config/app/simplyasso.env`** (point levé). Relais Synology `*` port 8443 → localhost:8080
  créé, **installation complète fonctionnelle** depuis un poste du réseau.
- Scripts : `docker/construire.sh` (image locale `:essai`), `docker/publier.sh 1.2.3` (amd64 + arm64, étiquettes 1.2.3, 1.2, 1 ; refuse si des modifications ne sont pas commitées ;
  `docker login ghcr.io` avec un jeton **classic** `write:packages` avant : un jeton « fine-grained » est refusé (« does not match expected scopes ») ;
  c'est l'éditeur qui le fait, pas les associations). **Version 0.1.0 publiée le 23/12/2026** (amd64 + arm64, étiquettes 0.1.0, 0.1, 0 ; étiquette git `v0.1.0`
  poussée ; image amd64 lancée sous émulation). Paquet à rendre public et version de test `essai-droits` à supprimer : par l'utilisateur, sur GitHub.
- Essayé le 22/12/2026 (arm64, Docker Desktop) : installation neuve (réglages créés, droits 600/700, migrations, interface et `/api`, fuseau, injoignable depuis le réseau),
  premier utilisateur et connexion par http://localhost (cookie Secure accepté), photo, RIB chiffré, sauvegarde dans le dossier monté ; arrêt et redémarrage (clé et données
  gardées) ; **restauration** dans une seconde installation (phrase saisie dans un pseudo-terminal, clé remplacée dans `config/app/simplyasso.env`, RIB relu). Non essayé :
  image amd64, NAS Synology ou QNAP réel, partage réseau pour les sauvegardes, Safari sur localhost.
  Essayé le 23/12/2026 : `compose.yaml` seul dans un dossier vide (sans `.env`, étiquette `0`) ; relais HTTPS nginx à certificat auto-signé devant l'application,
  dans le pire cas (nom d'hôte d'origine non transmis) : premier utilisateur, connexion (cookie Secure), écriture acceptée par la protection CSRF.
- **PC Windows** (27/12/2026, essai de l'utilisateur sur Windows 10) : PostgreSQL dans le dossier Windows monté échoue au premier démarrage (« could not write to file … Interrupted
  system call », puis réussi au redémarrage du conteneur, mais `up` abandonne). `installation/windows/compose.override.yaml` : base dans un volume Docker nommé `base`, monté aussi
  dans `preparation` (garde-fou « ARRÊT » sans réglages conservé) ; guide : fichier à placer, reprise à zéro, `down -v` pour effacer. Essayé sur Docker Desktop **Mac**
  (base en ext4, dossier `donnees/base` vide, données gardées après `down`/`up`, garde-fou, `down -v`) ; **confirmé par l'utilisateur sur son PC Windows 10 (27/12/2026, 0.9.9)**. Fichier, comme `compose.yaml`, seulement dans le dépôt privé.
- Cookie de session toujours `Secure` : marche derrière l'HTTPS du relais et sur localhost, **pas** en HTTP depuis le réseau (ou alors `COOKIE_SECURE=false`, déconseillé).
- Reste à faire : licence (**`docs/ANALYSE_LICENCE.md` : décisions A à H prises le 24/12/2026 ; étapes 1 et 2 faites (clé signée Ed25519 `backend/src/licence/cle-licence.ts`, script de l'éditeur `outils/licence/licence.sh` exclu de l'image ; essai, `GET`/`PUT /licence`, lecture seule par intercepteur global et liste figée des routes permises) ; étape 3 faite (onglet Licence, bandeau, bon de commande, e-mail de commande ; éditeur confirmé ; tarif publié signé dans le dépôt public `Sieste68/simply-asso-web-tarif`, lu une fois par jour, sinon 250 € intégré) ; étape 4 faite (conditions d'utilisation acceptées au premier utilisateur, fiche XData « Conditions d'utilisation », relisibles dans Paramètres, Version ; texte à faire relire par un juriste) ; étape 5 faite (guide, section « Licence et période d'essai », **devenue le 26/12/2026 un chapitre du guide d'utilisation** (`frontend/guide/pages/licence.md`), le guide d'installation y renvoie ; fiche de l'éditeur `outils/licence/LISEZMOI.md`) ; **licence terminée, publiée en 0.5.0 le 24/12/2026, licence saisie sur le NAS de l'utilisateur**), ~~découpage de l'interface~~ (fait le 25/12/2026, voir ci-dessous).
- **En-têtes de sécurité** (faits le 23/12/2026, `src/securite/en-tetes.ts`, posés par `configurerApplication`) : sur toute réponse `nosniff`,
  `X-Frame-Options: SAMEORIGIN` (les aperçus PDF sont dans des cadres du site), `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` ;
  données (`/api` en Docker, tout en développement) : `Cache-Control: no-store` (une route peut le remplacer) et CSP `frame-ancestors 'self'` ; interface : CSP
  complète (scripts du site seuls, styles en ligne permis pour Ant Design, services d'adresses IGN, geo.api.gouv.fr et Nominatim, carte OpenStreetMap en cadre).
  **Pas de HSTS** : avec le certificat du NAS, il interdirait de « continuer vers le site ». Un nouveau service extérieur appelé par l'interface doit être ajouté
  à `SERVICES_ADRESSES` (sinon le navigateur le bloque). Essayé dans l'image Docker : rubriques, onglets des paramètres, services, carte, cadres d'impression, aucun blocage.

## Assistant de première ouverture (fait le 25/12/2026, `src/assistant`, `frontend/src/assistant`)
- Lire `docs/ANALYSE_ASSISTANT.md` (4D : formulaire `wizard`, 6 pages ; décisions A à D du 25/12/2026, toutes selon la recommandation).
- Ouvert après la création du premier utilisateur, puis à chaque connexion d'un administrateur tant qu'il n'est ni terminé ni écarté ; jamais pour les
  autres. Installation existante (association déjà nommée, pas de fiche « Assistant ») : rien ne s'ouvre. Seul le **nom de l'association est obligatoire**
  (demande du 25/12/2026) : pas d'étape au-delà d'Association sans lui, `PUT /assistant` `termine` ou `ecarte` refusé (409) ; la croix reste permise. Relance : Paramètres, Version.
- Étapes : Bienvenue, Association, Logo, Facturation, Modules, Messagerie, Sauvegardes, Fin (manques, phrase des sauvegardes, clé de chiffrement, essai).
  Écrans des Paramètres réutilisés tels quels ; **un nouvel écran construit sur `Formulaire` signale aussi sa saisie à l'assistant** (contexte `SuiviSaisie`).

## Module Post-it (fait le 23/12/2026, `src/post-it`, `frontend/src/postit/PostIt.tsx`)
- 4D (« News », lu en lecture seule) : notes partagées par tous, fiches XData `XType` « MsgNews » (`XNom` « News de … », `XAlpha` auteur, `XDate`, `XTexteSup`
  « JJ/MM/AAAA à HH:MM:SS », `XTexte` texte stylé, `XBool` caduque, `XBoolSup` archivée). Palette « Les dernières infos » rafraîchie toutes les 10 s, gestion
  (Qui, Quand, Quoi, Caduc, « Tout voir », supprimer). Options `option_news_actifs`, `option_news` (palette au démarrage), `news_delais` (30 j) : chaque nuit, `XBoolSup`
  posé sur les notes plus vieilles, **mais la palette ne filtre que `XBool`** : le délai n'avait aucun effet visible.
- Décisions de l'utilisateur (23/12/2026) : délai = note **masquée** (visible dans « Tout voir », rien d'effacé) ; caduque : **tout le monde** ; suppression : **auteur ou
  administrateur** ; correction du texte : **auteur** (date de correction affichée) ; **panneau latéral**.
- Mêmes fiches XData (aucune migration). Web : `XHeure` (secondes), `XObjet` `{AuteurUUID, ModifieeLe}` ; note de 4D sans `AuteurUUID` : personne ne la corrige,
  seuls les administrateurs la suppriment. Masquée = `XBoolSup` ou `XDate` avant aujourd'hui − délai (calculé à la lecture, pas de tâche de nuit).
- Routes (`@Can.Anyone`) : `GET /post-it` (`tous=oui` : caduques et masquées comprises ; `Modifiable`, `Supprimable` pour l'utilisateur connecté), `POST` (`Texte`, 1 à
  5 000 caractères, espaces de début et de fin retirés), `PUT /:id` (auteur, sinon 403), `PUT /:id/caduc` (`Caduc`), `DELETE /:id` (204 ; auteur ou administrateur).
  `PostItActifs` faux : écriture refusée (409), lecture permise. Texte simple, affiché tel quel (balises non interprétées).
- Écran : bouton punaise en haut à droite avec le nombre de notes en cours (masqué si `PostItActifs` est faux) ; panneau « Les dernières infos » (ajout, cartes jaunes,
  « Caduque », « Corriger », « Supprimer », « Tout voir ») ; ouvert à la connexion si `PostItAuDemarrage` et s'il y a des notes (une fois par session du navigateur) ;
  recherche toutes les minutes : avis « Nouveau post-it de … » pour les notes des autres. Options réaffichées (interrupteurs, durée en jours).
- Reprise 4D : texte stylé à ramener en texte simple (`texteSansStyle` de `post-it.regles.ts`, testée) ; `XHeure` à tirer de `XTexteSup` si besoin.
- Tests : `post-it.regles.spec.ts`, `test/post-it.e2e-spec.ts` ; parcours navigateur dans l'image Docker (deux utilisateurs : ouverture à la connexion, avis, correction,
  caduque, « Tout voir », suppression par un administrateur, module désactivé).

## Version et mises à jour (faites le 23/12/2026, `src/version`, `frontend/src/parametres/Version.tsx`)
- Demandées par l'utilisateur : numéro de version visible dans les paramètres ; à la connexion d'un administrateur, avis si une nouvelle version est publiée.
- Version installée : `SIMPLYASSO_VERSION`, fixée dans l'image (`--build-arg VERSION`) ; « dev » hors de Docker, « essai » pour `construire.sh`.
- `GET /version` (tous : version installée, dernier résultat connu) ; `GET /version/nouvelle` (administrateur ; `forcer=oui`) : lit le **registre public**
  `ghcr.io` (jeton anonyme puis `tags/list` : le paquet doit rester public ; le dépôt du code, privé, n'est pas lu). Plus haute étiquette `x.y.z`, comparée nombre par nombre.
  Résultat gardé **en mémoire** (pas en base : pas de migration, une sauvegarde reste restaurable entre 0.2.0 et 0.2.1) : 24 h, une heure après un échec.
  `ChangementMajeur` : nouvelle série (le compose installe `${VERSION:-0}` : il faut un nouveau compose). Rien n'est envoyé ; coupée pendant les tests et par
  `VERIFICATION_MISES_A_JOUR=non` (fichier de réglages).
- Écran : onglet Paramètres, **Version** (tous : version ; administrateurs : dernière publiée, date, consignes de mise à jour, bouton de recherche) ;
  avis en bas à droite à la connexion d'un administrateur, une fois par session du navigateur (`sessionStorage`), bouton « Voir comment faire » vers l'onglet.
- Mise à jour sur Synology : « Construire » ne télécharge pas toujours la nouvelle image (constaté par l'utilisateur sur son NAS le 23/12/2026, et signalé par d'autres
  utilisateurs de Container Manager) ; procédure du guide et de l'écran : Arrêter, **Supprimer** le projet, le recréer (même nom, même dossier, compose existant).
  **Vérifié par l'utilisateur sur son NAS (23/12/2026)** : supprimer le projet suffit (image non supprimée à la main) et les données sont gardées
  (installation 0.1, données dans les volumes Docker : volumes non supprimés avec le projet).
- **Avis « Nouvelle version installée »** (24/12/2026, demandé après la 0.5.0 : un onglet resté ouvert pendant la mise à jour montrait l'ancienne interface,
  sans l'onglet Licence, alors que Paramètres, Version affichait 0.5.0, lu sur le serveur) : l'interface est construite avec `VITE_VERSION` (`ARG VERSION`
  du Dockerfile, étape interface) ; le serveur renvoie `X-Simplyasso-Version` avec chaque donnée (`en-tetes.ts`) ; `api.ts` compare, et `App.tsx` affiche
  en bas à gauche « Nouvelle version installée (x.y.z) » avec « Recharger ». Hors de Docker, les deux valent « dev ». Essayé : serveur en 9.9.9 (avis, rechargement), image `essai`.
- Version 0.2.0 déjà publiée et installée par l'utilisateur : ce travail part en **0.2.1** (une version publiée ne doit pas changer de contenu).

## Décisions du 23/12/2026 (après l'audit de sécurité)
- Audit (relecture du code) : rien de grave ; faiblesses : pas de longueur minimale des mots de passe (laissé tel quel le 23/12/2026, **règle ajoutée le 25/12/2026**, voir Module Utilisateurs ; décision
  de l'utilisateur), clé sur le même NAS que la base, tous les utilisateurs ont tous les droits, pas d'en-têtes de sécurité.
- Ordre : (1) en-têtes de sécurité (**fait**) ; (2) **rôle administrateur** (**fait**, voir Module Utilisateurs) : nouveau champ `Administrateur` (AccesStructure de 4D laissé intact), tous les
  utilisateurs existants deviennent administrateurs à la mise à jour, le premier utilisateur l'est toujours, il reste toujours au moins un administrateur ;
  réservés aux administrateurs : utilisateurs, restauration, paramètres de l'association, messagerie, sauvegardes, sceaux et reçus fiscaux ;
  (3) **restauration par un bouton** (**fait**, voir Sauvegardes ; administrateur ; change la décision du 22/12/2026) : pause du logiciel, sauvegarde de sécurité avant,
  tâche en arrière-plan avec avancement, tout le monde déconnecté, clé remplacée sans redémarrage ; (4) base et documents rangés dans le dossier
  de l'installation, qui doit être un **dossier partagé** Synology (seuls ceux-là se chiffrent) ; guide mis à jour (**fait**, voir Distribution Docker ; image 0.2.0 à publier).
- Guide (étape 4) : dossier partagé `simplyasso` chiffré à la création (corbeille décochée, accès administrateurs seuls, fichier `.key` hors du NAS) ; choix expliqué entre
  ouverture automatique (gestionnaire de clés, clé machine, « Monter au démarrage » : NAS volé en entier = données lisibles) et à la main (puis démarrer le projet) ;
  section « Déplacer une installation faite avant la version 0.2 » : télécharger une sauvegarde, arrêter l'ancien projet, nouveau projet `simplyasso-chiffre`,
  restauration par le bouton, puis effacement des anciens volumes par SSH. Hyper Backup : dossier `sauvegardes` seulement (copie de la base en marche non fiable).
  Essayé dans Docker Desktop : migration ancienne installation → nouvelle par le bouton, redémarrage, garde-fous. **À vérifier sur le NAS** : menus du chiffrement et du
  gestionnaire de clés (aide Synology DSM 7, libellés français non vus), PostgreSQL sur un dossier chiffré (eCryptfs : droits 700, `chown`), ordre de démarrage
  après un redémarrage avec « Monter au démarrage », absence de menu Volume dans Container Manager, sauvegardes lentes sur eCryptfs. QNAP : chiffrement non décrit.
- Post-it : réglages masqués tant que le module n'existe pas, puis analyse du 4D et module après les points ci-dessus (**fait**, voir Module Post-it).

## Évolutions du 30/12/2026 au 02/01/2027 (0.9.12 à 0.9.28, demandes de l'utilisateur)
- **Prospects** (0.9.12) : ni « Associé à » ni onglet Activités ; « Facturation à » affiché sous le nom **Payeur** (prospects seuls ; `Identite.tsx`, liste « Payeur : ») ;
  `membres.service.ts` `sansLiensProspect` : `Famille` vidée, `Regroupement` gardé.
- **Lettres types** : ajout **Information générale** (`MailInformation`, facultatif dans le DTO, absent = inchangé ; texte proposé de l'e-mail aux membres, signé) ;
  ordre à l'écran : Devis, Conditions devis, Facture, Reçu fiscal, Information générale.
- **Envois** : les membres sans adresse e-mail ne sont plus proposés (e-mail aux membres, convocation ; reçus fiscaux inchangés).
- **Envoi groupé** (e-mail aux membres, convocation) : lots de **50 adresses en Cci** (`ADRESSES_PAR_MESSAGE`, `grouperEnLots`, `envoi-serie.regles.ts`), « À » = adresse de
  l'association (`adresseAssociationExigee` : 400 sans adresse ; l'écran prévient et grise Envoyer, affiche le nombre de messages). `CopieAssociation` retiré de ces deux envois.
- **Groupes dans l'e-mail aux membres** : choix d'un ou plusieurs groupes (`groupes` = ids séparés par des virgules ; union des groupes, filtre de la liste ignoré).
- **Corrections de la caisse** : option dans Paramètres, **Contrôle des sceaux** (fiche XData `CORRECTIONS`, `GET/PUT /parametres/corrections`, PUT administrateur) ; droit
  par utilisateur (`XUtilisateurs.Corrections`, migration `20261230100000_utilisateurs_corrections`, donné par un administrateur) ; `CaisseService.exigerDroitCorrection` (403)
  sur modification, inversion et retrait ; écran : `usePeutCorrigerCaisse` masque Modifier, Inverser, Retirer.
- **Verrou des fiches** (`src/verrous`, migration `20261230110000_verrous`, table `XVerrous` dans `TABLES_SESSIONS` et `MIGRATIONS_AJOUT_SEUL`) : fiche ouverte par un autre
  = consultation seule, bandeau « Recharger » et « Forcer » (administrateurs) ; verrou de 2 min renouvelé toutes les 30 s par l'onglet (en-tête `X-Onglet`, `api.ts`), libéré à
  la fermeture. Serveur : `@Verrouillee(table)` (`VerrouGuard`) sur les routes qui modifient Membres (et participations du membre), Factures (règlements, reçu de cotisation),
  Devis, Dons, Activites, Bureau ; 409 « Fiche en cours de modification par X ». Écran : `useFicheVerrouillee` (`frontend/src/verrou.tsx`) dans les fenêtres. Impression et PDF
  restent possibles ; fenêtre Participants d'une activité non verrouillée (voulu). Piège antd : `disabled={false}` passe outre `ConfigProvider componentDisabled` (écrire `cond || undefined`).
  Tests : `test/membres.e2e-spec.ts` ; parcours `verrou.mjs`.
- **Colonnes affichées** de toutes les listes (membres, factures, devis, activités, caisse, dons, bureau, utilisateurs) : bouton **Colonnes**, `useColonnesEcran`
  (`ChoixColonnes.tsx`), choix par utilisateur dans `/preferences/colonnes/ecran…` ; première colonne et actions toujours affichées, colonnes `fixe` (description de la caisse,
  reçu fiscal des dons) déplaçables mais pas masquables ; totaux de la caisse alignés sur les colonnes choisies. Membres : colonnes Téléphone, E-mail, **Groupes** (aussi à
  l'impression et l'export). L'ancien bouton « Colonnes au choix » s'appelle « Imprimer ou exporter au choix… ». Parcours `groupes.mjs`, `colonnes.mjs`.
- **0.9.14** (30/12/2026, décisions de l'utilisateur) :
  - **payeur d'un prospect = un autre prospect**, jamais un membre (`resoudreLiens(…, prospect)` : 400 ; aussi quand un membre devient prospect en gardant un membre
    pour payeur ; fiche : seuls les prospects proposés, règle de validation) ; les données existantes ne sont pas corrigées (refus au prochain enregistrement) ;
  - **contacts repris** faute de contact propre : ceux de l'**« Associé à »**, sinon du « Facturation à » (avant : Facturation à seulement) — liste, détails
    (impression, export), e-mail aux membres et convocation (`sourceContacts` dans `membres.service.ts`, `emailEnvoi` dans `membres.regles.ts`) ; adresses inchangées
    (toujours celles du « Facturation à ») ;
  - colonne **Factures non payées** (« 2 factures, 120,00 € ») : `Impayes` `{ Nombre, Reste }` de `GET /membres` et `/membres/details` (factures émises ou payées
    en partie, hors avoirs, dont la fiche est le payeur ; `resteCentimes`) ; au choix à l'écran et à l'impression ou l'export.
- **0.9.15** (31/12/2026) : **tri des listes** par un clic sur l'en-tête (toutes les colonnes sauf les actions, huit listes) : `sorter: trierPar<T>((l) => …)`
  (`frontend/src/tri.ts` : textes en ordre alphabétique français sans accents ni majuscules, nombres et dates AAAA-MM-JJ par valeur, vides en dernier à l'ordre
  croissant) ; affichage seulement (impressions et exports dans l'ordre du serveur), non gardé après rechargement. Les en-têtes triables portent un `aria-label`
  (leur titre) : dans les parcours, `getByLabel('Nom')` peut aussi les trouver (viser `getByRole('textbox' | 'combobox', …)` ou la fenêtre) ; l'infobulle
  « Trier par ordre croissant » reste sous la souris (l'écarter : `page.mouse.move(0, 0)`).
- **0.9.16** (31/12/2026) : liste des **membres** à l'écran, **toutes les colonnes de la fiche** au choix (bouton Colonnes), triables : nom de famille, prénom,
  entreprise, civilité, dates de naissance, d'inscription et de sortie, adresse, code postal, pays, licence, certificat médical, assurance, droit à l'image
  (« Oui » ou vide), Facturation à, Associé à, type de prospect ; **sans** photo, signature, SIREN ni SIRET (choix de l'utilisateur). `GET /membres` renvoie ces champs
  (`CHAMPS_LISTE_ECRAN`, `ADRESSE_COURRIER` : adresse du « Facturation à ») ; `/membres/details` n'est pas utilisé à l'écran (il charge les photos).
  Tableau en `scroll x: 'max-content'`. Signalement « le tri ne marche pas » : vérifié sur l'image 0.9.15, il marche ; le 1ᵉʳ clic (ordre croissant) ne change
  rien quand la liste est déjà dans cet ordre (Nom), le 2ᵉ inverse.
- **0.9.17** (31/12/2026) : colonne **Factures non payées** des membres, **premier clic décroissant** (`sortDirections: ['descend', 'ascend']`), plus gros
  restes en tête ; fiches sans impayé en dernier dans les deux sens.
  **Piège des parcours** (corrigé le 01/01/2027, commit `30966820`) : 28 scripts sur 41 attrapaient l'erreur, affichaient `ECHEC …` et finissaient quand même par
  `parcours=0`. Désormais `process.exitCode = 1` dans ces scripts, et `lancer.sh` compte toute ligne commençant par `ECHEC` ou `ARRET` comme un échec.
- **0.9.18** (31/12/2026) : **cases vides en dernier dans les deux sens** de tri, sur toutes les listes (`trierPar` lit le 3ᵉ argument `ordre` d'Ant Design,
  qui inverse sinon tout le résultat en décroissant, vides compris) ; l'option propre à « Factures non payées » est retirée. Guide (Démarrer) à jour.
- **0.9.19** (01/01/2027) : **verrou repris à la réouverture** d'une fiche. Fiche fermée puis rouverte aussitôt : la libération (fermeture) pouvait effacer la ligne entre
  la création sautée et le renouvellement de la reprise ; le serveur répondait « tenue », sans détenteur, et la fenêtre restait grisée. `VerrousService.prendre` refait
  création et renouvellement une fois si personne ne tient la fiche (`verrous.service.spec.ts`, fausse base qui rejoue le croisement). C'était la cause des échecs
  intermittents des parcours `bureau` (« Lignes vides » grisé) et `general` (croix d'effacement absente d'un champ grisé ; encore 1 échec sur 16 après la correction,
  cause non lue). **Feuille d'émargement** : hors du grisé du verrou (`ConfigProvider componentDisabled={false}`), impression seule.
  Parcours révélés par la correction des outils : `acompte` (fermer la facture et attendre `/api/verrous/liberation` avant l'émission par l'API), `chorus` (prospect :
  « Payeur », plus d'« Associé à ») ; `reprise` demande `EXPORT_REPRISE` (non relancé). **Tests datés** : depuis le 01/01/2027, graphique des membres (saisons jusqu'à
  l'année en cours) et clé des sceaux (mouvement de caisse daté du jour, jamais futur) rendus indépendants de l'année. **Tous les parcours relancés le 01/01/2027** (33 ; `reprise`
  exclu, faute d'export) : 30 passaient, `caisse`, `dons` et `dons-31-envois` échouaient sur des dates fixes en 2026 (dons hors de l'année proposée par « Reçus
  annuels », « L'année dernière » plus vide, années et saisons des graphiques) ; corrigés (commit `278f577d` : dates du jour, années et saisons calculées). **Un parcours
  ou un test qui crée des données datées doit partir de la date du jour** (jamais de date future : refusée), pas d'une année écrite en dur.
- **0.9.20** (01/01/2027) : **image**, bibliothèques du serveur préparées dans une étape à part (`dependances` du `Dockerfile` : `npm ci --omit=dev` puis
  `alleger.mjs`, d'après `package.json` et `package-lock.json` seuls), `ARG VERSION` déclaré **après** leur copie. Avant, `npm prune` et `alleger.mjs` tournaient
  après la copie du code : la couche `node_modules` (72 Mo compressés) changeait à chaque version (0.9.15 → 0.9.19 : 4 couches communes sur 14). Désormais 11 sur 14
  identiques entre deux versions ; une mise à jour ne télécharge plus qu'environ 4 Mo (code, interface, guide), sauf changement de bibliothèque ou cache de
  construction vidé. La 0.9.20 elle-même retélécharge encore les 72 Mo une fois. Taille totale : **159 Mo compressés** (registre) ; Debian 29, Node 55,
  bibliothèques 72. **Alpine évalué** (image d'essai hors du dépôt, installée et essayée : migrations, argon2, PDF, sauvegarde, fuseau) : 17 Mo de gagnés
  seulement, `setpriv` et `tzdata` à ajouter, autre libc sur les NAS : **non retenu** (décision de l'utilisateur).
  **Scripts de mise à jour** (demande de l'utilisateur) : `installation/mettre-a-jour.sh` (Synology en tâche planifiée DSM sans horaire lancée par
  « Exécuter », QNAP par SSH, Mac, Linux ; réglages `DOSSIER`, `PROJET`, `VERSION_VOULUE`, `NETTOYER` en tête ou `--dossier`, `--projet`, `--version`,
  `--nettoyer`) et `installation/windows/mettre-a-jour.bat` (double-clic ; `[version] [projet]`). Contrôle du dossier (fichier compose, `config`, `donnees`,
  `sauvegardes` : dossier chiffré non ouvert = arrêt sans rien faire), `pull`, `up -d` (**jamais de `down`** ni de suppression), attente de l'état
  `healthy` (5 min), version affichée. `.sh` essayé sur Docker Desktop (refus, installation 0.9.15, données saisies, mise à jour 0.9.19 données gardées, lancement
  comme une tâche avec `docker-compose.yml`) ; **essayé sur le Synology de l'utilisateur** (tâche planifiée, 0.9.20 → 0.9.21, le 01/01/2027), non essayé sur QNAP ; `.bat` **non essayé** (pas de Windows), fins de ligne CRLF
  (`.gitattributes` : `*.bat text eol=crlf`). Guide d'installation (Synology : méthode recommandée, l'ancienne gardée « à la main »), fichiers du site
  (`FICHIERS_SITE` de `construire.mjs`) et consignes de Paramètres, Version mis à jour.
- **Scripts de mise à jour, série en cours** (01/01/2027, commit `6c37d2ae`, demande de l'utilisateur ; pas de nouvelle image, zip 0.9.21 refait) :
  sans version demandée, la série vient de la version installée (`SIMPLYASSO_VERSION` du conteneur `application`, même arrêté) et la dernière version
  publiée du registre public (`ghcr.io/token` anonyme puis `/v2/sieste68/simply-asso-web/tags/list`, tri numérique x.y.z). Même série : `VERSION=<série>`.
  Nouvelle série : confirmation (« Passer à la version x.y.z ? », `non` = mise à jour dans la série en cours) ; **tâche planifiée (pas de terminal) : arrêt
  sans rien modifier**, relancer avec `--majeure` (ou réglage `MAJEURE="oui"`) ; série acceptée **écrite dans `.env`** (`VERSION=<série>`) après le `up -d`,
  pour que Container Manager ne revienne pas à la série 0 en relançant le projet. Registre injoignable : série en cours. `--version` et une version précise
  fixée dans `.env` (pas un simple numéro de série) sont respectés. `.sh` essayé sur une installation jetable (0.9.20 → 0.9.21 réelle ; série 1 simulée par
  un faux `curl` : arrêt en tâche, `non`, `--majeure`) ; passage réel à une série 1 impossible à essayer (elle n'existe pas). `.bat` : registre et `.env` par
  PowerShell (TLS 1.2 forcé), **non essayé** (pas de Windows).
- **Script de mise à jour, téléchargement seul sur Synology** (01/01/2027, commit `ac609adc` ; zip 0.9.21 refait ; écran Version à publier avec la prochaine
  image). Constat sur le Synology de l'utilisateur : après une mise à jour par le script (`up -d` en ligne de commande, conteneurs recréés), Container Manager
  ne montre plus processeur, mémoire, réseau et **ne peut plus arrêter le projet** ; « Construire » dans Container Manager rétablit tout. Étiquettes
  `docker inspect` **identiques** (même `config-hash`, même `compose.yaml`) : Container Manager garde sa propre mémoire des conteneurs (identifiants, a priori)
  et réécrit `compose.yaml` à chaque « Construire ». Un `up -d` qui ne recrée rien (déjà à jour) ne gêne pas. Désormais, sur Synology (`/etc/synoinfo.conf`,
  réglage `TELECHARGER_SEULEMENT="auto"`, option `--telecharger-seulement`) : contrôles, choix de série, `pull`, puis « Téléchargé : x.y.z » + consigne
  **Construire**, ou « Déjà à jour ». Nouvelle série : pas de `.env` (Container Manager ne le lit peut-être pas), consigne de remplacer `${VERSION:-0}` par
  `${VERSION:-1}` dans la configuration du projet de Container Manager (libellés exacts non vérifiés). Guide et écran Version : tâche, Exécuter, puis
  Construire. Essayé sur installation jetable en mode forcé, puis **sur le Synology de l'utilisateur** (01/01/2027, par SSH, 0.9.21 installée : Synology
  reconnu, « 1/1 Téléchargement », « Déjà à jour », rien recréé) ; **mise à jour réelle 0.9.21 → 0.9.22 confirmée** par l'utilisateur (01/01/2027 : script,
  puis Construire ; Container Manager garde la main, détails et arrêt fonctionnent ; taille du téléchargement non relevée). Reste à voir : QNAP (Container
  Station pourrait avoir le même défaut). Compte rendu d'une tâche DSM : non visible par défaut (réglage d'enregistrement des résultats du Planificateur
  à activer, libellés français à confirmer ; ou e-mail : case « Envoyer les détails d'exécution par e-mail » **et décocher l'option d'envoi seulement
  en cas de fin anormale**, sinon rien n'arrive quand tout va bien : constaté par l'utilisateur) ; plus simple : lancer le script par SSH.
- **Onglet Documents de la fiche** (01/01/2027, demande de l'utilisateur : point central de documentation d'un prospect ; décisions : **prospects**, réglage
  pour les membres, **nom seul** (pas de date ni de description : aucune migration), **tous types**) : `documents-fiche.service.ts` ; table `Documents`, `RefTable` 12
  (`TABLE_MEMBRES`, `membres.regles.ts` ; documents 4D de même numéro repris tels quels), `RefUUID` = fiche. Mêmes règles que les pièces jointes des interactions
  (20 Mo, toujours téléchargés, même nom : 409 sauf `?remplacer=true`) ; écritures sous `@Verrouillee('Membres')`, ajout sous verrou de la ligne du membre (non supprimé).
  `GET /membres/:id/documents-interactions` : interactions qui ont des pièces jointes (récente d'abord), rappel en lecture. Fiche : `NbDocuments`. Suppression du membre :
  documents de la fiche effacés avec les autres (`RefUUID` = membre ajouté). Option `DocumentsMembres` (faux ; `PUT /parametres/options` : **absente = inchangée**).
  Écran : onglet **Documents** (`membre/OngletDocuments.tsx`) si prospect, ou option, ou `NbDocuments` > 0 (un prospect devenu membre garde ses documents visibles) ;
  composant commun `membre/Documents.tsx` (sorti de `Suivi.tsx`) ; interrupteur dans Paramètres, Options. Guide : Membres (« L'onglet Documents »), Paramètres (Options) ;
  copie d'écran `parametres-options.png` refaite (voir plus bas). Tests : `test/membres.e2e-spec.ts`, `test/parametres.e2e-spec.ts` ; parcours `general.mjs`.
  Publié en **0.9.22** (01/01/2027).
- **Confirmation avant toute suppression** (01/01/2027, demande de l'utilisateur) : relevé de l'interface ; toutes les suppressions et tous les retraits
  enregistrés avaient déjà une confirmation (`Popconfirm`, `modal.confirm`, ou fenêtre avec motif pour la caisse, les dons et les règlements), sauf **« Retirer du groupe »**
  (`membre/Groupes.tsx`). Ajoutée là, et aussi sur les retraits faits dans un formulaire pas encore enregistré : ligne d'une facture ou d'un devis (`LignesFacture.tsx`),
  taux de TVA (`parametres/Facturation.tsx`). Seul « Enlever » (fichier choisi mais pas encore envoyé, nouveau mouvement de caisse) reste sans confirmation : rien n'est effacé.
  **Toute nouvelle suppression doit être confirmée.** Parcours `factures.mjs`, `general.mjs`, `groupes.mjs` adaptés (clic de confirmation). Publié en **0.9.22**.
- **Copies d'écran du guide refaites** (01/01/2027, demande de l'utilisateur, commit `2fdc153d`) : `captures-guide.sh` sur la base fictive, 17 images changées sur 19
  (Options avec « Documents dans la fiche des membres », boutons Colonnes, tri des en-têtes, colonne Téléphone / e-mail), relues : aucune donnée réelle. Certaines
  montrent la date du jour (« Bonne année 2027 », post-it du 01/01/2027). Zip 0.9.22 refait avec elles (17 images : `parametres-options.png` est dans un passage
  réservé aux administrateurs, absent du site public).
- **Glisser-déposer dans l'onglet Documents** (01/01/2027, signalé par l'utilisateur : seul le bouton marchait ; commit `cb2fac9e`) : `Documents.tsx` prend `zone` ;
  l'onglet Documents utilise la zone commune `caisse/ZoneJustificatif.tsx` (`multiple`, `tousTypes` ; bouton « Choisir des fichiers », lâcher hors zone sans effet),
  envoi un à un, remplacement demandé par fichier. Cartes du Suivi contact : petit bouton « Joindre un document » gardé (décision de ma part, à revoir si demandé).
  Guide (Membres, « L'onglet Documents ») ; parcours `general.mjs` (deux fichiers lâchés). Publié en **0.9.23** (01/01/2027).
- **Téléphones d'outre-mer et carte à l'étranger** (01/01/2027, signalé par l'utilisateur : `+262 692 87 10 51` devenait `06 92 87 10 51` ; contacts à Madagascar sans carte ;
  publié en **0.9.24** le 01/01/2027) :
  - `normaliserTelephone` (`membres.regles.ts`) essaie GP, RE, MQ, GF, YT puis FR : un numéro d'outre-mer s'écrit avec l'indicatif (`+262 692 87 10 51`, `+596 596 70 12 34`),
    même saisi en `0692…` ; métropole inchangée (`05 56 12 34 56`) ; les numéros non géographiques valables partout (0800, 09…) restent français (types fixe/mobile seuls
    acceptés en outre-mer, `TYPES_LOCAUX`) ; étranger inchangé (`+261 …`). Tests : `membres.regles.spec.ts`.
  - **Conversion des numéros existants** au démarrage (`conversion-telephones.service.ts`, `OnApplicationBootstrap`) : contacts « Tél… » commençant par 0, remis en forme,
    remplacés seulement si le résultat a un indicatif (écriture conditionnée à la valeur lue) ; trace XData « Conversion téléphones outre-mer » (`XType` « Membre »,
    `XEntier` = nombre, `XObjet.Contacts` = identifiants, aucun numéro) ; rien à faire au démarrage suivant. Test : `test/membres.e2e-spec.ts`.
  - Carte (`geo.ts`) : hors de France, adresse introuvable dans Nominatim → code postal et ville, puis ville seule ; `Position.approchee`, mention « Position approchée
    (code postal et ville | ville) » et vue plus large (`Carte.tsx`). France (IGN) inchangée. Parcours `general.mjs` (adresse malgache inventée). Guide : Membres.
- **Démarrage de la version téléchargée sur Synology** (01/01/2027, 0.9.23 → 0.9.24 sur le NAS de l'utilisateur) : le script a bien téléchargé (image
  `1cbb7be2ee1f` = 0.9.24 amd64, comparée au registre), mais **« Construire » n'existe pas dans le menu Action** tant que le projet a ses conteneurs ;
  « Arrêter » puis « Démarrer » relance les **mêmes** conteneurs (0.9.23). Ce qui a marché : Action, **Arrêter**, **Nettoyer** (conteneurs supprimés, dossiers
  gardés), **Créer** → 0.9.24, Container Manager garde la main. Pour la 0.9.22, « Construire » avait sans doute été proposé parce que les conteneurs venaient
  d'être supprimés (`down`). Corrigés : message de fin du script (mode Synology, et nouvelle série), guide d'installation (« Mettre à jour »), consignes de
  Paramètres, Version (`Version.tsx`). Libellés « Nettoyer » et « Créer » : ceux vus par l'utilisateur. **Décision du 02/01/2027** : « Arrêter » **gardé** dans les consignes (script, guide, Version), bien que « Nettoyer » puis « Créer » aient suffi pour la 0.9.26 et la 0.9.28 (nécessaire pour la 0.9.25) ; un « Arrêter » de trop ne gêne pas. **Confirmé avec la 0.9.25 (02/01/2027)** : script (téléchargement), puis Arrêter, Nettoyer, Créer ; « Arrêter » est **nécessaire** avant « Nettoyer ». **Avec la 0.9.26 (02/01/2027)** : « Nettoyer » puis « Créer » ont suffi, sans « Arrêter » ; consignes gardées (Arrêter, Nettoyer, Créer) en attendant la vérification à la prochaine mise à jour (voir « Questions en suspens »). Commit `129aa73e` ; script et guide : zip 0.9.24 refait avec eux ; écran Paramètres, Version : publié en **0.9.25** (02/01/2027).
- **Fiche membre : onglets et payeurs** (02/01/2027, demandes de l'utilisateur ; publié en **0.9.25**) : liste « Payeur » / « Facturation à » / « Associé à » **triée**
  par nom affiché (`Identite.tsx`, `localeCompare` fr : `GET /membres` trie par nom, pas par dénomination). Onglet **Documents placé avant Devis** (et Factures)
  et libellé **« Documents (n) »** ; **« Factures (n) »** = factures restant à payer seulement (`NbFacturesAPayer` de `GET /membres/:id` : émises ou payées en
  partie, hors avoirs, du « Facturation à », comme l'onglet et le filtre « Factures non payées ») ; rien d'affiché à 0 (`avecNombre`, `FenetreMembre.tsx`). Nombres
  relus après un ajout ou une suppression de document et après une écriture dans l'onglet Factures (`surChangement`). Tests : `test/factures.e2e-spec.ts` ;
  parcours `general.mjs` (ordre, « Documents (1) » puis « (3) »), `factures.mjs`. Guide : Membres.
- **« Tout télécharger » (ZIP) et nombre de documents du mandat** (02/01/2027, demandes de l'utilisateur ; choix : onglet Documents de la fiche, documents du
  mandat, pièces jointes de chaque interaction — pas les justificatifs de caisse ; nombre au Bureau : titre de la section seulement ; publié en **0.9.26**) :
  - `fichiers/archive.ts` (`archiveZip`, `nomSur`, `nomsUniques`) : ZIP **envoyé au fur et à mesure**, fichiers lus un à un, **sans compression** (`fflate`
    `ZipPassThrough` ; `fflate` 0.8.4 ajouté en dépendance directe, déjà présent par pdfkit) ; noms en UTF-8 (drapeau 11, lu par l'Utilitaire d'archive de macOS et
    par Python ; le vieil `unzip` en ligne de commande affiche mal les accents) ; caractères interdits remplacés ; même nom dans un dossier → « nom (2) » (casse
    ignorée) ; fichier absent du disque → « Fichiers absents.txt » ; aucun document : 404.
  - Routes (lecture, tous) : `GET /membres/:id/documents-archive` (« Documents - Nom.zip » : documents de la fiche à la racine, pièces jointes dans
    `Interactions/AAAA-MM-JJ Sujet/`), `GET /membres/:id/interactions/:idInteraction/documents-archive` (« Pièces jointes - AAAA-MM-JJ Sujet.zip »),
    `GET /bureau/:id/documents-archive` (« Documents du mandat AAAA-MM-JJ.zip »). Convention : route de la liste + `-archive`.
  - Écran : bouton commun `frontend/src/ToutTelecharger.tsx` (lien `download`) : en haut de l'onglet Documents (s'il y a un document ou une pièce jointe),
    sur chaque carte du Suivi contact (`Documents` `archive`), dans la section Documents du mandat, dont le titre devient **« Documents (n) »**.
  - Tests : `archive.spec.ts`, `test/membres.e2e-spec.ts`, `test/bureau.e2e-spec.ts` (ZIP décompressé) ; parcours `general.mjs`, `bureau.mjs`. Guide : Membres, Bureau.
- **E-mail depuis une interaction** (02/01/2027, demande de l'utilisateur ; décisions « comme recommandé » : adresse de la fiche, sinon « Associé à », sinon
  « Facturation à », modifiable ; pièces jointes de l'interaction à cocher + fichiers glissés **enregistrés dans l'interaction** ; objet = sujet, texte signé ;
  trace dans `Messages` et **ligne ajoutée au commentaire** ; copie cachée au choix ; publié en **0.9.26**) : `membres/envoi-interaction.service.ts`, routes
  `GET` et `POST /membres/:id/interactions/:idInteraction/envoi` (`suivi-membre.controller.ts` ; POST multipart `Destinataire`, `Objet`, `Texte`, `Documents` = liste
  JSON, `CopieAssociation` oui/non, fichiers « pieces » ; `@Verrouillee('Membres')`). Refus **avant tout enregistrement** : copie sans adresse (400), pièce d'une
  autre interaction (400), fichier déposé sous un nom déjà joint (409 « cochez-le »), plus de 10 Mo au total (400, `TAILLE_PIECES_MAX`). Puis fichiers enregistrés,
  trace `Messages` (`RefUUID` = interaction, `NbPJ`) et `Destinataires`, **un seul essai** (502 : trace effacée, fichiers déposés gardés), `EnvoiRealise`, ligne
  « E-mail envoyé le JJ/MM/AAAA à HH:MM à … : « objet » (pièces jointes : …) » à la fin de `Commentaire`. Écran : bouton « Envoyer un e-mail » de chaque carte
  du Suivi contact (`membre/EnvoiInteraction.tsx`) ; `ZoneJustificatif` prend `limite` (texte de la taille). Tests : `test/envois.e2e-spec.ts` ; parcours
  `envois.mjs` (faux SMTP). Guide : Membres.
- **Bureau : « Dirigeants (n) »** (02/01/2027, demande de l'utilisateur) : titre de la section des personnes du mandat et colonne de la liste (clé `Personnes` gardée).
  Guide : Bureau ; parcours `datefin.mjs`, `passation.mjs`.
- **Colonnes des membres et des prospects séparées** (02/01/2027, demande de l'utilisateur, option A : même table, colonnes propres) : `sortiesMembres.ts`
  `colonnesPour(catalogue, population)`, `populationDuFiltre` (Prospects = `entreprises` ; `membres`, `anciens`, `inactifs` = membres ; Tous et Factures non payées = toutes).
  Prospects : ni Naissance, Inscription, Sortie, Licence, CM, Assurance, DroitImage, AssocieA ; « Facturation à » titré **Payeur** ; choix gardés à part
  (`ecranProspects`, `prospects` ajoutées à `LISTES_COLONNES` ; aucune migration), défauts `ECRAN_DEFAUT_PROSPECTS` (État, Type de prospect, Téléphone / e-mail, Ville,
  Rattachement) et `COLONNES_DEFAUT_PROSPECTS` (impression « Liste des prospects »). Membres : ni Type de prospect, ni SIRET, ni N° de TVA (SIREN gardé). Choix existants
  inchangés (clés inconnues ignorées). `GET /membres` renvoie aussi `SIREN`, `SIRET`, `NumTVA` ; colonne `NumTVA` ajoutée à l'impression et l'export au choix.
  Tests : `test/preferences.e2e-spec.ts` ; parcours `groupes.mjs`. Guide : Membres. Publié (avec « Dirigeants ») en **0.9.27**.
- **Colonne « Adresse » de la liste des membres et des prospects** (02/01/2027, demande de l'utilisateur) : rue, complément, puis « code postal ville » ;
  **tri sur la ville seule** (`ListeMembres.tsx`). Impression et export inchangés. Parcours `groupes.mjs` (adresses inventées). Guide : Membres.
- **E-mails envoyés dans le Suivi contact** (02/01/2027, demande de l'utilisateur ; choix « section lue + retrait ») : `GET /membres/:id/emails`
  (`membres/emails-membre.service.ts`) : messages dont la fiche est `Messages.MembreUUID` ou destinataire (`Destinataires.MembreUUID`), du plus récent au plus ancien,
  avec objet, texte, pièces jointes (nombre), adresse, échec, **origine** tirée de `RefUUID` (facture ou avoir, devis, reçu fiscal, interaction, convocation ; sinon
  « E-mail aux membres », ou « E-mail » pour un message de 4D adressé à la fiche). Lecture seule, aucune migration, messages passés compris. Écran : section
  « E-mails envoyés (n) » en bas du Suivi contact (`membre/EmailsMembre.tsx`, texte au clic). **Historique retiré de la fenêtre « E-mail aux membres »** (plus de
  « Voir » ni de « Reprendre l'objet et le texte ») ; routes `GET /publipostage` (`Historique`) et `GET /publipostage/:id` gardées (tests), inutilisées par l'écran.
  Tests : `test/publipostage.e2e-spec.ts`, `test/envois.e2e-spec.ts` ; parcours `groupes.mjs`. Guide : Membres. Publié (avec la colonne Adresse) en **0.9.28** ;
  copies d'écran du guide refaites deux fois le même jour (seconde série : écrans inchangés, valeurs tirées au hasard), zip du site refait avec elles.
  Troisième essai, sans aucun changement de code : 10 images différentes par les seules valeurs tirées au hasard (licences, heures) ; **images
  commitées remises** (décision de l'utilisateur). À retenir : ne refaire les copies d'écran qu'après un changement d'écran.
- Parcours `plateforme.mjs` : se lance avec `PLATEFORME_HTTP_PERMIS=oui` (sinon 400 « doit commencer par https:// » : normal).
- Parcours : `lancer.sh` copie `frontend/src` sans nettoyer ; un fichier renommé reste dans la copie (supprimer l'ancien à la main dans `$TRAVAIL/interface/src`).
- **0.9.21** (01/01/2027, commits `900eea8d` et `b6f8cb93`) : téléphone (390 px). Devis : la barre des filtres débordait de 45 px ; nouveau
  composant `frontend/src/BarreFiltres.tsx` (`Segmented` dans un cadre qui défile), aussi utilisé par les membres (leur barre défilait déjà : pas de défaut, seulement
  harmonisé). Dons : le tableau n'avait pas de `scroll` et élargissait la page de 372 px ; `scroll={{ x: 'max-content' }}` ajouté. Activités, factures, caisse, bureau
  mesurés sans débordement. Parcours `devis.mjs` et `general.mjs` (« connexion sur petit écran ») contrôlent désormais ces débordements.

## Commandes de vérification sur le NAS (SSH, en cas de souci)
Par SSH sur le Synology (dossier `/volume1/simplyasso`, projet `simplyasso` ; adapter sinon). Aucune ne modifie rien, sauf la dernière. Le journal
(`docker logs`) peut contenir des données personnelles : ne pas le recopier tel quel dans une discussion.
- Lancer le script et voir son compte rendu : `sudo sh /volume1/simplyasso/mettre-a-jour.sh --projet simplyasso`
- Fichiers compose du dossier : `ls -l /volume1/simplyasso/*.y*ml`
- Conteneurs, date de création (recréés ou non) et état : `sudo docker ps -a --filter name=simplyasso --format '{{.Names}} {{.CreatedAt}} {{.Status}}'`
- Version installée : `sudo docker exec simplyasso-application-1 printenv SIMPLYASSO_VERSION`
- État de santé : `sudo docker inspect -f '{{.State.Health.Status}}' simplyasso-application-1` (attendu : `healthy`)
- Étiquettes posées par Docker Compose (fichier compose utilisé, projet, empreinte de configuration) :
  `sudo docker inspect simplyasso-application-1 --format '{{json .Config.Labels}}'`
- Processeur, mémoire, réseau de chaque conteneur (si Container Manager ne les montre pas) : `sudo docker stats --no-stream`
- Dernières lignes du journal : `sudo docker logs --tail 50 simplyasso-application-1` (de même `simplyasso-base-1`, `simplyasso-preparation-1`)
- Images présentes sur le NAS : `sudo docker images ghcr.io/sieste68/simply-asso-web`
- Place occupée par Docker : `sudo docker system df`
- Dernière version publiée (registre public) :
  `t=$(curl -fsS "https://ghcr.io/token?scope=repository:sieste68/simply-asso-web:pull" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p'); curl -fsS -H "Authorization: Bearer $t" "https://ghcr.io/v2/sieste68/simply-asso-web/tags/list?n=1000" | tr ',' '\n' | tail -3`
- **Modifie** : rendre le projet à Container Manager (s'il ne peut plus l'arrêter ni le suivre) : sauvegarde, puis
  `cd /volume1/simplyasso && sudo docker compose -p simplyasso down` (conteneurs et réseau supprimés, **pas** les dossiers `config`, `donnees`,
  `sauvegardes`), puis Container Manager, Projet, `simplyasso`, Action, **Construire** (ou **Créer**). Fait avec succès le 01/01/2027.
Essayées sur Docker Desktop (formats) ou sur le Synology de l'utilisateur (script, `ls`, `ps`, `inspect`).

## Ordre de travail prévu
1. ~~Base, Prisma, Utilisateurs~~
2. ~~Connexion + déconnexion après inactivité~~
3. ~~Assistant de première ouverture~~ (fait le 25/12/2026, `docs/ANALYSE_ASSISTANT.md`) + ~~Paramètres~~.
4. ~~Membres~~ → ~~Activités/Participations~~ → ~~Factures/Caisse/Acomptes/Factur-X~~ → ~~Devis~~ → ~~Dons/CERFA~~ → ~~Bureau, Post-it, Clôture~~.
5. ~~Interface React + Ant Design~~ ; ~~guide d'utilisation~~ (deux éditions, zip du site : `sh outils/guide/site.sh`).
6. ~~Distribution Docker~~ (publiée, 0.9.28 le 02/01/2027 ; installation Windows confirmée sur un PC), ~~licence~~, ~~sauvegardes~~ ; 7. ~~Reprise des données 4D~~ (faite sur le NAS de l'utilisateur).
8. **En attente** (28/12/2026) :
   - réponses du **comptable** et du **juriste** : documents de questions préparés le 27/12/2026 dans Claude Docs (privés, à partager par l'utilisateur :
     comptable https://claude.ai/artifact/59qkG4ieoLfNN5stGMRo1r, juriste https://claude.ai/artifact/1WgJBQ4CPyx6atpdDiJQNS) ; les corrections viendront après
     (mentions de TVA et de pénalités, acompte, avoir partiel, reçu des cotisations, caisse, clôture ; conditions d'utilisation, CGV, RGPD, responsabilité de l'éditeur) ;
   - choix d'une **plateforme agréée** (envoi des factures électroniques) ;
   - **caisse** : décision entre en rester à « aide au suivi » (fait en 0.9.8) et la rendre conforme (option A de `docs/ANALYSE_CONFORMITE_CAISSE.md`, plusieurs étapes) ;
   - essais sur matériel absent : QNAP, restauration volumineuse par le relais du NAS ; PC Windows : redémarrage (Docker Desktop lancé seul, Simply Asso Web répond).
   Petites améliorations possibles : avoir partiel (après l'avis du comptable), autoliquidation (client assujetti de l'UE).
   Publication officielle : guide sur GitHub Pages dans un **dépôt public à part**, seulement sur demande (le dépôt du code reste privé).
   **Reprise de la discussion** (état du 02/01/2027) : tout est commité et poussé (main = origin/main), dernière image 0.9.28 (étiquette `v0.9.28` poussée ; **installée sur le Synology de l'utilisateur** par le script puis Nettoyer, Créer ; colonne Adresse avec code postal et ville, e-mails envoyés dans le Suivi contact ; 0.9.27 : colonnes des membres et des prospects séparées, Bureau « Dirigeants (n) » ; 0.9.26 : « Tout télécharger » en ZIP, nombre de documents du mandat, e-mail depuis une interaction ; 0.9.25 : payeurs triés, onglet Documents avant Devis avec son nombre, onglet Factures avec le nombre à payer ; installée sur le Synology de l'utilisateur par le script puis Arrêter, Nettoyer, Créer ; la 0.9.24 (téléphones d'outre-mer avec indicatif, carte approchée à l'étranger) a été installée sur le Synology de l'utilisateur par le script puis Arrêter, Nettoyer, Créer ; la 0.9.22 a été installée sur le Synology de l'utilisateur par le script puis Construire, Container Manager garde la main), zip du site
   `dist/guide-simply-asso-web-0.9.28.zip` (15 pages, avec les scripts de mise à jour, consignes Arrêter, Nettoyer, Créer, et les dernières copies d'écran du 02/01/2027) refait (celui de la 0.9.9 avait été **déposé sur le site de QualiSoft et essayé par l'utilisateur**). Décisions récentes : ne **pas** renommer le produit en « Simply Asso » (reste « Simply Asso Web ») ; caisse présentée comme « aide au suivi ».
   Rien n'est en cours de développement (évolutions des 30 et 31/12/2026 terminées) : on reprend dès qu'une réponse (comptable, juriste) ou une décision (caisse, plateforme) arrive.
   Habitudes : publier = `sh docker/publier.sh x.y.z`, puis pousser l'étiquette (demander) et refaire le zip (`sh outils/guide/site.sh x.y.z`, supprimer l'ancien) ;
   **`git add` fichier par fichier, jamais `git add -A`** (le fichier personnel `outils/Simply Asso Web` contient un jeton GitHub ; ignoré par Git), puis `python3 outils/essais/secrets.py` avant chaque commit.
   Envoi sur GitHub : seulement quand l'utilisateur dit « pousse » (le contrôle automatique bloque sinon) ; étiquettes : demander à chaque fois.

## Questions en suspens
- `npm audit` : **0** depuis le 25/12/2026 (28 avant). `npm audit fix` sans `--force`, `@nestjs/mau` retiré (inutilisé), et `overrides` dans `backend/package.json` : `effect` 3.22.6 et `mysql2` 3.27.0
  (fixés par Prisma 7 en versions vulnérables), `glob` 14.0.9 et `minimatch` 11.0.10 sous `test-exclude` (jest). **À relire à chaque mise à jour de Prisma ou de jest** (retirer ceux devenus inutiles). Ne jamais lancer `npm audit fix --force`.
