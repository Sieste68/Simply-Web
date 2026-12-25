# Simply Asso Web

**Le logiciel de gestion des associations, installé chez vous.**

Membres, activités, factures, caisse, dons et reçus fiscaux, bureau : Simply Asso Web réunit dans un seul outil
tout ce qu'une association gère au quotidien. Il s'utilise depuis un simple navigateur, sur tous les postes de
l'association, et ses données restent **chez l'association** : rien n'est hébergé ailleurs.

Simply Asso Web succède à **Simply Asso**, utilisé depuis des années sous 4D, et en reprend les données.

---

## Pourquoi Simply Asso Web

- **Vos données vous appartiennent.** Le logiciel s'installe sur le NAS, l'ordinateur ou le serveur de l'association.
  Pas d'abonnement à un service en ligne, pas de données personnelles de vos membres sur les serveurs d'un tiers.
- **Pensé pour les bénévoles.** Écrans en français, sans jargon, vérifications à la saisie, avertissements avant toute
  action sans retour. Le trésorier, le secrétaire et le président y trouvent chacun ce qu'il leur faut.
- **Conforme.** Factures électroniques Factur-X, reçus fiscaux sur le modèle de l'administration, pièces comptables
  scellées contre toute modification.
- **Sécurisé.** Données sensibles chiffrées, sauvegardes automatiques chiffrées, accès protégé par mot de passe,
  rôle administrateur.

## Ce que fait Simply Asso Web

### Membres
- Fiche complète : identité, photo, contacts, adresses (avec aide à la saisie et carte), coordonnées bancaires chiffrées,
  suivi des échanges et documents joints.
- Familles et regroupements de facturation (« Facturation à », « Associé à »).
- Filtres (membres, anciens, entreprises, factures non payées…), recherche, import depuis un tableur (CSV) avec aperçu.
- Graphique de l'évolution du nombre de membres par saison.

### Activités et participations
- Activités datées et prestations, inscriptions individuelles ou en masse, présences.
- Feuille de présence imprimée, export de la liste.

### Devis et factures
- Devis à signer avec « Bon pour accord », transformés en facture en un clic.
- **Factures électroniques Factur-X** (PDF/A-3 avec XML EN 16931), factures d'acompte, avoirs.
- Tous les régimes de TVA des associations : assujettie, franchise (293 B), exonérée (261), ou mixte.
- Règlements, acomptes, reçus, envoi par e-mail, export et graphiques.
- Préparation au raccordement à une **plateforme agréée** (norme AFNOR XP Z12-013).

### Caisse
- Journal de toutes les recettes et dépenses, avec imputations et justificatifs (PDF ou photos, par glisser-déposer).
- Solde de départ et solde du jour.
- Vérification des mouvements et **sceaux** qui rendent toute modification ultérieure détectable.
- Journal imprimé, export, graphiques, clôture des exercices avec dossier PDF.

### Dons et reçus fiscaux
- Dons des particuliers et des entreprises, toutes natures (numéraire, nature, abandon de frais…).
- **Reçus fiscaux** sur les modèles officiels (Cerfa 11580 et 16216), à l'unité ou annuels, envoyés par e-mail en série.
- Reçu fiscal pour une cotisation, quand la loi le permet.
- Récapitulatif pour la déclaration des dons, registre des reçus.

### Bureau et vie associative
- Mandats successifs du bureau ou du conseil d'administration, fonctions, passation.
- Feuilles d'émargement (réunion ou assemblée générale), liste des dirigeants à déclarer, suivi des déclarations.
- **Convocations par e-mail**, avec pièces jointes.
- Post-it partagés entre les utilisateurs.

### Administration
- Assistant de première ouverture : l'association est prête en quelques minutes.
- **Sauvegardes chiffrées automatiques** et restauration par un bouton.
- Contrôle des sceaux des factures, de la caisse et des reçus.
- **Reprise complète des données de Simply Asso 4D**.
- Avis à l'écran quand une nouvelle version est disponible.

## Installation

Simply Asso Web s'installe avec **Docker** sur :

- un **NAS** Synology ou QNAP ;
- un **ordinateur** Windows ou Mac ;
- un **serveur** Linux.

Un seul fichier de configuration suffit, et aucun mot de passe technique n'est à inventer : tout est préparé
automatiquement au premier démarrage.

👉 **Toutes les étapes, appareil par appareil : [installation/INSTALLATION.md](installation/INSTALLATION.md).**

## Licence

Simply Asso Web est un logiciel sous licence, édité par l'Association QualiSoft.
Chaque nouvelle installation dispose d'une **période d'essai de 60 jours**, avec toutes les fonctions.
Ensuite, une licence se commande depuis le logiciel (Paramètres, Licence) ; sans licence, les données restent consultables.
Les conditions d'utilisation sont présentées à la première ouverture.

## Technique

Pour les curieux : PostgreSQL, serveur NestJS (TypeScript), interface React. Image Docker pour processeurs Intel et ARM.
