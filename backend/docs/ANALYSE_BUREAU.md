# Bureau / comité de direction — analyse (22/12/2026)

Demandé le 22/12/2026 : « prépare la gestion du bureau / comité de direction ». Ce document reprend ce que fait 4D,
le cadre légal, ses points faibles et une proposition par étapes. **Rien n'est encore codé** : décisions A à G à prendre.

## 1. Cadre légal (lu le 22/12/2026)
- **Loi 1901** (hors Alsace-Moselle) : tout changement de dirigeants est à déclarer **dans les 3 mois** au greffe des associations du département ;
  il n'est opposable aux tiers qu'une fois déclaré. Pour chaque dirigeant : « nom, prénoms, profession, domicile, nationalité et fonction ».
  Une liste **consolidée et à jour** de l'équipe dirigeante est jointe ; un récépissé est délivré. Amende jusqu'à 1 500 € (3 000 € en récidive).
  Source : [service-public.gouv.fr, F34797](https://www.service-public.gouv.fr/associations/vosdroits/F34797) (vérifiée le 05/11/2024).
- Déclaration : en ligne (téléservice e-modification, Le Compte Asso) ou sur papier, **Cerfa 13971*03** « liste des personnes chargées de
  l'administration » (version du 26/06/2012, toujours en vigueur d'après
  [la fiche du formulaire](https://www.formulaires.service-public.gouv.fr/gf/showFormulaireSignaletiqueConsulter.do?numCerfa=13971)).
  Le titre, l'objet, le siège ou la dissolution relèvent d'un autre formulaire (13972*03).
- **Alsace-Moselle** (associations inscrites, droit local) : déclaration au greffe du tribunal judiciaire, même si les dirigeants sont reconduits,
  avec le procès-verbal de l'AG et la liste des dirigeants (« nom, prénoms, domicile, nationalité, **date et lieu de naissance** et fonction ») ;
  pas de Cerfa 13971. Amende jusqu'à 10 000 €. Sources : F34797 ci-dessus, [justice.fr](https://www.justice.fr/fiche/changements-administration-association),
  [MAIF](https://www.maif.fr/associationsetcollectivites/associations/guides-fonctionnement/alsace-moselle.html).
- **Registre spécial** : **facultatif depuis le 24 juillet 2015** (vérifié le 22/12/2026). L'ordonnance n° 2015-904 du 23 juillet 2015 a supprimé l'obligation
  du dernier alinéa de l'article 5 de la loi 1901 (consigner les changements de dirigeants et les modifications des statuts, registre présenté aux autorités sur demande) ;
  le décret n° 2017-908 du 6 mai 2017 a abrogé l'article 6 du décret du 16 août 1901 qui en réglait la tenue. Sources : [associations.gouv.fr, FAQ Statuts](https://associations.gouv.fr/faq/thematiques/droits-des-associations/statuts)
  (« jusqu'au 24 juillet 2015 […] obligation légale », « désormais facultative »), [rapport du Sénat sur la ratification de l'ordonnance](https://www.senat.fr/rap/l15-852/l15-8525.html).
  Attention : le site AIDA (ineris) affiche encore l'ancienne version de l'article 5 et de l'article 6 (modifications listées jusqu'en 2012 seulement), comme les réponses
  ministérielles de 2011 ; ne pas s'y fier. Les déclarations restent, elles, obligatoires (3 mois, récépissé).

## 2. Ce que fait 4D
- Tables : `CA` (un **mandat** : `DateDebut`, `DateFin`, `DateAG`, `Description`) et `CA_Membres` (une personne dans un mandat : `Civilite` en texte
  « Monsieur » / « Madame », `Nom`, `Prenom`, `Fonction` en texte libre, `MembreUUID`).
- Liste des mandats (« comité »), triée par début décroissant. Fiche « Edition du bureau / comité » : dates (sélecteurs limités à aujourd'hui, **fin comprise**),
  description, gestionnaires, documents à conserver (glisser-déposer, `Documents` table 21, remplacement si même nom).
- Ajout d'une personne : recherche parmi les membres **sans entreprise** ; nom, prénom et civilité **recopiés** (copie gardée à la suppression du membre, déjà décidé),
  fonction vide. Fiche de la personne : civilité, nom, prénom et fonction obligatoires ; fonction choisie parmi celles déjà utilisées (`CA_DupliquerCA` n'en propose pas d'autres).
- **Nouveau mandat** (`CA_DupliquerCA`) : copie du dernier mandat (plus grande `DateAG`), début = date d'AG du précédent, fin et AG vides, personnes recopiées.
- **Feuille d'émargement** (`CA_Emargement`, `rapports/emargement.txt`) : logo, « Réunion du : __/__/____ », chaque personne (civilité, nom, prénom, fonction) et une ligne de signature.
- **CERFA 13971** : composant `Cerfa13971v2` (base 4D binaire de 2018) qui imprime le formulaire 13971*03 ; il demande et garde dans XData, pour chaque dirigeant,
  profession, nationalité (liste), adresse détaillée (n°, type et nom de voie, immeuble…), et les coordonnées de l'association.

### Points faibles de 4D
1. Fonction en texte libre : « Président », « président », « Présidente » comptent comme trois fonctions ; pas d'ordre (le président n'est pas en tête).
2. Fin de mandat limitée à aujourd'hui : impossible de saisir une fin prévue. Fin avant début seulement contrôlée par le sélecteur.
3. Rien n'empêche deux fois la même personne dans un mandat, ni deux mandats qui se chevauchent ; « mandat en cours » non affiché.
4. « Dernier mandat » pris d'après `DateAG` : un mandat sans date d'AG est mal classé.
5. Nom recopié une fois : un changement de nom du membre ne suit pas.
6. Civilité en texte alors que `Membres.Civilite` est un booléen.
7. Profession, nationalité et adresse des dirigeants : hors des tables, dans un composant non maintenu ; pas de date de déclaration, pas de récépissé, pas de registre.
8. Pas de lien depuis la fiche membre (« a été trésorier de 2019 à 2022 »).

## 3. Proposition (étapes)
1. **Mandats** : routes `GET/POST/PUT/DELETE /bureau` (mandats) et composition ; liste (mandat en cours en tête, marqué), fiche (dates, AG, description, personnes
   triées par rang de fonction). Ajout parmi les membres personnes physiques non supprimés, une fois par mandat. **Nouveau mandat** depuis le plus récent.
2. **Feuille d'émargement** imprimée par le navigateur (`impression.ts`), date de réunion facultative.
3. **Liste des dirigeants à déclarer** : informations exigées (selon le régime, décision E), imprimée ; sert de liste consolidée à joindre ou à recopier dans le téléservice.
4. **Documents** du mandat (procès-verbal d'AG, récépissé) : comme les justificatifs de la caisse.
5. **Fiche membre** : fonctions occupées (mandat, dates, fonction), en lecture.
6. **Registre spécial** (si décision D) : changements de dirigeants d'un mandat à l'autre, date de déclaration, date du récépissé. **Facultatif depuis 2015** (voir § 1) : à redécider.
- Colonnes web probables (**à garder si le schéma est régénéré**) : rang de fonction, `Infos` (profession, nationalité, domicile, naissance : JSON), date de déclaration.
- Rubrique « Bureau » dans le menu, masquable par une option comme les dons et les devis.

## 4. Décisions (prises le 22/12/2026 : « oui pour tout », chacune selon la recommandation)
- **A. Fonctions** : liste proposée (Président, Vice-président, Secrétaire, Secrétaire adjoint, Trésorier, Trésorier adjoint, Membre du bureau, Administrateur),
  dans cet ordre, plus des fonctions libres ? (recommandé : oui ; « Présidente » écrit selon la civilité à l'impression).
- **B. Informations de déclaration** (profession, nationalité, domicile, et en Alsace-Moselle date et lieu de naissance) : gardées **dans la ligne du mandat**
  (photo de ce qui a été déclaré, effacée avec le reste à la suppression du membre) plutôt que dans la fiche membre ? (recommandé : dans le mandat ;
  domicile proposé depuis l'adresse de courrier du membre, date de naissance depuis sa fiche).
- **C. CERFA 13971*03** : dessiner le formulaire officiel en PDF (comme les reçus fiscaux), ou seulement une liste consolidée imprimée, la déclaration se faisant
  surtout en ligne ? (recommandé : liste consolidée d'abord ; le formulaire date de 2012 et le papier recule).
- **D. Registre spécial** : le tenir dans le logiciel (dates de déclaration et de récépissé, changements) ? Texte vérifié le 22/12/2026 : facultatif depuis 2015, à redécider.
- **E. Alsace-Moselle** : option « association inscrite (droit local) » qui change les informations demandées et les textes ? (même logique que les régimes de TVA).
- **F. Dates** : fin de mandat future permise, fin avant début refusée, chevauchement de deux mandats signalé sans blocage ? (recommandé : oui).
- **G. Nom des personnes** : suivre la fiche membre tant qu'elle existe (copie gardée seulement pour un membre supprimé), ou garder le nom du jour de l'ajout ?
  (recommandé : suivre la fiche ; le nom déclaré reste dans la liste imprimée et le registre).
