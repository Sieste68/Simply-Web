# Ce qui reste de Simply Asso 4D (inventaire du 25/12/2026)

Projet 4D lu en lecture seule (`~/SynologyDrive/Simply Assov20/Project`) : écran principal `Forms/SimplyAsso` (boutons et leurs méthodes),
466 méthodes, formulaires. Comparé au code web (`backend/src`, `frontend/src`) et à `PASSATION.md`. Le reste est fait ou abandonné par décision.

## Absent du web, à décider

| # | Fonction 4D | Où dans 4D | Ce qu'elle fait | État dans le web |
|---|---|---|---|---|
| 1 | **Groupes** | bouton « Groupes », tables `Groupes` et `Associations`, `Groupe_associationEnMasse`, `Groupe_suppressionEnMasse`, `Association_afficheMembresAssoc` | Groupes de membres nommés (ex. « Équipe A », « Bénévoles ») ; ajout et retrait en masse, avec ou sans les entreprises | **Fait le 25/12/2026** (voir PASSATION, Module Membres) |
| 2 | **Publipostage par e-mail** (« Maileur ») | bouton « Maileur », tables `Messages` et `Destinataires`, `Maileur_*`, `Message_creerMail`, `Messages_OnDrop` | E-mail libre à des membres choisis, à un groupe ou à tous, pièces jointes (glisser-déposer), envoi en tâche de fond, historique | **Fait le 25/12/2026** (voir PASSATION, Module Membres) |
| 3 | **Anniversaires et fêtes** | écran principal « Prochains anniversaires », `Anniversaires_Calcul`, `Anniversaire_Affiche`, `ZfJourDeFete`, `ZFeteDePaques` | Prochains anniversaires des membres actifs (année glissante) et fêtes du jour sur l'écran d'accueil | **Fait le 25/12/2026** (voir PASSATION, Module Membres) |
| 4 | **Impression des membres** | bouton « Imprimer » de la liste, `Membres_impression_form`, `Membres_impression_liste` | Fiche imprimée de chaque membre de la sélection (avec adresses) ; Maj : liste imprimée avec logo **Fait le 25/12/2026** (voir PASSATION, Module Membres) |
| 5 | **Cartes de visite** | bouton « Matrix », formulaires `LB_MatrixContacts`, `LB_RichText`, `MatrixContacts_construitPeople` | Annuaire des membres en cartes (nom, contacts), lettres A à Z pour se déplacer | Absent (liste et fiche seulement) |
| 6 | **Message à l'éditeur** | bouton « Contacter QualiSoft », formulaire `messageQualiSoft`, `tbMessageToQualiSoft`, `WEB_AdminMail` | Envoi d'un message au support depuis le logiciel | Absent (seul l'e-mail de commande de licence existe) |
| 7 | **Code PIN** | classe `QS_pin`, `Pin_majBoutons`, `DlgParametresBase` page 5 (ajouté le 29/11/2026) | Code à 4 chiffres par utilisateur, 3 essais, demandé à l'identification | Absent ; mot de passe robuste seulement. **Déconseillé** sur le web (un code à 4 chiffres est trop faible pour un site joignable par le réseau) |
| 8 | **Activités : contrôles et retrait en masse** | `Activite_compteErr*`, `Activite_verifieMembres`, `Activite_supprimeOrphelines`, `Activites_suppressionEnMasse` | Diagnostic (codes en double, présences, participations orphelines) ; `Activites_suppressionEnMasse`, malgré son nom, **retire plusieurs participants** d'une activité (et ne supprime pas d'activités : mal décrit dans la première version de cet inventaire) | **Déjà dans le web** : « Retirer N participants » de la fenêtre d'une activité ; codes uniques et participations orphelines impossibles par construction |
| 9 | **Impression de liste au choix des colonnes** | `LBImpressionListe`, `LBImpressionTableaux`, `ZLBColonnes*`, `DlgImpressionSelection` | Toute liste imprimable, colonnes choisies et mémorisées par utilisateur | **Fait le 25/12/2026 pour la liste des membres** (colonnes au choix, impression et export, choix gardé par utilisateur ; voir PASSATION, Module Membres). Autres listes : colonnes fixes ; planches d'étiquettes d'adresses non faites |

## Abandonné ou remplacé (rien à faire)

- **Ensembles** (`ZEnsemble*`, `DlgEnsemble*`) : sélections enregistrées et calculs ET/OU/SAUF : remplacés par les filtres et la recherche.
- **Droits et profils** (`ZDroits*`, `XDroits`, `XProfils`, `DlgTablesSensibles`, `ZInitTablesSensibles`) : remplacés par le rôle administrateur (23/12/2026).
- **Mots-clés des utilisateurs** (`Utilisateurs_MotsCles`), **sauvegarde dans le cloud** (`ZSauvegardeCopieDansCloud`), **boîte mail** (`XMails`), **historiques** (`XHistoriques`),
  **tâches de fond** (`XTachesDeFond`), **localisations des utilisateurs** (`XLocalisations`) : abandonnés ou non repris (décisions de la passation).
- **Table `Documentation`** : jamais utilisée par une méthode ni un formulaire.
- **Collage depuis Excel** (`yM_DragFromExcel`, `yM_DropText`) : remplacé par l'import CSV des membres.
- **Génération de l'application** (`yAppli_*`, `_APPLI_GENERE_APPLICATION`), outils de développement, composant de support (`ZDemarreSupport`), bulles d'aide (`tips.json`) : propres à 4D.
- **Localisation sur une carte**, **contrôle des sceaux** (« Check »), **graphiques**, **post-it** (« News »), **participations**, **bureau** (« Comité »), **assistant** : faits.

## Recommandation

Par ordre d'utilité pour une association : **4** (impression et export des membres : petit, demandé partout), **1 puis 2** (groupes, puis publipostage :
c'est l'outil de communication de 4D, il réutilise le moteur de la convocation), **3** (anniversaires : petit), **8** (suppression en masse : petit).
**5**, **6** et **9** : utiles mais secondaires. **7** : à écarter.
