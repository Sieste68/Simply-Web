# Conformité du module Caisse à l'obligation de logiciel de caisse sécurisé (27/12/2026)

Analyse faite d'après le BOFiP (BOI-TVA-DECLA-30-10-30 et modèle BOI-LETTRE-000242, versions du 25/03/2026, lus le 27/12/2026),
comparé au code du module Caisse. **Non relu par un comptable ni un juriste** (questions 16 et 15 de leurs documents). Texte de l'article 286
du CGI non relu sur Légifrance ; montant de l'amende de l'article 1770 duodecies non relu (7 500 € d'après impots.gouv.fr).

## 1. Qui est concerné

Obligation du 3° bis du I de l'article 286 du CGI : un assujetti à la TVA qui fournit des biens ou services à des **particuliers** et enregistre
leurs règlements dans un logiciel doit utiliser un logiciel qui satisfait à quatre conditions (inaltérabilité, sécurisation, conservation,
archivage), prouvées par un **certificat** (organisme accrédité) **ou** une **attestation individuelle de l'éditeur** (rétablie le 21/02/2026).

| Association utilisatrice | Concernée |
|---|---|
| Franchise en base (293 B) | Non (§ 25) |
| Uniquement des opérations exonérées (tout en 261) | Non (§ 25) |
| Clients uniquement professionnels | Non (§ 10) |
| Tous les paiements par une banque (aucune espèce) | Non, par tempérament (§ 35 et 37) |
| Soumise à la TVA ou régime mixte, membres particuliers, espèces ou autres paiements enregistrés dans le logiciel | **Oui** |

Une minorité des associations clientes est donc concernée, mais le logiciel propose les régimes « aucune » et « mixte » : il doit en tenir compte.

Ce qui fait de Simply Asso Web un logiciel de caisse au sens du § 30 et du § 40 : il « mémorise et enregistre extra-comptablement » les paiements
(règlements des factures, mouvements saisis à la main comme une buvette), et un logiciel de gestion avec une fonction de caisse est visé
« quelle que soit sa qualification ». Seule la fonction de caisse doit être sécurisée (§ 40), pas le reste du logiciel.

Remarque : le BOFiP allège deux points pour un **logiciel de facturation** (pas de numéro de caisse, § 50 ; pas de clôtures si le chiffre
d'affaires d'une période peut être fourni, § 170). Les règlements de factures pourraient en relever ; les mouvements saisis à la main
(buvette, recettes diverses) sont une vraie fonction de caisse. **À faire confirmer** ; l'analyse ci-dessous suit la règle générale.

## 2. Conditions et état du logiciel

| Exigence (BOFiP) | État actuel | Écart |
|---|---|---|
| **Données** (§ 50) : n° de justificatif, date avec heure et minute, montant TTC, détail (libellé, quantité, prix, HT, taux), mode de paiement, traces des corrections | Date sans heure (`Caisse.DateEmission`, jour seulement) ; n° de pièce facultatif ; détail présent pour les factures (lignes), absent pour un mouvement manuel (HT, TVA, TTC seulement) ; mode de paiement présent ; corrections tracées (XData « Correction caisse ») | **Heure d'enregistrement absente** ; n° de justificatif non systématique |
| **Inaltérabilité** (§ 80 à 120) : correction par opérations « plus » et « moins », donnée d'origine jamais modifiée, corrections elles-mêmes inaltérables | Avant vérification, un mouvement manuel se **modifie** ou se **retire** (motif et trace gardés) ; un règlement se corrige ou se retire de même. Après vérification : mouvement inverse seulement (conforme) | **Non conforme** avant la vérification : la donnée d'origine est modifiée |
| **Sécurisation** (§ 130, § 140) : procédé fiable (chaînage, signature) qui empêche toute modification sans trace | Sceau chaîné (`v1` SHA-256, `v2` HMAC avec la clé des sceaux) posé **à la vérification** seulement ; contrôle des sceaux ; empreinte imprimée | **Partiel** : rien n'est scellé entre la saisie et la vérification, qui peut ne jamais venir |
| **Clôtures** (§ 170) : journalière, mensuelle **et** annuelle, « cumulatives et impératives », données cumulatives inaltérables, grand total de la période, total perpétuel jamais remis à zéro | Clôture annuelle (exercice) seulement, à la main, avec dossier PDF scellé ; ni clôture journalière ni mensuelle ; aucun total perpétuel | **Non conforme** (sauf si l'allègement des logiciels de facturation s'applique) |
| **Conservation** (§ 155 à 200) : toutes les données détaillées, 6 ans, dans le logiciel ; purge seulement après archivage | Aucune purge ; tout reste dans la base | Conforme. **Point à voir** : la restauration d'une sauvegarde remplace la base, donc retire les mouvements saisis après sa date (sauvegarde de sécurité gardée, trace « Restauration » écrite) |
| **Archivage** (§ 220 à 250) : archives périodiques (au plus annuelles) figées, intégrité garantie, **format ouvert**, **notice en français**, lisibles après un changement de logiciel, traçabilité ; une sauvegarde n'est pas une archive | Sauvegardes chiffrées complètes (format propre, phrase secrète) ; dossier PDF de clôture (totaux, pas le détail) ; export CSV de la liste, non figé ni scellé | **Non conforme** : aucune fonction d'archive |
| **Mode école** (§ 150) | N'existe pas (essais sur une installation à part) | Sans objet |
| **Versions** (§ 340, § 380) : attestation par version majeure ; versions mineures couvertes si l'éditeur s'engage à n'y rien changer qui touche aux quatre conditions | Numérotation `0.x.y` ; les versions 0.9.x ont modifié la caisse | Une **règle de numérotation** est à fixer avant toute attestation |
| **Éditeur** (§ 300, § 370, § 375) : l'attestation est établie par l'éditeur (celui qui détient le code source) ; un assujetti ne peut pas **s'attester lui-même** pour son propre logiciel, sauf si son activité déclarée est l'édition de logiciels | Association QualiSoft : activité déclarée = accompagnement qualité ; logiciel développé d'abord pour elle, puis ouvert aux autres associations. Éditeur au sens du § 300 pour les associations clientes | Attestation aux associations clientes **probablement possible** ; QualiSoft ne pourrait pas s'attester pour son propre usage (si elle était concernée). **À confirmer par le juriste** |

## 3. Possibilités

**A. Rendre la caisse conforme, puis délivrer l'attestation (recommandé si des associations concernées sont visées).**
1. **Inaltérabilité dès l'enregistrement** : plus de modification ni de retrait d'un mouvement ou d'un règlement ; toute correction = mouvement
   inverse (existe déjà) puis nouveau mouvement. Chaque mouvement est **scellé à sa création** (même chaîne `v1`/`v2`). La « vérification »
   devient un simple pointage (rapprochement bancaire), hors du sceau. Touche la caisse, les règlements, les dons et les écrans de correction.
2. **Horodatage** : colonne d'heure d'enregistrement (migration ajout seul), comprise dans le sceau des nouveaux mouvements.
3. **Clôtures automatiques** journalière, mensuelle et annuelle : totaux de la période, grand total et total perpétuel, scellés. Calculées à la
   première action qui suit la fin de la période (un poste éteint la nuit n'empêche rien). La clôture d'exercice existante devient la clôture annuelle.
4. **Archive** : fichier figé par période (au plus l'exercice) en format ouvert (CSV et JSON), avec empreinte, notice en français et trace de sa
   création ; téléchargeable et rangé dans le dossier des sauvegardes. Lisible sans le logiciel.
5. **Restauration** : avertir quand la sauvegarde est antérieure à des mouvements scellés, et le noter dans la trace (le total perpétuel reprend
   alors celui de la sauvegarde).
6. **Règle des versions** : version majeure à chaque changement des quatre conditions ; attestation par version majeure, avec la mention
   facultative du § 380. Modèle d'attestation pré-rempli (volet 1) remis avec la licence ; volet 2 rempli par l'association.
7. **Mouvements de 4D repris** : vérifiés dans 4D, gardés tels quels ; non couverts par l'attestation (à dire dans le périmètre).

Ordre de grandeur : plusieurs jours de travail ; migrations « ajout seul » ; changement de comportement visible (fin de la correction libre
avant vérification), à annoncer aux utilisateurs.

**B. Exclure la caisse du périmètre.** L'attestation ne couvre pas la fonction de caisse (liste des fonctions non couvertes). Les associations
concernées ne peuvent alors pas s'appuyer sur le logiciel : elles doivent enregistrer ces encaissements autrement. Rien à développer, mais le
logiciel perd de l'intérêt pour elles.

**C. Certificat par un organisme accrédité.** Mêmes développements que A, plus un audit payant renouvelé à chaque version majeure. Utile
seulement si l'attestation de l'éditeur était de nouveau supprimée (elle l'a été entre le 16/02/2025 et le 21/02/2026).

## 4. Décisions à prendre

| | Question | Recommandation |
|---|---|---|
| 1 | Viser les associations concernées (A) ou les exclure (B) ? | A, après la réponse du comptable sur l'allègement des logiciels de facturation |
| 2 | QualiSoft peut-elle attester pour les associations clientes, son activité déclarée n'étant pas l'édition de logiciels (§ 300, § 375) ? | Probablement oui (le § 375 vise l'auto-attestation) ; à confirmer par le juriste |
| 3 | Si A : scellement à la création et fin de la correction libre | Oui, c'est le cœur de l'exigence (§ 90) |
| 4 | Si A : ordre des étapes | Inaltérabilité et horodatage, puis clôtures, puis archive, puis attestation et règle des versions |
| 5 | Délivrer une attestation avant ces développements ? | **Non** : une fausse attestation est un délit (§ 400, article 441-1 du Code pénal) |

## 5. Sources

- [BOI-TVA-DECLA-30-10-30, version du 25/03/2026](https://bofip.impots.gouv.fr/bofip/10691-PGP.html/identifiant=BOI-TVA-DECLA-30-10-30-20260325)
- [BOI-LETTRE-000242, modèle d'attestation, version du 25/03/2026](https://bofip.impots.gouv.fr/bofip/10692-PGP.html/identifiant=BOI-LETTRE-000242-20260325)
- [Actualité BOFiP : rétablissement de l'attestation (loi n° 2026-103, art. 125)](https://bofip.impots.gouv.fr/bofip/15035-PGP.html/ACTU-2026-00073)
- [impots.gouv.fr : champ d'application](https://www.impots.gouv.fr/professionnel/questions/quel-est-le-champ-dapplication-de-lobligation-de-detenir-un-logiciel-de)
