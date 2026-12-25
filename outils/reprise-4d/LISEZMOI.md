# Reprise 4D : export de la table XData

Méthodes 4D à copier dans le projet Simply Asso (4D 20.5), écrites le 25/12/2026 après lecture du projet
`Simply Assov20` (aucun fichier du projet 4D n'a été modifié). Elles ne modifient aucune fiche.

| Méthode | Rôle |
|---|---|
| `Export_XData` | Méthode à lancer : choisit le dossier, parcourt XData, écrit l'export |
| `Export_XDataDate` | Date 4D → `AAAA-MM-JJ` (null pour `!00-00-00!`) |
| `Export_XDataImage` | `XImage` / `XImageSup` → fichier PNG |
| `Export_XDataEnsemble` | Ensemble enregistré (XBlob) → liste des `PK_UUID` |
| `Export_XDataErreur` | Méthode d'erreur (`ON ERR CALL`) des ensembles |

## Installation et lancement

1. Copier les cinq fichiers `.4dm` dans `Project/Sources/Methods` du projet 4D (4D fermé), ou créer chaque méthode
   dans 4D et coller son contenu. Les commandes sont écrites en anglais, sans jetons : 4D les reconnaît à l'ouverture.
2. Compiler (vérification de syntaxe).
3. Exécuter `Export_XData` **dans un nouveau process** (Exécuter la méthode, case « Nouveau process ») : la relecture
   des ensembles change la sélection courante des tables.
4. Choisir un dossier : un sous-dossier `export-xdata` y est créé (refus s'il existe déjà).

## Contenu de `export-xdata`

- `xdata.json` (UTF-8) : `Format` = `simplyasso-xdata`, `Version` 1, `Le`, `Nombre`, `Anomalies`, `Fiches`.
  Chaque fiche : tous les champs de XData ; dates en `AAAA-MM-JJ` ou `null` ; `XHeure` en secondes ; `XObjet` tel quel.
  - `XImage`, `XImageSup` : `images/<PK_UUID>-XImage.png` ou `null`.
  - `XBlob` : `null` (vide), ou un objet `Nature` :
    - `ensemble` (ensembles de `ZEnsembleStoke` : `XType` = numéro de table) : `Table` et `UUID` (fiches de l'ensemble) ;
      les fiches supprimées depuis sont signalées dans `Anomalies` ;
    - `exclu` : fiche « mes données privées » (clés RSA), jamais exportée ;
    - `binaire` : `Fichier` (`blobs/<PK_UUID>.bin`, contenu brut) et `Taille` (préférences image, BLOB ou tableau de
      textes écrites par `QS.prefSave` ; aucun appel du projet ne les utilise au 25/12/2026).
- `images/`, `blobs/`.

**Données sensibles** : l'export contient les réglages de l'association, dont le mot de passe de messagerie de la fiche
Configuration. Le garder sur le poste, ne pas l'envoyer par e-mail, l'effacer une fois la reprise faite.

## Points à surveiller

Écrites sans 4D sur la machine du web. Points à surveiller sur d'autres bases : relecture des ensembles (`LOAD SET` sur un ensemble ancien), conversion des
images en PNG (`WRITE PICTURE FILE`), lecture de `XBlob` par ORDA.

Essayées le 25/12/2026 sur la base de l'utilisateur : export complet (3 158 fiches), sans erreur.

Import dans Simply Asso Web : Paramètres, **Reprise 4D** (administrateur, installation neuve), en choisissant le dossier `export-xdata`.
