# Analyse : licence et numéro de série (24/12/2026, décisions prises le même jour)

But : vendre Simply Asso Web sous licence, comme Simply Asso (4D). Ce document décrit ce que fait 4D, ce qui ne
peut pas être repris tel quel dans une application installée chez chaque association, et les décisions à prendre
avant d'écrire du code.

## 1. Ce que fait 4D (lu en lecture seule)

Sources : `Simply Assov20/Project/Sources/Methods/ZProcessDemarre.4dm` (projet), composant QualiSoft :
`QS_SoftDemo`, `QS_Demonstration`, `QS_VerifieNumSerie`, `QS_Disclaimer`, `QS_FinirEnBeaute`, formulaire
`DLG_Demonstration`, impression `DLG_LettreAchat` ; envoi au support : formulaire `messageQualiSoft` (projet).

### Au démarrage (`ZProcessDemarre` → `QS_SoftDemo`)
- Réglages passés au composant : nom du programme, **durée d'évaluation 60 jours**, **tarif 250 €** (et en lettres),
  table XData.
- **Premier lancement** : pas de fiche XData « Disclaimer » → affichage des conditions d'utilisation
  (`Resources/divers/disclaimer.txt` : licence, droits de QualiSoft, limitation de responsabilité au prix payé).
  Refus = 4D quitte. Proposition de créer un raccourci sur le bureau.
- **Fiche XData « Démonstration »** créée une fois : `XDate` = premier jour, `XHeure`, `XEntier` = nombre
  d'ouvertures, `XBool` = **en règle**, `XObjet` = coordonnées saisies et état de la licence.
- **Tant que `XBool` est faux** : compteur + 1 ; jours écoulés depuis `XDate` :
  - de 0 à 60 jours : fenêtre « Reste N jours d'évaluation » (`DLG_Demonstration`) ; on peut continuer ;
  - au-delà (ou date du poste reculée avant le premier jour) : « Veuillez saisir votre numéro de série… », même fenêtre ;
    sans numéro valide : message « Ce logiciel n'est pas gratuit… info@association-qualisoft.eu » puis **4D se ferme**.
- **Fenêtre** : page 1, coordonnées obligatoires (nom, adresse, code postal, ville, e-mail) ; page 2, saisie de la
  clé ; bouton « Bon de commande » (impression de `DLG_LettreAchat`, avec le tarif).
- **En règle** : « Licence accordée à <nom> » affiché dans la fenêtre principale ; `XBool` passe à vrai **pour
  toujours** (plus aucun contrôle ensuite, même si la fiche est copiée dans une autre base).

### Vérification du numéro (`QS_VerifieNumSerie`)
- Total = somme des codes des caractères de **nom + ville** saisis.
- Clé acceptée si : **15 caractères**, valeur numérique non nulle **multiple de 3**, et valeur ≥ total × code postal.

### Points faibles
1. **Clé très facile à fabriquer** : pour un nom, une ville et un code postal donnés, presque tout nombre de 15
   chiffres multiple de 3 convient (≥ 10^14 dépasse toujours le seuil). Une clé valable pour une association l'est
   pour toutes, ou presque. Aucun secret : la règle est dans le code.
2. **État gardé dans la base** (`XBool`) : une base « en règle » copiée ou restaurée ailleurs l'est aussi.
3. **Essai lié à la base** : une base neuve relance 60 jours d'essai.
4. **Date du poste** : reculer l'horloge prolonge l'essai (seul le recul avant le premier jour est rattrapé).
5. Détails : la durée 60 est écrite en dur dans le test (`dureeDemonstration` n'y sert pas) ; faute de frappe
   `numeroTabl` (sans effet : la table 1 est prise par défaut).

## 2. Ce qui change avec la version web

- **Installée chez l'association** (Docker), jamais hébergée par l'éditeur ; **aucun envoi vers l'extérieur** n'est
  permis sans action de l'utilisateur (décision déjà prise : pas de télémétrie). Donc **pas de serveur de licences**
  à interroger : la clé doit se vérifier **hors ligne**.
- **Le code est lisible** : l'image Docker est publique et contient le JavaScript compilé. Une personne compétente
  peut toujours retirer le contrôle en modifiant l'image. **La licence est un frein et un cadre légal, pas un verrou.**
  Le but réaliste : qu'aucune clé ne puisse être **fabriquée** sans QualiSoft, et que le partage d'une clé se voie.
- **Plusieurs utilisateurs** se connectent à la même installation : la licence vaut pour une installation (une
  association), pas pour un poste.
- **Données à garder** : factures (10 ans), reçus fiscaux (6 ans), caisse. Bloquer tout accès à la fin de l'essai
  empêcherait l'association de respecter ces obligations : il faut au moins garder la consultation, l'export et les
  sauvegardes.

## 3. Proposition technique : clé signée

- QualiSoft garde une **clé privée Ed25519**, **hors du dépôt et de l'image** (gestionnaire de mots de passe,
  plus une copie hors ligne). L'application ne contient que la **clé publique**.
- **Clé de licence** = contenu + signature, en un texte à copier-coller (reçu par e-mail), par exemple
  `SAW1.<contenu en base64url>.<signature en base64url>` (environ 200 caractères). Contenu (JSON) :
  numéro de licence, nom de l'association (tel que sur la commande), date d'émission, type (perpétuelle ou
  jusqu'au …), séries couvertes (par exemple jusqu'à la version 1.x), éventuellement SIREN ou n° RNA.
- **Vérification** : signature contrôlée avec la clé publique (module `crypto` de Node, sans dépendance) ;
  une clé modifiée d'un seul caractère est refusée ; **impossible d'en fabriquer une sans la clé privée**.
- **Rangement** : fiche XData « Licence » (`XType` « Sécurité »), comme les autres réglages ; revient avec une
  sauvegarde (normal : même association). Fiche « Démonstration » reprise pour la date de début d'essai.
- **Affichage** : Paramètres, onglet « Licence » (administrateurs : saisie de la clé ; tous : état), bandeau
  « Version d'évaluation : N jours restants » ; « Licence accordée à … » dans l'onglet Version.
- **Fabrication des clés** : un petit script pour le Mac de l'éditeur (`outils/licence/`, **exclu de l'image**),
  qui lit la clé privée depuis un fichier choisi et écrit la clé de licence. Registre des licences émises
  (numéro, association, date) tenu par l'éditeur.
- **Perte de la clé privée** : plus aucune clé ne peut être émise ; il faudrait une nouvelle clé publique dans une
  nouvelle version (les clés déjà émises resteraient valables si l'ancienne clé publique est gardée).
- **Horloge reculée** : la date la plus récente vue est retenue (comme `derniereUtilisation` de 4D) ; l'essai ne
  repart pas en arrière.

## 4. Décisions à prendre

| | Question | Choix possibles | Recommandation |
|---|---|---|---|
| A | Durée de l'essai | 60 jours (comme 4D) ; autre | 60 jours |
| B | Après l'essai, sans licence | **lecture seule** (consultation, impression, export, sauvegardes, restauration, réglages, saisie de la clé) ; blocage total sauf la saisie de la clé (comme 4D) ; simple rappel | Lecture seule : aucune association privée de ses données ni de ses obligations légales |
| C | Ce que couvre une licence | perpétuelle, toutes versions ; **perpétuelle pour une série majeure** (0.x puis 1.x…) ; annuelle (abonnement) | Perpétuelle par série majeure : proche de 4D, permet de faire payer une évolution majeure |
| D | Lien avec l'association | nom seul ; nom + SIREN ou RNA ; aucun | Nom affiché dans le logiciel (et en petit sur les PDF ?) ; écart avec le nom des Paramètres signalé, jamais bloquant |
| E | Associations déjà en règle dans 4D | clé web offerte à la reprise des données ; clé à racheter ; reprise automatique de `XBool` | Clé web offerte sur demande (la clé 4D n'est pas vérifiable) |
| F | Fabrication des clés | script sur le Mac de l'éditeur ; page web privée | Script (la clé privée ne quitte pas le Mac) |
| G | Commande | bon de commande imprimable (comme `DLG_LettreAchat`) ; e-mail à QualiSoft envoyé par la messagerie de l'association, sur action de l'administrateur ; lien vers une page de commande | Bon de commande + e-mail sur action explicite |
| H | Conditions d'utilisation (« Disclaimer ») | à accepter à la création du premier utilisateur ; non | À accepter au premier utilisateur (assistant de première ouverture, déjà prévu) ; texte à relire par un juriste |

### Décisions prises (24/12/2026)

| | Décision |
|---|---|
| A | **60 jours** d'essai |
| B | **Lecture seule** après l'essai sans licence (consultation, impression, export, sauvegardes, restauration, réglages, saisie de la clé) |
| C | **Perpétuelle par série majeure** |
| D | **Nom + identifiant (RNA, SIREN ou registre du tribunal)** dans la clé, affichés ; écart avec les Paramètres signalé, jamais bloquant |
| E | **Clé web offerte** sur demande aux associations en règle dans 4D |
| F | **Page web privée** pour fabriquer les clés (et non le script recommandé) : questions ouvertes ci-dessous |
| G | **Bon de commande imprimable + e-mail** à QualiSoft sur action explicite de l'administrateur |
| H | **Conditions à accepter au premier utilisateur**, et **relisibles à tout moment** dans Paramètres, Version (demande du 24/12/2026) |

**Précisions (24/12/2026)** :
- D : un **identifiant** est obligatoire à la commande : **numéro RNA**, ou **SIREN**, ou, pour les associations
  d'Alsace-Moselle (inscrites au tribunal judiciaire, souvent sans RNA), la **référence d'inscription au registre**
  (décision du 24/12/2026).
- F : la page web sera dans un **dépôt séparé** (hébergement à choisir plus tard). **D'abord un script** sur le Mac de
  l'éditeur (`outils/licence/`, exclu de l'image), qui partage avec la future page le même code de fabrication et de
  vérification. Risque accepté pour la page : clé privée sur un serveur relié à Internet (compte unique avec second
  facteur, clé dans les secrets du serveur, registre des clés émises).

## 5. Étapes (après les décisions)

1. Clés de l'éditeur et script de fabrication (`outils/licence/`), clé publique dans l'application ; tests de la
   vérification (clé valable, modifiée, d'une autre clé privée, expirée, série dépassée).
   **Fait le 24/12/2026** : `backend/src/licence/cle-licence.ts` (signer, vérifier hors ligne, base64url canonique
   exigée, contenu `numero`, `nom`, `identifiant` (RNA, SIREN avec clé de Luhn, ou référence au registre du
   tribunal), `emise`, `serie`, licence valable pour sa série et les précédentes),
   11 tests ; `outils/licence/licence.sh` (commandes `creer-cles`, `emettre`, `publique`, dossier privé refusé
   dans le dépôt, clé privée jamais remplacée, registre CSV), `outils` exclu de l'image. **Reste** : l'éditeur
   crée sa paire de clés et donne la clé publique, à inscrire dans l'application (étape 2).
2. Serveur : fiche « Licence », date d'essai, `GET /licence` (état), `PUT /licence` (administrateur : saisie) ;
   selon B, garde qui refuse les écritures après l'essai (liste des routes toujours permises).
   **Fait le 24/12/2026** : clé publique de l'éditeur dans `src/licence/cle-publique.ts` ; fiche XData « Licence »
   (identifiant fixe, `XDate` début d'essai, `XDateSup` jour le plus récent vu, `XTexte` clé, `XAlpha` qui l'a saisie),
   créée au premier appel ; `GET /licence` (tous : statut `essai` / `licencie` / `lecture-seule`, jours restants,
   licence, clé refusée, écarts de nom, SIREN ou RNA avec les Paramètres) ; `PUT /licence` (administrateurs).
   Lecture seule : **intercepteur global** (après l'authentification : une personne non connectée reçoit 401) qui
   refuse en 403 POST, PUT, PATCH, DELETE, sauf les routes `@PermisEnLectureSeule()` : connexion, réglages
   (paramètres, images, reçus fiscaux, messagerie, clé des sceaux), utilisateurs, sauvegardes et restauration,
   licence, envoi par e-mail de pièces existantes, reçu d'une facture payée, calcul des totaux, arrêt d'une
   convocation. Liste figée par `routes-permises.spec.ts` (toute nouvelle route d'écriture est refusée par défaut
   et le test oblige à décider). Restauration : fiche fusionnée (début d'essai le plus ancien, clé de la sauvegarde
   si valable, sinon l'ancienne). Tests : 9 unitaires (règles), 1 (liste), 6 de bout en bout.
3. Écran : onglet Licence, bandeau d'essai, bon de commande, e-mail de commande.
   **Fait le 24/12/2026** : `GET /licence/commande` (bon de commande : éditeur, association, texte, manques) et
   `POST /licence/commande` (administrateurs, permis en lecture seule : envoi à l'éditeur par la messagerie de
   l'association, refusé sans messagerie ou sans nom et identifiant). Éditeur et tarif dans
   `backend/src/licence/editeur.ts`, **repris de 4D** (QualiSoft, 75 bis rue de Cuire, 69004 Lyon ; 250 € TTC) :
   **à confirmer par l'éditeur**. Lettre de 4D adaptée (série, identifiant, sans Mac/Windows). Écran : onglet
   Paramètres, Licence (état, écarts, saisie de la clé, commande imprimable ou par e-mail après relecture),
   bandeau en haut de chaque écran (essai : masquable jusqu'à la connexion suivante, avertissement à 10 jours ;
   lecture seule : rouge, non masquable), ligne Licence dans Paramètres, Version.
   **Tarif modifiable à tout moment (24/12/2026)** : fichier public `tarif.json` dans le dépôt public
   `Sieste68/simply-asso-web-tarif` (créé avec `gh` le 24/12/2026), champ `tarif` = texte signé `SAWT1.…` (même clé
   que les licences, préfixe distinct). Écrit par `sh outils/licence/licence.sh tarif --dossier … --montant …
   --lettres "…" --sortie tarif.json`. `TarifService` le lit au plus une fois par jour (une heure après un échec),
   attend 5 s au plus, rien n'est envoyé ; coupé par `VERIFICATION_MISES_A_JOUR=non`. Fichier faux, modifié ou plus
   ancien que `TARIF_INTEGRE` (`editeur.ts`, 250 €, 24/12/2026) : ignoré, tarif de l'application utilisé.
4. **Fait le 24/12/2026** : conditions d'utilisation. Texte dans `backend/src/licence/conditions.ts` (`VERSION_CONDITIONS`
   = date du texte, à changer à chaque modification), adapté du `disclaimer.txt` de 4D : **à faire relire par un juriste**
   (responsabilité limitée au prix payé pour la licence). `GET /conditions-utilisation` (public : affiché avant tout
   compte), `GET /conditions-utilisation/acceptation` (connecté : version, date, nom). `POST /premier-utilisateur` exige
   `ConditionsAcceptees: true` (400 sinon, rien de créé) ; l'acceptation est une fiche XData « Conditions
   d'utilisation » (`XType` « Sécurité », `XAlpha` initiales, `XObjet` `{Version, Le, Par}`), créée dans la même
   transaction que l'utilisateur. Module à part (`ConditionsModule`, sans dépendance : le module Licence dépend des
   paramètres, qui dépendent de la connexion). Écran : texte défilant et case obligatoire sous le formulaire du premier
   utilisateur ; bouton « Conditions d'utilisation » dans Paramètres, Version (texte, acceptation, avis si le texte a
   changé depuis). Pas de nouvelle acceptation demandée quand le texte change (à décider le cas échéant). Installation
   existante : aucune acceptation enregistrée (premier utilisateur déjà créé).
5. **Fait le 24/12/2026** : guide `installation/INSTALLATION.md`, section « Licence et période d'essai » (conditions,
   essai de 60 jours, lecture seule, commande, saisie de la clé, série, restauration et réinstallation), conditions
   rappelées à la création du premier utilisateur, essai qui démarre à la mise à jour, lecture du tarif coupée avec
   `VERIFICATION_MISES_A_JOUR=non`. Fiche de l'éditeur `outils/licence/LISEZMOI.md` (dossier privé, émission,
   tarif, clé publique) ; commandes essayées avec une clé jetable.

## 6. Limites à accepter

- Contrôle contournable par qui modifie l'image Docker (le code est lisible) ; l'obscurcir coûterait cher pour peu
  de gain.
- Une installation neuve relance l'essai (comme 4D).
- Une clé partagée entre associations reste utilisable, mais elle affiche le nom de l'association acheteuse.
