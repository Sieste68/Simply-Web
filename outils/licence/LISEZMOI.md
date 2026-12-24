# Licences Simply Asso Web : fiche de l'éditeur

Ces commandes servent à l'éditeur seul, sur son Mac. Ce dossier `outils` n'entre jamais dans l'image Docker.
Il faut Node 22.18 ou plus récent. Lancez toutes les commandes depuis la racine du dépôt (`Simply Web`).

## Le dossier privé

Le **dossier privé** contient la clé privée (`prive.pem`) et le registre des licences (`registre.csv`).
- Il doit être **hors du dépôt** (le script refuse sinon), par exemple `"$HOME/data"`.
- Écrivez `"$HOME/data"`, pas `"~/data"` : entre guillemets, `~` n'est pas remplacé.
- **Clé privée perdue** : plus aucune licence ne peut être émise, et il faudrait publier une nouvelle version de
  l'application avec une nouvelle clé publique. Gardez-en une copie hors du Mac : gestionnaire de mots de passe
  ou clé USB chiffrée.
- **Clé privée volée** : n'importe qui peut fabriquer des licences et des tarifs. Ne l'envoyez à personne, ne la
  mettez dans aucun dépôt.
- `creer-cles` a déjà été fait le 24/12/2026, et la clé publique est inscrite dans l'application
  (`backend/src/licence/cle-publique.ts`). **Ne recommencez pas** : le script refuse de remplacer une clé existante.
  Une nouvelle paire rendrait invalides toutes les licences déjà vendues.

## Émettre une licence

Après le règlement d'une association :

```sh
sh outils/licence/licence.sh emettre --dossier "$HOME/data" --nom "Nom de l'association" --identifiant W751234567 --serie 0
```

- `--nom` : le nom de l'association, tel qu'il figure sur le bon de commande.
- `--identifiant` : le numéro RNA (`W` suivi de 9 caractères) ou le SIREN (9 chiffres, contrôlé). Pour une
  association d'Alsace-Moselle sans RNA, mettez la référence au registre du tribunal entre guillemets
  (`"TJ Mulhouse vol. 45 folio 12"`).
- `--serie` : la série de versions achetée (`0` pour les versions 0.x). La licence vaut pour cette série et les
  précédentes.
- `--numero` (facultatif) : numéro de licence ; par défaut, le suivant du registre.

La commande affiche la clé (texte commençant par `SAW1.`) et l'ajoute à `registre.csv`. Envoyez cette clé à
l'association par e-mail. Elle la colle dans **Paramètres**, **Licence**.

## Changer le tarif

Le tarif affiché dans les bons de commande vient du fichier `tarif.json` du dépôt **public**
`Sieste68/simply-asso-web-tarif`. Les installations le lisent une fois par jour au plus.

1. Fabriquez le fichier signé :

   ```sh
   sh outils/licence/licence.sh tarif --dossier "$HOME/data" --montant 250 --lettres "deux cent cinquante euros" --sortie "$HOME/Desktop/tarif.json"
   ```

   `--date` (facultatif, `AAAA-MM-JJ`) : la date du tarif ; par défaut, aujourd'hui. Un tarif plus ancien que celui
   inscrit dans l'application est ignoré.
2. Remplacez `tarif.json` dans le dépôt public, puis commitez avec l'identité neutre « Association QualiSoft »
   (jamais votre nom ni l'adresse de votre Mac : ce dépôt est public) et poussez sur la branche `main`.
3. Les installations prennent le nouveau tarif dans les 24 heures. Un fichier modifié à la main ou mal signé est
   ignoré : elles gardent alors le tarif inscrit dans leur version (`backend/src/licence/editeur.ts`).

## Afficher la clé publique

```sh
sh outils/licence/licence.sh publique --dossier "$HOME/data"
```

Elle doit être identique à `CLE_PUBLIQUE_LICENCE` dans `backend/src/licence/cle-publique.ts`.
Elle n'est pas secrète.
