# Reprise des données de 4D — analyse (25/12/2026)

Reprendre dans Simply Asso Web **toutes** les données d'une base Simply Asso 4D (membres, activités, factures, devis, caisse, dons, bureau, documents…),
en plus des fiches XData déjà reprises (voir PASSATION, « Reprise des fiches XData de 4D »). Lu : `catalog.4DCatalog` et méthodes 4D (lecture seule),
analyses `ANALYSE_*`, schéma Prisma et code web.

**Décisions prises le 25/12/2026 : A1, B1, C1, D1, E1, F1, G1 (groupes repris ; boîte mail, journal et notes non repris), H1 — toutes selon la recommandation.**

## 1. Principe proposé
- **Côté 4D** : une méthode d'export complète (`Export_Reprise`, dans `outils/reprise-4d`, mêmes règles que `Export_XData*`) écrit un dossier :
  `xdata.json` (déjà fait), `tables/<Table>.json` (une liste de fiches par table, champs aux noms 4D, dates `AAAA-MM-JJ` ou null, heures en secondes,
  réels tels quels), `fichiers/` (photos des membres en PNG, documents de la table `Documents` avec leur extension), `manifeste.json` (nombre de fiches par table, anomalies).
- **Côté web** : la reprise actuelle (Paramètres, Reprise 4D) est étendue : aperçu (comptes, anomalies, refus), puis **une seule opération** dans une base neuve,
  en arrière-plan avec avancement (comme la restauration), tout ou rien. Trace XData « Reprise 4D ».
- Conversion pure et testée (`conversion-*.ts`, sans base), comme pour XData.

## 2. Table par table

| 4D (n°) | Web | Reprise |
|---|---|---|
| Membres (12) | Membres | Tous les champs. `Photo` → fichier `photos/…`. Colonnes web : `SIREN` null, `DateSuppression` null. Regroupement/Famille vides ou absents → le membre lui-même. |
| Adresses (11) | Adresses | Telles quelles ; première adresse de chaque groupe → `DefautCourrier` et `DefautFacturation`. |
| Contacts (25) | Contacts | Téléphones remis en forme si possible, sinon gardés tels quels et signalés ; plusieurs principaux d'un type → le premier reste principal. E-mails invalides : gardés, signalés. |
| InfoBancaire (13) | InfoBancaire | `PK_UUID` = membre. Déchiffré dans 4D (clé RSA « mes données privées », comme `cf_InfoBancaire`), rechiffré à l'import (`{Banque, IBAN, BIC}`, `CLE_CHIFFREMENT`). Voir décision C. |
| Interactions (37) | Interactions | Telles quelles. |
| Documents (24) | Documents + fichiers | `Doc` → fichier ; `RefTable` gardé (16 factures, 17 reçus, 21 bureau, 30 devis, 37 interactions…). Nom sur disque généré. |
| Activites (15) | Activites | Telles quelles ; `MotifTVA` : taux 0 → `293B` ou `261-7` selon le régime repris. |
| Participations (14) | Participations | Telles quelles ; doublons (même membre, même activité datée) signalés, gardés. |
| Factures (16), LignesFacture (18) | idem | Numéros `AAAA-NNNNN` : même forme que le web, la suite continue. Statut, sceau 4D (`Checksum`), reçu (`QuittanceNumero`), réouverture gardés. Lignes : `Ordre` = ordre des fiches dans 4D ; `MotifTVA` comme les activités. Colonnes web vides (`FactureOrigineUUID`, `DevisUUID`, `DeduiteDansUUID`). Voir décision D. |
| Reglements (17) | Reglements | Tels quels. |
| Caisse (19) | Caisse | Tels quels ; `RangVerification` null (le contrôle des sceaux compte déjà les mouvements 4D à part). Voir décision E. |
| Devis (30), LignesDevis (31) | idem | Numéros 4D `AAAAMM-xxx` gardés (la suite web `DAAAA-NNNNN` les ignore déjà). `Ordre` comme les factures. |
| Donateurs (20) | Donateurs | `cerfaDon` 4D (`Adresse`, `CP`, `Commune`, `Espece`/`Cheque`/`Virement`, `natureNumeraire`/`natureTitre`/`natureAutres`, `donManuel`/`Authentique`/`Seing`/`donAutres`) → format web (nature, forme, paiement). `Entreprise`, `MembreUUID` : retrouvés si possible (nom + code postal), sinon vides. Voir décision F. |
| CA (21), CA_Membres (22) | idem | **Date d'AG décalée d'un mandat** (décidé le 24/12/2026 : dans 4D, l'AG qui termine). `Infos`, `DateDeclaration`, `DateRecepisse` vides. |
| Messages (29), Destinataires (26) | idem | Historique des envois gardé (`RefUUID`, `Adresse` vides). |
| Groupes (27), Associations (28) | idem | Tels quels (voir décision G). |
| XUtilisateurs (2) | XUtilisateurs | Voir décision B. |
| XHistoriques, XLocalisations, XMails, XTachesDeFond, Documentation, XDroits, XProfils, XAttributions, XFonctions | — | **Non repris** (journal, adresses des utilisateurs, boîte mail de 4D, tâches, droits abandonnés). Voir décision G. |

Contrôles à l'aperçu, sans bloquer (sauf mention) : fiches orphelines (ligne sans facture, participation d'un membre disparu, document sans fiche…), numéros
de facture en double (**bloquant** : la suite web exige l'unicité), numéros de don en double (4D compte les fiches), dates impossibles, montants incohérents
(totaux de facture ≠ somme des lignes : gardés tels quels, ils sont scellés par 4D).

## 3. Données sensibles
- **Mots de passe des utilisateurs : en clair dans 4D** (`ZLoginControleMdP` compare le texte saisi au champ `Passoire`).
- **RIB** : chiffrés dans 4D, mais l'export doit les déchiffrer pour que le web les rechiffre avec sa propre clé.
- Le dossier d'export contient donc des données personnelles, des IBAN et peut-être des mots de passe, **en clair**. Voir décision C.

## 4. Décisions à prendre

**A. Une ou deux reprises**
- A1 (recommandé) : **une seule reprise**, un seul dossier exporté (XData + tables + fichiers), une seule opération. La reprise XData déjà écrite en devient une partie.
- A2 : deux reprises séparées (XData d'abord, puis les tables), avec la règle « base neuve » assouplie pour la seconde.

**B. Utilisateurs**
- B1 (recommandé) : repris ; mot de passe 4D **haché (argon2) à l'import**, jamais gardé en clair ; chacun garde son mot de passe (la règle de robustesse ne
  s'applique qu'aux nouveaux mots de passe, comme aujourd'hui). `Administrateur` = `AccesStructure` de 4D. Le compte web qui lance la reprise est gardé ;
  un utilisateur 4D aux mêmes initiales n'est pas repris (signalé). Mot de passe 4D vide : compte repris **sans** mot de passe utilisable (« mot de passe oublié » ou administrateur).
- B2 : repris sans mot de passe ; chacun passe par « mot de passe oublié » (e-mail obligatoire) ou un administrateur le fixe.
- B3 : non repris ; les comptes sont recréés à la main.

**C. Protection du dossier d'export**
- C1 (recommandé) : dossier en clair, comme pour XData, avec un avertissement dans la méthode 4D et l'écran : l'écrire sur le disque du poste 4D (pas sur un
  partage), le **supprimer après la reprise**. Pas de nouvelle dépendance.
- C2 : archive ZIP chiffrée par 4D (AES-256, phrase saisie dans 4D puis à l'import). Plus sûr, mais une bibliothèque de lecture ZIP AES est à ajouter au serveur.

**D. Factures de 4D**
- D1 (recommandé) : reprises telles quelles, **non modifiables** dès le statut 2, sceau 4D gardé (contrôlable seulement dans 4D, compté à part, déjà prévu).
  Brouillons (statut 0 et 1) repris en brouillons : ils seront contrôlés et scellés par le web à leur émission. PDF des factures émises : ceux de la table
  `Documents` (sans eux, le membre ne pourra jamais être supprimé : signalé).
- D2 : seulement les factures émises (brouillons abandonnés).

**E. Caisse**
- Dans 4D, l'imputation d'un règlement et celle de son mouvement de caisse peuvent différer. E1 (recommandé) : garder **celle de la caisse** pour les deux
  (le web les tient égales) et signaler les écarts. E2 : garder chacune telle quelle.
- Mouvements vérifiés dans 4D (`Verifie`, `DateCloture`, `Checksum`) : figés, comme les mouvements vérifiés du web.

**F. Reçus fiscaux délivrés par 4D**
- 4D n'enregistre qu'une date d'impression du CERFA (`ImpressionCERFA`), sans PDF ni numéro de reçu.
  F1 (recommandé) : marquer ces dons « reçu délivré par 4D le … » (dans `cerfaDon`, sans migration) : le web ne propose pas d'en délivrer un second,
  les compte comme couverts dans le récapitulatif et le registre (mention « 4D »), et ne les rend pas modifiables.
  F2 : aucune marque ; le web les voit « sans reçu » (risque de double reçu).
- Mouvement de caisse d'un don : 4D le crée à l'impression du CERFA ; à relier au don à l'import (à vérifier dans les données réelles).

**G. Tables secondaires**
- Groupes et Associations (groupes de membres) : G1 repris (aucun écran web ne les montre encore), G2 non repris.
- Boîte mail de 4D (`XMails`), adresses des utilisateurs (`XLocalisations`), journal (`XHistoriques`), notes (`Documentation`) : non repris (recommandé), ou repris dans une archive XData.

**H. Transport des fichiers**
- H1 (recommandé) : comme aujourd'hui, choix du dossier dans le navigateur ; envoi par paquets (limite actuelle : 200 fichiers de 50 Mo), puis traitement en
  arrière-plan. Pas de nouvelle dépendance.
- H2 : un seul fichier ZIP fait par 4D (lié à C2).

## 5. Étapes proposées
1. ~~Décisions A à H~~ (prises le 25/12/2026).
2. Méthodes 4D d'export (`outils/reprise-4d`), essayées par l'utilisateur sur sa base ; contrôle du dossier produit (comptes, champs, anomalies, sans afficher les données).
3. Conversion web pure, table par table, avec tests (membres et rattachements, factures et lignes, caisse, dons, bureau).
4. Import (aperçu, opération en arrière-plan, avancement, trace), écran, tests e2e, parcours navigateur.
5. Essai complet sur une installation neuve avec l'export réel : contrôle des sceaux, totaux de caisse et de factures comparés à ceux de 4D.

## 6. Points à vérifier dans les données réelles (étape 2)
- Ordre des lignes de facture et de devis (pas de champ d'ordre dans 4D : ordre des fiches).
- Rattachement des mouvements de caisse aux dons et aux acomptes (`ReglementUUID`).
- Numéros de facture et de don en double, factures émises sans PDF.
- Membres supprimés physiquement par 4D (`Membre_supprimer`) : fiches orphelines restantes.
