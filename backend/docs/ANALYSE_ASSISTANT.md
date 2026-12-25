# Analyse : assistant de première ouverture (25/12/2026)

## 1. Ce que fait 4D (lu en lecture seule)

- Formulaire `wizard`, ouvert par `ZProcessDemarre` à chaque démarrage tant que la fiche XData `wizard` a `XBool` faux.
- 6 pages :
  1. présentation (« toutes ces informations sont nécessaires à l'édition des devis et factures ; modifiables ensuite
     dans Configuration ») ;
  2. dénomination et adresse ;
  3. logo ;
  4. identité juridique (SIRET, SIREN, APE) et banque (nom, IBAN, BIC), pour les virements ;
  5. personnalisation : modules (dons, devis, bureau, news) et TVA (indépendant, hors champ) ;
  6. sécurité : identification facultative (premier utilisateur).
- **Valider** : enregistre la fiche Configuration ; la case « Ne plus afficher » met `XBool` à vrai. Sans la case,
  l'assistant revient au démarrage suivant. **Annuler** : demande confirmation si quelque chose a changé.

## 2. Ce qui change avec la version web

- La page 6 n'a plus lieu d'être : le premier utilisateur, obligatoire, est créé avant tout (avec les conditions
  d'utilisation).
- Le web ajoute des réglages que 4D n'avait pas, ou qui comptent davantage ici :
  - la **phrase secrète des sauvegardes** : sans elle, aucune sauvegarde automatique ;
  - la **clé de chiffrement** à mettre en lieu sûr (guide, étape 5) ;
  - la **messagerie** : envoi des factures, convocations, mot de passe oublié ;
  - la licence : essai de 60 jours.
- Tous les écrans existent déjà dans Paramètres, chacun avec son bouton Enregistrer :
  Association (avec le RNA), Logo et RIB, Facturation (banque, régime de TVA), Options (modules, saison), Messagerie,
  Sauvegardes.

## 3. Proposition

Un assistant en étapes (`Steps` d'Ant Design) qui **réutilise les écrans des Paramètres**, sans les recopier :

1. Bienvenue : ce que l'assistant va demander, tout reste modifiable dans Paramètres.
2. Association : nom, adresse, e-mail, SIRET, APE, n° de TVA, RNA.
3. Logo.
4. Facturation : banque, IBAN, BIC, régime de TVA.
5. Modules et saison : dons, devis, bureau, post-it, début de la saison de gestion.
6. Messagerie (facultative).
7. Sauvegardes : choix de la phrase secrète.
8. Fin : ce qui manque encore (par exemple, ce qui bloquerait une facture ou un reçu), rappel de la clé de
   chiffrement à mettre en lieu sûr et de la période d'essai.

Boutons « Précédent », « Suivant » (chaque étape s'enregistre par son propre bouton, comme dans Paramètres), « Passer »
et « Terminer ». État dans une fiche XData `Assistant` (`XType` « Configuration ») : terminé ou non, par qui, quand.
Aucune migration.

## 4. Décisions à prendre

| | Question | Recommandation |
|---|---|---|
| A | Quand l'assistant s'ouvre | Juste après la création du premier utilisateur, puis à chaque connexion d'un administrateur tant qu'il n'est ni terminé ni écarté (« Ne plus afficher ») ; jamais pour les autres utilisateurs |
| B | Installations existantes (votre NAS) | Ne pas l'ouvrir si l'association a déjà un nom enregistré |
| C | Étapes obligatoires | Aucune : tout peut se passer ; l'étape Fin liste ce qui manque |
| D | Relancer plus tard | Bouton « Relancer l'assistant » dans Paramètres, Version |

### Décisions prises (25/12/2026) : toutes selon la recommandation

- A : ouvert après la création du premier utilisateur, puis à chaque connexion d'un administrateur tant qu'il n'est ni
  terminé ni écarté.
- B : pas ouvert sur une installation dont l'association a déjà un nom.
- C : aucune étape obligatoire, l'étape Fin liste ce qui manque. **Changé le 25/12/2026 (demande de l'utilisateur) : le nom de
  l'association est obligatoire** : pas d'étape au-delà d'Association sans nom enregistré ; « Terminer » et « Ne plus afficher »
  refusés sans lui (409 du serveur, retour à l'étape Association) ; la croix reste permise (l'assistant revient à la connexion suivante).
- D : bouton « Relancer l'assistant » dans Paramètres, Version (administrateurs).

A et B ensemble : à la première ouverture, la fiche `Assistant` est créée « en cours ». Ensuite, seul son état compte
(le nom saisi à l'étape Association ne la ferme pas). Une installation sans fiche et avec un nom est une installation
existante : rien ne s'ouvre.

## 5. Étapes (après les décisions)

1. Serveur : fiche `Assistant`, `GET /assistant` (faut-il l'ouvrir ?), `PUT /assistant` (terminé ou écarté ;
   administrateur), `DELETE` ou remise à zéro pour le relancer ; permis en lecture seule.
2. Écran : fenêtre en étapes réutilisant les écrans des Paramètres, ouverture selon A et B, étape Fin.
3. Essais (tests e2e et parcours navigateur), guide et passation.

**Fait le 25/12/2026** (étapes 1 à 3) :
- Serveur `src/assistant` : `decision` (`assistant.regles.ts`, testée), fiche XData « Assistant » (`XType` « Configuration »,
  `XObjet` `{Etat, Par, Le}`). `GET /assistant` (tous ; `AOuvrir` vrai pour un administrateur seulement ; crée la fiche
  « en cours » à la première ouverture d'une installation neuve). `PUT /assistant` (`Etat` = `en-cours` pour relancer,
  `termine`, `ecarte` ; administrateurs ; permis en lecture seule). `FichesXDataService` exporté par `ParametresModule`.
- Écran `frontend/src/assistant/Assistant.tsx` : fenêtre de 8 étapes, écrans des Paramètres réutilisés ; une saisie non
  enregistrée fait demander confirmation avant de changer d'étape (`SuiviSaisie`, `assistant/suivi.ts`, renseigné par
  `Formulaire`). Croix : revient à la connexion suivante. Étape Fin : manques relus sur le serveur (nom, adresse, e-mail,
  SIRET, RNA ou SIRET, IBAN si virement, logo, messagerie), phrase des sauvegardes, clé de chiffrement, essai. Bouton
  « Relancer l'assistant » dans Paramètres, Version. Le menu relit les options à la fermeture (modules).
- Tests : `assistant.regles.spec.ts`, `test/assistant.e2e-spec.ts` ; parcours navigateur (ouverture après le premier
  utilisateur, confirmation, bilan, croix puis reconnexion, Terminer, Relancer, Ne plus afficher).
