//%attributes = {}
// <summary>
// Exporte toute la base Simply Asso pour la reprise dans Simply Asso Web (décisions du 25/12/2026, ANALYSE_REPRISE.md).
// Écrit, dans un dossier « export-reprise » créé à l'endroit choisi :
//   - export-xdata/ : l'export de la table XData (Export_XData) ;
//   - tables/<Table>.json : une liste de fiches par table reprise ;
//   - fichiers/ : photos des membres (PNG) et documents de la table Documents ;
//   - manifeste.json : nombre de fiches par table, anomalies.
// Les RIB sont déchiffrés avec la clé RSA de la base, pour être rechiffrés par Simply Asso Web ; la clé elle-même n'est jamais exportée.
// Lecture seule : aucune fiche n'est modifiée (la clé RSA est lue, jamais créée).
// À lancer dans un nouveau process : la lecture des tables change leur sélection courante.
// </summary>
// <param name="$dossierChoisi">Dossier de destination (chemin système) ; vide : demandé à l'utilisateur.</param>
// <returns>Nombre de fiches exportées (XData comprise) ; -1 si l'export n'a pas été fait.</returns>
// <remarks>
// Le dossier produit contient, EN CLAIR, les données des membres, leurs IBAN et les mots de passe des utilisateurs :
// l'écrire sur le disque de ce poste (pas sur un partage), ne pas l'envoyer par e-mail, le supprimer une fois la reprise faite.
// </remarks>

#DECLARE($dossierChoisi : Text)->$nombre : Integer

var $chemin; $nom : Text
var $dossier; $tables; $fichiers : 4D.Folder
var $cles : 4D.Entity
var $contenu; $privee; $publique : Blob
var $manifeste; $comptes : Object
var $anomalies; $noms : Collection
var $nbXData; $nb; $nbFichiers : Integer

$nombre:=-1

// Choix du dossier de destination
$chemin:=$dossierChoisi
If ($chemin="")
	$chemin:=Select folder("Dossier où écrire l'export pour Simply Asso Web (disque de ce poste)")
	If (OK=0)
		$chemin:=""
	End if
End if

If ($chemin#"")

	$dossier:=Folder($chemin; fk platform path).folder("export-reprise")

	If ($dossier.exists)
		ALERT("Un dossier « export-reprise » existe déjà à cet endroit : choisissez un autre dossier, ou supprimez l'ancien export.")
	Else

		$dossier.create()
		$tables:=$dossier.folder("tables")
		$tables.create()
		$fichiers:=$dossier.folder("fichiers")
		$fichiers.create()

		$anomalies:=New collection
		$comptes:=New object

		// 1. Table XData (sous-dossier export-xdata)
		$nbXData:=Export_XData($dossier.platformPath; True)
		If ($nbXData<0)
			$anomalies.push("XData : export impossible.")
			$nbXData:=0
		End if

		// 2. Clé publique des RIB (fiche « mes données privées »), lue sans jamais la créer
		$cles:=ds.XData.query("XNom = :1"; "mes données privées").first()
		If ($cles#Null)
			$contenu:=$cles.XBlob
			BLOB_VersVariable(->$contenu; ->$privee; ->$publique)
			CLEAR VARIABLE($contenu)
			CLEAR VARIABLE($privee)
		End if
		If ((BLOB size($publique)=0) & (ds.InfoBancaire.all().length>0))
			$anomalies.push("Clés RSA introuvables : les RIB ne sont pas exportés.")
		End if

		// 3. Tables reprises (ordre : parents avant enfants)
		$noms:=New collection("XUtilisateurs"; "Membres"; "Adresses"; "Contacts"; "InfoBancaire"; "Interactions"; \
			"Activites"; "Participations"; "Factures"; "LignesFacture"; "Reglements"; "Devis"; "LignesDevis"; \
			"Caisse"; "Donateurs"; "CA"; "CA_Membres"; "Groupes"; "Associations"; "Messages"; "Destinataires"; "Documents")

		$nombre:=$nbXData
		For each ($nom; $noms)
			$nb:=Export_RepriseTable($nom; $dossier; $publique; $anomalies)
			$comptes[$nom]:=$nb
			$nombre:=$nombre+$nb
		End for each
		CLEAR VARIABLE($publique)

		$nbFichiers:=$fichiers.files().length

		// 4. Manifeste
		$manifeste:=New object
		$manifeste.Format:="simplyasso-reprise"
		$manifeste.Version:=1
		$manifeste.Le:=Timestamp
		$manifeste.XData:=$nbXData
		$manifeste.Tables:=$comptes
		$manifeste.Fichiers:=$nbFichiers
		$manifeste.Anomalies:=$anomalies
		$dossier.file("manifeste.json").setText(JSON Stringify($manifeste; *); "UTF-8-no-bom")

		ALERT("Export pour Simply Asso Web terminé : "+String($nombre)+" fiches, "+String($nbFichiers)+" fichiers, "+String($anomalies.length)+" anomalie(s) (voir manifeste.json)."+Char(Carriage return)+Char(Carriage return)+"ATTENTION : le dossier contient en clair les données des membres, leurs IBAN et les mots de passe des utilisateurs. Gardez-le sur ce poste et supprimez-le une fois la reprise faite.")

	End if

End if
