# Paramètres et utilisateurs

<!-- administrateur -->
La rubrique **Paramètres** réunit les réglages de l'association et du logiciel, en onglets. Tout utilisateur peut les
consulter ; presque tous ne se modifient que par un **administrateur**. Pour les autres, ils sont grisés, avec le bandeau
« Réservé aux administrateurs : vous pouvez consulter, pas modifier ».

## Qui modifie quoi

| Onglet | Tout utilisateur | Administrateur |
|---|---|---|
| Association, Facturation, Logo et RIB, Lettres types, Messagerie, Plateforme agréée, Reçus fiscaux, Options, Sécurité | Consulte | Modifie |
| Contrôle des sceaux | Contrôle les sceaux, vérifie une empreinte | Crée aussi la clé des sceaux, réserve les corrections de la caisse |
| Clôture | Voit les exercices | Clôture et rouvre |
| Sauvegardes | Consulte | Phrase secrète, sauvegarde, téléchargement, restauration |
| Licence | Voit l'état de la licence | Commande et saisit la licence |
| Version | Version installée, conditions d'utilisation, guide | Dernière version publiée, marche à suivre, **Relancer l'assistant** |

Si un réglage doit changer et que vous n'êtes pas administrateur, demandez-le à l'un d'eux : la rubrique
**Utilisateurs** montre qui l'est (étiquette **Administrateur**).

## Association

Nom de l'association, adresse, **Adresse e-mail**, **SIRET** (le SIREN en est tiré), **Code APE**,
**N° de TVA intracommunautaire** (bouton **Calculer**), **Numéro RNA** (W suivi de 9 caractères ; en Alsace-Moselle,
le numéro au registre du tribunal).

La case **Association inscrite de droit local (Alsace-Moselle)** adapte la liste des dirigeants et les jours fériés.

> Ces informations sont imprimées sur les factures, les devis et les reçus fiscaux. Les factures exigent l'adresse,
> l'e-mail et le SIRET de l'association.

## Facturation

- **Régime de TVA** : **Tout est soumis à la TVA**, **Franchise en base (article 293 B du CGI)**,
  **Tout est exonéré (article 261 du CGI)** avec son **Motif de l'exonération**, ou **Mixte** (certaines activités taxées,
  d'autres exonérées : choix sur chaque activité) ;
- **Taux de TVA proposés** (**Ajouter un taux**) et **Taux par défaut** d'une nouvelle activité ;
- **Moyen de paiement habituel** ; **Banque**, **IBAN** et **BIC** (obligatoires pour une facture payable par virement) ;
- **Pénalités de retard** (vide : texte légal par défaut), **Assureur et n° de police**, couverture de l'assurance ;
- **Solde de départ de la caisse** et sa date (voir [Caisse](caisse.md#solde-de-depart)).

> **Attention** — Le logiciel applique le régime choisi sans pouvoir dire si une activité a droit à l'exonération.
> Faites valider vos choix de TVA par un comptable. Après un changement de régime, les brouillons à revoir sont signalés.

## Logo et RIB

Le **logo** (JPEG ou PNG, 5 Mo au plus) est imprimé sur les factures, devis et reçus ; l'**image du RIB** est imprimée
sur les factures ; la **signature** est imprimée sur les reçus fiscaux.

## Lettres types

Dans cet ordre : message d'envoi d'un **devis**, **Conditions spécifiques des devis** imprimées au pied de chaque devis,
messages d'envoi d'une **facture** et d'un **reçu fiscal**, et **Information générale** : texte proposé pour un
[e-mail aux membres](membres.md#envoyer-un-e-mail-aux-membres). Si une **signature des e-mails** est réglée (voir [Messagerie](#messagerie)), elle est
ajoutée après chaque lettre type : n'y mettez pas de formule de politesse.

## Messagerie

Le compte e-mail de l'association, qui envoie factures, devis, reçus, convocations, e-mails aux membres et codes de
mot de passe oublié :

1. **Fournisseur** : Gmail, Free, Orange (réglages remplis d'office) ou autre ;
2. **Serveur d'envoi**, **Port** (souvent 465 ou 587), **Identifiant**, **Mot de passe du compte**,
   **Adresse d'expédition**, **Nom affiché** ;
3. **Signature des e-mails** (facultative) : quelques lignes de texte simple (nom, fonction, téléphone, site…) placées à
   la fin des messages proposés pour les factures, les devis, les reçus fiscaux, les e-mails aux membres et les
   convocations, toujours modifiables avant l'envoi. Vide : « Cordialement, » suivi du nom de l'association. Les messages
   techniques (code de mot de passe oublié, essai) n'en ont pas ;
4. **Envoyer par défaut une copie de chaque e-mail à l'association** (facultatif) : la case **Copie cachée à
   l'association** est alors cochée d'office sur chaque écran d'envoi (factures, devis, reçus fiscaux, commande de
   licence), où elle peut être décochée. La copie part en **copie cachée** à l'adresse e-mail de
   l'association (**Association**) : le destinataire ne la voit pas. L'e-mail aux membres et la convocation, eux, sont
   toujours adressés à l'association (les personnes en copie cachée). Le code de mot de passe oublié et le message d'essai n'en ont jamais ;
5. **Envoyer un message d'essai** : il arrive à votre propre adresse.

> Gmail demande un « mot de passe d'application » ; chez Free, le « SMTP authentifié » doit être activé.
> Les adresses Outlook et Hotmail ne sont pas utilisables (Microsoft exige une autre méthode de connexion).
> Le mot de passe est gardé chiffré et n'est jamais réaffiché.

## Plateforme agréée

Préparation du raccordement à une **plateforme agréée de facturation électronique** (nom, adresses, identifiant et secret
fournis par la plateforme, mode essai ou production, **Tester la connexion**). L'envoi des factures par la plateforme
viendra dans une prochaine version.

## Reçus fiscaux

Réglages exigés avant le premier reçu (voir [Dons et reçus fiscaux](dons.md#avant-le-premier-recu-les-reglages)) :
**Type d'organisme**, **Objet de l'association**, **Pays du siège**, articles du code général des impôts
(**Réductions d'impôt**), **Signataire** et **Qualité du signataire**, et la confirmation que l'association a le droit
de délivrer des reçus. Un bandeau dit si les reçus peuvent être délivrés ou ce qui manque.

## Options

- **Gestion des devis**, **Gestion des dons**, **Gestion du bureau** : affichent ou masquent ces rubriques
  (rien n'est effacé) ;
- **Don sans mouvement de caisse** ;
- **Durée de validité d'un devis** (3 mois au départ) ;
- **Début de la saison de gestion** : le mois où commence l'année de l'association (janvier = année civile), repris par
  les graphiques et les périodes proposées ; les numéros de factures repartent toujours à 1 en janvier ;
- **Post-it**, **Ouvrir les post-it à la connexion** et durée d'affichage d'une note ;
- **Documents dans la fiche des membres** : l'onglet **Documents** est toujours sur la fiche d'un prospect ; activée,
  aussi sur celle d'un membre (une fiche qui a déjà des documents garde son onglet).

![Paramètres, onglet Options](images/parametres-options.png)

## Sécurité

**Déconnexion automatique après une période d'inactivité** : 15 minutes au départ ; 0 = jamais (déconseillé :
un poste laissé sans surveillance donne accès aux données des membres).

<!-- /administrateur -->
<!-- utilisateur -->
La rubrique **Paramètres** réunit les réglages de l'association et du logiciel. Ils sont faits par les **administrateurs** :
vous pouvez les consulter (onglets grisés, avec le bandeau « Réservé aux administrateurs : vous pouvez consulter,
pas modifier »), et vous servir des onglets ci-dessous.

<!-- /utilisateur -->
<!-- administrateur -->
## Contrôle des sceaux, Clôture, Sauvegardes

Voir [Sécurité des données](securite.md).

<!-- /administrateur -->
<!-- utilisateur -->
## Contrôle des sceaux

**Paramètres, Contrôle des sceaux** vérifie que les pièces comptables n'ont pas été modifiées hors du logiciel, et
vérifie le code de contrôle d'une liste imprimée : voir [Sécurité des données](securite.md#sceaux-et-controle).

## Clôture

**Paramètres, Clôture** montre les exercices et leur état : voir [Sécurité des données](securite.md#cloture-des-exercices).

<!-- /utilisateur -->
## Licence

<!-- administrateur -->
État de la licence (période d'essai, licence accordée, lecture seule), commande et saisie de la clé :
voir le chapitre [Licence et période d'essai](licence.md).
<!-- /administrateur -->
<!-- utilisateur -->
État de la licence (période d'essai, licence accordée, lecture seule) : voir le chapitre
[Licence et période d'essai](licence.md).
<!-- /utilisateur -->


## Version

<!-- administrateur -->
Numéro de la version installée ; pour les administrateurs, la dernière version publiée et la marche à suivre pour
mettre à jour. On y trouve aussi les **conditions d'utilisation**, ce **guide d'utilisation** et, pour les administrateurs,
le bouton **Relancer l'assistant**.
<!-- /administrateur -->
<!-- utilisateur -->
Numéro de la version installée, **conditions d'utilisation** et ce **guide d'utilisation**.
<!-- /utilisateur -->


## Utilisateurs

<!-- administrateur -->
> **Réservé aux administrateurs** — Créer, modifier ou supprimer le compte d'un autre utilisateur.

La rubrique **Utilisateurs** liste les comptes. Un administrateur crée un compte (initiales, nom, prénom, e-mail,
mot de passe, case **Administrateur**), le modifie ou le supprime. Chacun peut modifier sa fiche et son mot de passe.
Changer un mot de passe ferme les autres sessions de la personne. Voir aussi
[Démarrer](demarrer.md#utilisateurs-et-administrateurs).
<!-- /administrateur -->
<!-- utilisateur -->
Dans la rubrique **Utilisateurs**, vous pouvez modifier votre fiche (nom, prénom, e-mail) et votre mot de passe.
Changer de mot de passe ferme vos autres sessions. Un nouveau compte se demande à un administrateur.
<!-- /utilisateur -->
