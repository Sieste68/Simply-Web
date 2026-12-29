# Devis

La rubrique **Devis** apparaît si le module est activé dans **Paramètres, Options**. Un devis se saisit comme une facture
(voir [Factures](factures.md#saisir-une-facture)) ; une fois accepté par le client, il devient une facture en un clic.

## La vie d'un devis

| État | Signification |
|---|---|
| **Brouillon** | En préparation : tout reste modifiable, il n'a pas encore de numéro. |
| **En attente** | Émis et envoyé au client : il n'est plus modifiable. |
| **Expiré** | En attente, mais la date de validité est passée. Il peut encore être accepté. |
| **Accepté** | Le client a donné son accord : une facture a été préparée. |
| **Refusé** | Le client a refusé (sans retour possible). |

La liste se filtre par état (**Tous**, **Brouillons**, **En attente**, **Acceptés**, **Refusés**) et se cherche
par **client ou numéro**. **Exporter la liste** crée un fichier CSV.

![Liste des devis](images/devis-liste.png)

## Saisir et émettre un devis

1. **Nouveau devis**, puis choisissez le **Client** (nom, prénom ou entreprise). Le devis est établi à la personne
   de **Facturation à** de la fiche choisie.
2. Ajoutez les lignes : une activité ou prestation, ou une **Ligne libre**. Les totaux se calculent en direct.
3. **Valable jusqu'au** : 3 mois par défaut (réglable dans **Paramètres, Options**).
4. **Enregistrer le brouillon** ; **Aperçu PDF** pour le relire.
5. **Émettre le devis** : il reçoit son numéro (`D2026-00001`), est daté du jour et son PDF est créé.
   Il ne pourra plus être modifié.

Le PDF porte les **conditions particulières** (réglées dans **Paramètres, Lettres types**) et un cadre
« Bon pour accord » à signer par le client.

Pour un organisme public, la section **Organisme public (Chorus Pro)** reçoit le code service et le numéro d'engagement :
ils seront repris par la facture (voir [Factures](factures.md#facturer-un-organisme-public-chorus-pro)).

## Envoyer, accepter, refuser

- **Envoyer** : le PDF part par e-mail au client (messagerie de l'association réglée dans **Paramètres, Messagerie** ;
  texte proposé d'après **Paramètres, Lettres types** ; case **Copie cachée à l'association**, comme pour une facture).
- **Accepté** : un **brouillon de facture** de même contenu est créé, avec la remarque « Conforme au devis … ».
  **Voir la facture** l'ouvre ; il reste modifiable avant d'être émis.
- **Refusé** : le devis est classé refusé, sans retour possible.
- **Dupliquer** : crée un nouveau brouillon de même contenu, par exemple pour une nouvelle proposition.

Un devis ne donne qu'une facture. Si le brouillon de facture a été supprimé, l'acceptation en recrée un.
