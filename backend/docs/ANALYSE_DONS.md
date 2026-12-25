# Dons et reçus fiscaux — analyse de 4D (21/12/2026)

Lecture seule de `Simply Assov20`. Décisions A à G prises (fin du document).

## Fonctionnement dans 4D
**Don** (table `Donateurs`, n° 20) : une fiche par don ; civilité, nom, prénom, adresse, date (jamais future), montant, numéro (`ID_Don`).
Dans `cerfaDon` : paiement (espèces, chèque, virement/prélèvement/carte), forme (acte authentique, seing privé, don manuel, autres),
nature (numéraire, titres cotés, autres). Donateur retapé à chaque don : **aucun lien avec les membres**.

**Configuration** : une fiche XData (`XNom` « Association », `XType` « 15380*03 », nom historique) : dénomination, adresse, objet,
articles 200, 238 bis et 885-0 V bis A, et 19 types d'organisme (utilité publique avec ses dates, intérêt général, musée, cultuel, etc.).

**Reçu** : CERFA 11580*04, deux pages d'images remplies. « Pour vérification », ou « définitive ». L'impression définitive :
- date `ImpressionCERFA` et fige la fiche ; réimpression possible ;
- crée le mouvement de caisse (recette, TTC, date du don), sauf option `DonSansCaisse` ;
- calcule un sceau SHA-256.

**Liste** : ajout, configuration, export, graphique par année civile, liste imprimée d'une année. Pas de bouton de suppression.

## Points faibles de 4D, à ne pas reproduire
1. **Modèle périmé** : 11580*04 ; le modèle en vigueur est le **11580*05** (SIREN ou RNA, pays, frais de bénévoles, article 978).
2. L'article 885-0 V bis A (ISF) n'est plus celui du modèle : c'est le **978** (IFI).
3. Entreprises : 4D coche l'article 238 bis sur le reçu des particuliers. Il existe un modèle distinct, le **16216*03**.
4. Un don sans reçu n'entre jamais en caisse, alors que l'argent est encaissé.
5. Un don « autre » (en nature) ou en titres crée quand même une recette en caisse.
6. Numéro = nombre de fiches + 1 : deux fiches ouvertes en même temps ont le même numéro, un trou en crée un double.
7. Nom, adresse du donateur et configuration non contrôlés avant l'impression définitive.
8. Aucun moyen d'annuler un reçu faux. Copie du reçu non gardée dans la base.
9. Nom du donateur recopié dans la description du mouvement de caisse.
10. Seconde date de publication (utilité publique) saisie mais apparemment non imprimée (erreur de liaison).

## Déjà prêt dans le web
Table `Donateurs` (vide), options `DonActif` et `DonSansCaisse`, PDF (`pdfkit`), montant en lettres (`montant-lettres.ts`), numérotation avec verrou,
sceaux chaînés, justificatifs, envoi par e-mail, export CSV, impression, graphiques par saison, aide à la saisie d'adresse.

## Cadre légal (recherche du 21/12/2026, à confirmer par un comptable)
- **Présentation libre**, à condition de reproduire toutes les mentions du modèle ; seule la rubrique qui concerne l'organisme peut figurer.
  Format de 10 × 21 à 21 × 30,5 cm. Montant en chiffres et en lettres (lettres facultatives si les chiffres sont entre astérisques).
  Adresse complète du donateur. Signature lisible du président, du trésorier ou d'une personne habilitée ; elle peut être imprimée.
  Envoi par internet permis si le donateur ne peut pas modifier le reçu. ([BOI-IR-RICI-250-40](https://bofip.impots.gouv.fr/doctrine/BOI-IR-RICI-250-40), § 30 à 100)
- **Particuliers** : [2041-RD, cerfa 11580*05](https://www.impots.gouv.fr/formulaire/2041-rd/recu-des-dons-et-versements-effectues-par-les-particuliers-au-titre-des-articles).
  Reçu unique pour l'année permis, avec « cumul 2026 » à la place de la date (même BOI, § 100).
- **Entreprises** : [2041-MEC-SD, cerfa 16216*03, millésime 2026](https://www.impots.gouv.fr/formulaire/2041-mec-sd/recu-des-dons-et-versements-effectues-par-les-entreprises-au-titre-de).
  Dénomination, forme juridique, SIREN ; dons en nature (valeur donnée par l'entreprise, description exhaustive) séparés des versements.
  Reçu unique possible pour une période, qui ne doit pas être à cheval sur deux exercices de l'entreprise.
- **Déclaration annuelle** (article 222 bis du CGI) : montant total des dons ayant donné lieu à un reçu et nombre de reçus, sans aucun nom.
  Dans les trois mois de la clôture ; exercice clos le 31 décembre : deuxième jour ouvré suivant le 1er mai. Aucune déclaration si aucun reçu.
  ([impots.gouv.fr](https://www.impots.gouv.fr/professionnel/declaration-des-dons-et-recus))
- **Conservation six ans** des pièces (article L. 102 E du LPF) : registre des dons, copies des reçus, relevés. Le contrôle compare les reçus
  et les sommes encaissées. ([BOI-CF-COM-20-40](https://bofip.impots.gouv.fr/bofip/11121-PGP.html))
- **Amende** pour reçu délivré sciemment à tort (article 1740 A) : taux de la réduction d'impôt appliqué aux sommes indiquées.
  ([BOFiP](https://bofip.impots.gouv.fr/node/332944)) En cas de doute sur l'éligibilité : rescrit (article L. 80 C du LPF).
- **Contrepartie** : seul le montant ouvrant droit à réduction figure sur le reçu ; pas de contrepartie, hors biens de faible valeur
  (au plus le quart du don, plafonné). ([service-public.gouv.fr](https://www.service-public.gouv.fr/particuliers/vosdroits/F426))
- **Frais de bénévoles abandonnés** : reçu permis ; garder les justificatifs et la renonciation écrite.
  ([service-public.gouv.fr](https://www.service-public.gouv.fr/associations/vosdroits/F1132))
- **Reçu erroné** : aucune procédure officielle française trouvée. Un guide d'éditeur conseille un nouveau reçu avec un nouveau numéro.

## Règles proposées
- **Don** et **reçu** séparés : un don s'enregistre sans reçu ; le reçu a son propre numéro `AAAA-NNNNN`, donné à l'émission, suite sans trou.
- Donateur : particulier (nom, prénom) ou entreprise (dénomination, forme juridique, SIREN) ; adresse complète exigée pour le reçu.
- Nature : numéraire, titres cotés, abandon de revenus ou de produits, frais de bénévole, nature. Paiement demandé pour le numéraire seulement.
- Don en nature : description obligatoire. Frais de bénévole : rappel des pièces à joindre (justificatifs et renonciation).
- Réglages du reçu : écran à part, contrôlé ; SIREN ou RNA (RNA absent des paramètres actuels), pays, objet, type d'organisme de chacun des deux
  modèles (les listes diffèrent), articles, signataire. **Aucun reçu possible avant que l'association ait confirmé y avoir droit.**
- Émission : aperçu marqué « SPÉCIMEN », contrôles, puis PDF enregistré, scellé, non modifiable. Actions depuis la liste : reçu, PDF, envoi.
- Liste : filtres « sans reçu », « reçu émis », année, recherche ; totaux ; export ; liste imprimée de l'année (registre des dons).
- **Bilan pour la déclaration** : montant et nombre de reçus d'une année civile ou d'un exercice, reçus annulés exclus.
- Graphique par saison de gestion ; reçus et numéros toujours par année civile.
- Caisse : description « Don n° … », **sans le nom**.

## Risques
- Migration : colonnes ajoutées à `Donateurs`, nouvelle table des reçus. Table vide aujourd'hui, aucune donnée modifiée. Sauvegarde avant.
- **Le logiciel ne peut pas vérifier que l'association a droit aux reçus** : elle en est seule responsable.
- Suppression d'un membre donateur : ses reçus gardent son nom et son adresse six ans au moins ; seul le lien est coupé.
- Les modèles changent (16216 est déjà à sa troisième version) : à surveiller chaque année.
- Écriture comptable des dons en nature et des frais abandonnés : hors de la caisse, à voir avec le comptable.

## Étapes
1. ~~Réglages du reçu, puis dons : liste, saisie, lien membre, caisse~~ (fait le 21/12/2026). 2. Reçu des particuliers : émission, PDF, sceau, envoi, annulation.
3. ~~Reçu des entreprises et reçu annuel~~ (faits le 21 et le 22/12/2026). 4. Bilan pour la déclaration et registre (faits le 22/12/2026), export, graphique.

## Décisions prises (21/12/2026) : tous les conseils acceptés
- **A. Présentation** : reçu dessiné par le logiciel, toutes mentions reproduites, une page si possible, sans logo de l'État (conseillé), ou copie du formulaire officiel (deux pages, à refaire à chaque version).
- **B. Entreprises** : reçu 16216 en plus de celui des particuliers (conseillé).
- **C. Caisse** : mouvement dès l'enregistrement d'un don **en argent**, et aucun pour les autres (conseillé), ou seulement au reçu, comme 4D. `DonSansCaisse` toujours respecté.
- **D. Membres** : donateur choisi parmi les membres (nom et adresse repris) ou saisi à la main (conseillé), ou toujours à la main, comme 4D.
- **E. Reçu annuel** : un reçu pour tous les dons d'une année, en plus du reçu par don ; un don ne figure jamais sur deux reçus valides (conseillé).
- **F. Erreur** : reçu annulé avec un motif, copie gardée, nouveau reçu avec un nouveau numéro (conseillé). Un mouvement déjà vérifié se compense par un mouvement inverse.
- **G. Signature** : nom et qualité du signataire, avec image de signature facultative dans les réglages (conseillé), ou signature à la main sur papier.

Plus tard, si besoin : reçu pour une cotisation sans contrepartie réelle (permis dans certains cas).
**Fait le 25/12/2026** (voir PASSATION, « Reçu fiscal d'une cotisation »).

## Suivi des formulaires officiels (demandé le 21/12/2026, à faire avec l'étape 2)
Les reçus sont dessinés par le logiciel (décision A) : un nouveau modèle demande une mise à jour du logiciel, pas un simple téléchargement.
Proposé : chaque mois, lecture des pages impots.gouv.fr des deux formulaires (numéro cerfa et millésime) ; si l'un change, alerte dans
Paramètres, Reçus fiscaux, et pour l'éditeur. Rien n'est envoyé (aucune donnée de l'association). Sans Internet : rien ne bloque.
