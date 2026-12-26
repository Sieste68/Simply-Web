# Venir de Simply Asso 4D

Une association qui utilisait **Simply Asso** (version 4D) peut reprendre toute sa base dans Simply Asso Web :
réglages, utilisateurs, membres, activités, factures et règlements, caisse, devis, dons, bureau, messages envoyés,
photos et documents.

> La reprise est faite par l'éditeur, avec l'association. Cette page en décrit le déroulement.

## Conditions

- La reprise se fait dans une **installation neuve**, avant toute saisie. Seuls la création du premier utilisateur
  et l'assistant des premiers réglages sont permis avant elle.
- Elle se fait **une seule fois**, en une seule opération : tout ou rien.
- Elle est réservée à un **administrateur**. L'onglet **Paramètres, Reprise 4D** disparaît une fois la reprise faite,
  ou dès que la base contient des données.

## 1. Exporter depuis Simply Asso 4D

Dans Simply Asso 4D, lancez la méthode **Export_Reprise**. Elle écrit sur le poste un dossier `export-reprise`
qui contient toute la base. Rien n'est modifié dans 4D.

> **Attention** — Le dossier `export-reprise` contient des données personnelles, des IBAN et les mots de passe des
> utilisateurs, **en clair**. Gardez-le sur ce poste, ne l'envoyez à personne, et supprimez-le une fois la reprise faite.

## 2. Reprendre dans Simply Asso Web

1. **Paramètres, Reprise 4D**, puis **Choisir le dossier export-reprise**.
2. Un aperçu indique, table par table, ce qui sera repris, et ce qui empêcherait la reprise. Rien n'est encore enregistré.
3. **Reprendre ces données**, puis confirmez.

La reprise dure quelques minutes (plus pour une base qui a beaucoup de factures) et continue sur le serveur même si
vous fermez la page. À la fin, **Recharger** la page pour voir les données reprises.

## 3. Après la reprise

- Lisez la liste **À vérifier ou à compléter après la reprise** : informations écartées ou à saisir de nouveau.
- Les **utilisateurs de 4D gardent leurs initiales et leur mot de passe** (un compte sans mot de passe dans 4D devra
  utiliser « Mot de passe oublié », ou en recevoir un d'un administrateur ; un utilisateur 4D qui a les mêmes initiales
  qu'un compte déjà créé n'est pas repris). Le mot de passe de la **messagerie** n'est
  jamais repris : saisissez-le dans **Paramètres, Messagerie**. La banque, l'IBAN et le BIC de l'association sont à saisir
  dans **Paramètres, Facturation**.
- Les **factures émises dans 4D** sont reprises figées. Celles dont le PDF manquait reçoivent un PDF reconstitué,
  marqué « Reconstitution d'une facture de Simply Asso 4D - n'est pas l'original ».
- **Supprimez le dossier `export-reprise`** du poste.
- Choisissez la phrase secrète des sauvegardes si ce n'est pas fait (voir [Sécurité des données](securite.md#sauvegardes)).
