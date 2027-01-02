# Membres

La rubrique **Membres** rassemble les fiches des **membres** de l'association et des **prospects**
(entreprises, collectivités, personnes à qui l'on adresse des devis ou des factures sans qu'elles soient membres).

## La liste des membres

### Filtres

Les boutons au-dessus de la liste choisissent les fiches affichées :

![Liste des membres, avec les filtres et le bandeau des anniversaires](images/membres-liste.png)

| Filtre | Fiches affichées |
|---|---|
| **Tous** | Toutes les fiches. |
| **Membres** | Les membres qui n'ont pas de date de sortie (ni prospects, ni anciens membres). |
| **Prospects** | Les fiches de type « Prospect ». |
| **Anciens membres** | Les fiches qui ont une date de sortie. |
| **Cohérence** | Les membres inactifs sans date de sortie : fiches à vérifier. |
| **Factures non payées** | Les membres qui reçoivent au moins une facture émise et pas entièrement payée. |

À côté, la zone de recherche trouve une fiche par son **nom**, son **prénom** ou son **entreprise**,
et la liste **Tous les groupes** n'affiche que les membres d'un groupe.

> **Conseil** — Les impressions, l'export, les étiquettes, l'e-mail aux membres et l'ajout à un groupe
> portent sur la **liste affichée**, filtre, recherche et groupe compris. Choisissez d'abord les bonnes fiches,
> puis lancez l'action.

### Colonnes affichées

Le bouton **Colonnes** choisit les colonnes de la liste : **Nom de famille**, **Prénom**, **Entreprise**,
**Civilité**, **État**, les dates de **naissance**, d'**inscription** et de **sortie**, **Adresse** (rue, puis code postal et ville ;
triée par ville), **Code postal**,
**Téléphone / e-mail**, **Téléphone**, **E-mail**, **Ville**, **Pays**, **Licence**, **Certificat médical**,
**Assurance**, **Droit à l'image**, **Rattachement**, **Facturation à**, **Associé à**, **Groupes**,
**Factures non payées** (nombre de factures émises non soldées et reste à payer, pour la fiche à qui elles sont
adressées). Chaque colonne se trie par un clic sur son titre ; pour **Factures non payées**, le premier clic met les plus gros restes à payer en tête. Cochez-les, réglez leur ordre avec les flèches, puis
**Appliquer**. Le nom reste toujours affiché, en premier. Votre choix est gardé pour la prochaine fois, pour
vous seul ; **Colonnes par défaut** revient aux colonnes de départ
(voir [Choisir et trier les colonnes d'une liste](demarrer.md#choisir-et-trier-les-colonnes-dune-liste)).

L'onglet **Prospects** a ses propres colonnes et garde son propre choix : ni dates de naissance, d'inscription et
de sortie, ni licence, certificat médical, assurance, droit à l'image ou **Associé à** (champs absents de la fiche
d'un prospect), mais **Type de prospect**, **SIREN**, **SIRET** et **N° de TVA** ; **Facturation à** s'y appelle
**Payeur**. Les onglets **Tous** et **Factures non payées**, qui mêlent membres et prospects, proposent toutes les
colonnes.

### Anniversaires et fête du jour

Au-dessus des filtres, un bandeau annonce la fête du jour (jours fériés) et les **prochains anniversaires**
des membres actifs qui ont une date de naissance. Un clic sur un nom ouvre sa fiche.

## Créer ou modifier une fiche

Cliquez sur **Nouvelle fiche**, ou sur une ligne de la liste pour ouvrir une fiche existante. Une nouvelle fiche est
celle d'un membre, sauf si la liste affiche les **Prospects** : elle est alors d'office celle d'un prospect. Le **Type de fiche**
reste modifiable, et le titre de la fenêtre le rappelle (« Nouveau membre » ou « Nouveau prospect »).

![Fiche d'un membre, onglet Fiche](images/membre-fiche.png)

### L'onglet Fiche

- **Type de fiche** : **Membre** ou **Prospect**.
- **Civilité** (membres) : **Monsieur** ou **Madame**.
- **Actif**, à droite : un membre inactif reste dans la liste, sans être compté comme actif.
- **Nom** (mis en majuscules) et **Prénom**. Pour un membre, le nom est obligatoire ; pour un prospect,
  le nom **ou** l'entreprise suffit.
- **Date de naissance**, **Date d'inscription**, **Date de sortie** (membres). Un membre qui a une date de sortie
  devient un « ancien membre ».
- **Associé à** (membres) et **Facturation à** (**Payeur** pour un prospect) : voir [Rattacher des fiches](#rattacher-des-fiches).
- **N° de licence**, **Droit à l'image**, **Assurance**, **Certificat médical** (membres).
- **Notes** : texte libre.

Cliquez sur **Créer la fiche** (ou **Enregistrer**). Les adresses, les contacts, la photo et le RIB
se saisissent une fois la fiche créée.

### Une fiche ouverte par quelqu'un d'autre

Une fiche ne se modifie que par **une personne à la fois** : la première qui l'ouvre la réserve jusqu'à ce qu'elle
la ferme. Il en va de même pour les factures, les devis, les dons, les activités et les mandats du bureau. Les autres la voient avec le bandeau « Fiche en cours de modification par … depuis … » : ils peuvent la
**consulter**, pas la modifier. Une fois la fiche libérée, **Recharger** affiche la dernière version enregistrée et
permet de la modifier.

Si le navigateur de la personne a été fermé brutalement, la fiche se libère seule au bout de 2 minutes environ.
<!-- administrateur -->
Un administrateur peut aussi cliquer sur **Forcer** pour la libérer tout de suite : ce que l'autre personne était en
train de saisir ne pourra plus être enregistré.
<!-- /administrateur -->

### Un prospect

Pour un prospect, la fiche demande en plus :

- **Entreprise** et **Type de prospect** (liste libre : les types déjà utilisés sont proposés) ;
- **SIRET** (14 chiffres) : le **SIREN** en est tiré automatiquement. Le SIRET est exigé par Chorus Pro
  pour facturer un organisme public ;
- **N° de TVA intracommunautaire** (facultatif) : utile surtout pour un client d'un autre pays de l'Union
  européenne. Le bouton **Calculer** le déduit du SIREN pour un client français. Il est imprimé sur la facture
  et repris dans la facture électronique.

Un prospect n'a ni civilité, ni dates (naissance, inscription, sortie), ni licence, ni droit à l'image,
ni assurance, ni certificat médical, ni onglet **Activités**. Il n'est « Associé à » aucune autre fiche
(une fiche qui devient prospect perd ce rattachement), mais il peut avoir un **Payeur** : c'est le « Facturation à »
des membres. Le payeur d'un prospect est toujours **un autre prospect**, jamais un membre. Une fiche qui passe de prospect à membre perd son SIRET et son n° de TVA.

### La photo

Cliquez sur **Ajouter une photo** sous l'image de la fiche (JPEG, PNG ou WebP, 5 Mo au plus).
**Changer la photo** et **Supprimer la photo** sont au même endroit.

## Rattacher des fiches

Deux zones relient une fiche à une autre :

- **Facturation à** : la personne qui **paie**. Les factures et les devis sont établis à son nom,
  et **ses adresses** servent à toute la famille. Exemple : la fiche d'un enfant porte « Facturation à »
  l'un de ses parents.
- **Associé à** : la fiche de référence à laquelle celle-ci est rattachée, par exemple les membres d'une même famille.
  La fiche indique alors « Famille : *n* personnes ».

Par défaut, une fiche est rattachée à elle-même. On se rattache toujours à la **tête** du groupe :
une fiche à laquelle d'autres sont déjà rattachées ne peut pas, elle-même, être rattachée ailleurs.

Une fiche **sans téléphone ni e-mail** reprend ceux de la personne **Associé à** ; à défaut, ceux de la personne
de **Facturation à** (ou du **Payeur**). La liste, l'impression, l'export, l'e-mail aux membres et la convocation
l'indiquent par « contact de … ».

## Coordonnées : adresses et contacts

L'onglet **Coordonnées** réunit :

![Onglet Coordonnées : contacts et adresses](images/membre-coordonnees.png)

- **Les contacts** (**Ajouter un contact**) : **Nature** (Tél perso, Tél travail, Tél mobile, Mail perso,
  Mail travail, Autre) et **Coordonnée**. Les numéros sont vérifiés et mis en forme : `06 01 02 03 04` en
  métropole, avec l'indicatif en outre-mer (`+262 692 87 10 51` pour La Réunion, même saisi `0692 87 10 51`)
  et à l'étranger (`+32 …`, `+261 …`). Les adresses e-mail sont vérifiées. Pour chaque type (téléphone, e-mail, autre),
  un contact est **principal** : c'est lui qu'affiche la liste.
- **Les adresses** (**Ajouter une adresse**) : en France, des propositions apparaissent pendant la frappe.
  Une adresse sert **par défaut au courrier**, une autre (ou la même) **à la facturation**. **Voir sur la carte**
  montre l'emplacement. À l'étranger, si l'adresse exacte n'est pas connue de la carte, la carte montre
  le code postal et la ville (ou la ville seule) et l'indique : « Position approchée ».

Les adresses appartiennent à la personne de **Facturation à** et sont partagées par tout le groupe.

> Pour les propositions d'adresses et la carte, l'adresse (jamais le nom) est envoyée aux services publics
> de la Base Adresse Nationale et à OpenStreetMap. Sans connexion à Internet, l'adresse se saisit à la main.

## Les autres onglets de la fiche

| Onglet | Contenu |
|---|---|
| **Activités** | Les activités et prestations auxquelles le membre est inscrit, avec sa présence (membres seulement). |
| **Documents** | Point central de documentation de la fiche (voir ci-dessous) ; le nombre de documents est indiqué sur l'onglet : **Documents (3)**. Toujours sur la fiche d'un prospect ; sur celle d'un membre, si l'option est activée ou si la fiche a déjà des documents. |
| **Devis** | Les devis de la personne qui paie (si le module Devis est activé). |
| **Factures** | Les factures de la personne qui paie, avec le total en bas. Le nombre sur l'onglet, **Factures (2)**, est celui des factures **restant à payer** (entièrement ou en partie). |
| **Bureau** | Les mandats où le membre a eu une fonction (si le module Bureau est activé). |
| **Suivi contact** | Les échanges avec la personne : **Ajouter une interaction** (date, nature, sujet, commentaire), puis **Joindre un document** (20 Mo au plus) ; **Tout télécharger** réunit les pièces jointes de l'interaction en un fichier ZIP ; **Envoyer un e-mail** (voir ci-dessous). En bas, **E-mails envoyés (n)** liste tout ce qui a été envoyé à la personne (e-mails aux membres, convocations, factures, devis, reçus fiscaux, e-mails d'interaction), du plus récent au plus ancien : un clic sur la ligne montre le texte. |
| **RIB** | Banque, IBAN et BIC, gardés **chiffrés**. Un seul RIB par fiche. |

### Envoyer un e-mail depuis une interaction

Sur chaque interaction du **Suivi contact**, **Envoyer un e-mail** ouvre un message à relire :

- **Adresse e-mail** : celle de la fiche, à défaut celle de la personne **Associé à**, sinon celle de **Facturation à** ;
  les autres adresses connues sont proposées, et l'adresse peut être saisie à la main.
- **Objet** : le sujet de l'interaction ; **Message** : « Bonjour, », puis la signature de l'association.
- **Pièces jointes de l'interaction à joindre** : cochez celles à envoyer. **Autres fichiers** : glissez-en d'autres ;
  ils sont aussi **enregistrés dans l'interaction**. 10 Mo au total au plus.
- **Copie cachée à l'association**, comme pour les factures.

L'envoi est noté à la fin du commentaire de l'interaction (date, heure, adresse, objet, pièces jointes), et rappelé
à la prochaine ouverture de la fenêtre. La messagerie doit être réglée (Paramètres, Messagerie).

### L'onglet Documents

Il range les documents propres à la fiche : contrat, brochure, proposition, plan… Glissez un ou plusieurs fichiers
dans la zone en pointillés, ou cliquez sur **Choisir des fichiers**. Tous les types de fichiers sont acceptés,
20 Mo au plus chacun. Un clic sur son nom le **télécharge** (il ne s'ouvre jamais dans
Simply Asso Web). Un document du même nom n'est remplacé qu'après confirmation. Comme le reste de la fiche, l'onglet
ne se modifie pas pendant qu'un autre utilisateur a la fiche ouverte.

**Tout télécharger** réunit en un seul fichier ZIP les documents de la fiche et les pièces jointes des interactions
(un dossier par interaction, nommé par sa date et son sujet).

En dessous, **Pièces jointes des interactions** rappelle, pour les retrouver au même endroit, les documents joints aux
échanges de l'onglet **Suivi contact** ; ils se gèrent dans cet onglet.

Quand un prospect devient membre, ses documents restent. L'onglet est présent sur la fiche d'un membre si l'option
**Documents dans la fiche des membres** est activée (Paramètres, Options), ou si la fiche a déjà des documents.

## Supprimer une fiche

Le bouton **Supprimer**, en haut de la fiche, efface **définitivement** les informations de la personne :
contacts, adresses, RIB, interactions, documents, inscriptions, brouillons de devis et de factures.
Il n'y a pas de retour en arrière.

- Les **factures et devis émis** sont gardés, avec leur PDF : ce sont des pièces comptables.
- La suppression est refusée si d'autres fiches sont rattachées à celle-ci, si le PDF d'une facture ou d'un devis
  émis manque, ou si un brouillon de facture a déjà un règlement. Le message dit quoi faire.

> **Conseil** — Pour un membre qui quitte l'association, saisissez plutôt une **date de sortie** :
> la fiche passe dans les « anciens membres » et son historique reste consultable.

## Groupes

Le bouton **Groupes** ouvre la fenêtre **Groupes de membres** (équipes, bénévoles, commissions…) :

- **Nouveau groupe**, **Renommer**, **Copier** (nouveau groupe avec les mêmes membres), **Supprimer**
  (les fiches des membres ne sont pas touchées) ;
- pour ajouter des membres : cherchez-les par leur nom, ou **Ajouter la liste affichée** pour ajouter d'un coup
  toutes les fiches de la liste derrière la fenêtre ;
- cochez des membres, puis **Retirer du groupe**.

Ensuite, la liste **Tous les groupes**, à côté de la recherche, n'affiche que les membres du groupe choisi.

## Envoyer un e-mail aux membres

Le bouton **E-mail** écrit à toutes les personnes de la **liste affichée**, ou aux membres d'un ou plusieurs
**groupes** cochés dans la liste **Groupes** de la fenêtre (les membres de plusieurs groupes ne sont comptés qu'une fois ;
sans groupe coché, c'est la liste affichée) :

1. Vérifiez les destinataires : seuls ceux qui ont une adresse e-mail sont proposés ; les autres sont nommés
   dans un bandeau au-dessus de la liste, pour les joindre autrement.
   Sans adresse propre, l'adresse de la personne **Associé à** est utilisée, à défaut celle de **Facturation à** (ou du **Payeur**).
2. Saisissez l'**Objet** et le **Texte**. Le texte proposé est la lettre type **Information générale**
   (Paramètres, Lettres types), sinon « Bonjour, » et la signature ; **Joindre des fichiers** si besoin (10 fichiers, 10 Mo en tout).
3. Cliquez sur **Envoyer**.

- Chaque message part **à l'adresse e-mail de l'association** (**Paramètres, Association**, obligatoire), avec au plus
  **50 adresses en copie cachée** : personne ne voit les adresses des autres, et il y a beaucoup moins de messages à
  envoyer (200 adresses : 4 messages). Une famille qui partage une adresse ne reçoit le message qu'une fois.
  L'association reçoit ainsi chaque message.
- Les messages partent à un rythme régulier (une pause toutes les 30) pour ne pas être refusés par le serveur
  de messagerie. L'envoi continue sur le serveur même si la fenêtre est fermée ; **Arrêter après ce message** l'interrompt.
- Si un message est refusé par le serveur de messagerie, les 50 adresses de ce message sont signalées en échec.
- Chaque message envoyé se relit dans l'onglet **Suivi contact** de la fiche de chaque destinataire (**E-mails envoyés**).
  Les pièces jointes ne sont pas gardées.

La messagerie de l'association doit être réglée (**Paramètres, Messagerie**).

## Imprimer et exporter

Le bouton **Imprimer** propose :

| Choix | Résultat |
|---|---|
| **Liste des membres** | Liste en paysage : adresse, téléphone et e-mail, licence, certificat médical, assurance, droit à l'image. Sur l'onglet **Prospects** : **Liste des prospects** (type de prospect, adresse, téléphone et e-mail, payeur). |
| **Liste avec colonnes au choix…** | Vous cochez les colonnes (dont **Groupes** et **Factures non payées** ; celles des prospects à part, comme à l'écran) et les ordonnez avec les flèches, puis **Imprimer** ou **Exporter**. Votre choix est gardé pour la prochaine fois. |
| **Annuaire avec photos** | Une carte par personne, deux par ligne. |
| **Étiquettes d'adresses…** | Planches d'étiquettes autocollantes (voir ci-dessous). |

Le bouton **Exporter** crée un fichier CSV avec toutes les informations des fiches de la liste,
à ouvrir avec un tableur (Excel, LibreOffice Calc).

### Étiquettes d'adresses

1. **Planche** : choisissez le format de vos planches A4 (nombre d'étiquettes et dimensions, écrits sur la boîte).
2. **Commencer à l'étiquette n°** : pour réutiliser une planche déjà entamée.
3. **Une étiquette par foyer** (cochée d'office) : les membres facturés à une même personne reçoivent
   une seule étiquette, à son nom.
4. Imprimez.

![Fenêtre des étiquettes d'adresses](images/membres-etiquettes.png)

Les fiches sans adresse sont écartées et comptées. Les réglages sont gardés par le navigateur de ce poste.

> **Conseil** — Faites d'abord un essai sur une feuille ordinaire, posée sur une planche à contre-jour.
> Imprimez toujours **à 100 %** (sans « ajuster à la page »). Si le texte est décalé, corrigez-le avec
> **Décalage vers le bas** et **Décalage vers la droite** (en millimètres, négatif vers le haut ou vers la gauche).

## Importer des membres

Le bouton **Importer** reprend des membres depuis un fichier CSV (tableur enregistré au format CSV),
par exemple une ancienne liste.

1. **Télécharger le modèle** : il donne les titres de colonnes reconnus. Le bloc **Comment préparer le fichier**
   explique chaque colonne. Seuls « Nom » ou « Entreprise » sont obligatoires.
2. Choisissez votre fichier (5 000 lignes au plus) : un **aperçu** montre, ligne par ligne, ce qui sera créé,
   complété ou refusé, avec la raison. Rien n'est encore enregistré.
3. Cliquez sur **Importer** pour enregistrer les lignes valides.

- Une fiche qui existe déjà (même nom et prénom, ou même entreprise) n'est pas créée en double :
  seules ses informations **vides** sont complétées. Une valeur différente est signalée, jamais remplacée.
- **Exporter les lignes refusées** donne un fichier à corriger puis à importer de nouveau.

## Graphique

Le bouton **Graphique** montre, par saison de gestion, les nouveaux membres, les départs et l'effectif en fin de saison.
Les prospects n'y sont pas comptés.
