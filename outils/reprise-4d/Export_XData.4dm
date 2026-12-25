//%attributes = {}
// <summary>
// Exporte la table [XData] pour la reprise dans Simply Asso Web.
// Écrit, dans un dossier « export-xdata » créé à l'endroit choisi :
//   - xdata.json : une entrée par fiche, tous les champs sauf les images et le BLOB ;
//   - images/ : XImage et XImageSup de chaque fiche, en PNG (logo, RIB, signature…) ;
//   - blobs/ : le contenu brut des XBlob qui ne sont ni un ensemble ni la clé privée.
// Les ensembles enregistrés (ZEnsembleStoke) sont relus et remplacés par la liste des PK_UUID de leurs fiches.
// La fiche « mes données privées » (clés RSA) n'est jamais exportée : son XBlob est marqué « exclu ».
// Lecture seule : aucune fiche n'est modifiée. À lancer dans un nouveau process (USE SET change la sélection courante).
// </summary>
// <param name="$dossierChoisi">Dossier de destination (chemin système) ; vide : demandé à l'utilisateur.</param>
// <param name="$silencieux">Vrai : aucun message (appel par Export_Reprise, qui fait le sien).</param>
// <returns>Nombre de fiches exportées ; -1 si l'export n'a pas été fait.</returns>
// <remarks>
// Le dossier produit contient des données sensibles (réglages, mot de passe de messagerie de la fiche Configuration) :
// le garder sur ce poste et l'effacer une fois la reprise faite.
// </remarks>

#DECLARE($dossierChoisi : Text; $silencieux : Boolean)->$nombre : Integer

var $chemin : Text
var $dossier; $images; $blobs : 4D.Folder
var $fichier : 4D.File
var $e; $ligne; $resultat : Object
var $fiches; $anomalies; $uuids : Collection
var $blob : Blob
var $numTable; $nbImages; $nbEnsembles; $nbBlobs : Integer
var $image : Variant

$nombre:=-1

// Choix du dossier de destination
$chemin:=$dossierChoisi
If ($chemin="")
	$chemin:=Select folder("Dossier où écrire l'export XData pour Simply Asso Web")
	If (OK=0)
		$chemin:=""
	End if
End if

If ($chemin#"")

	$dossier:=Folder($chemin; fk platform path).folder("export-xdata")

	If ($dossier.exists)
		If (Not($silencieux))
			ALERT("Un dossier « export-xdata » existe déjà à cet endroit : choisissez un autre dossier, ou déplacez l'ancien export.")
		End if
	Else

		$dossier.create()
		$images:=$dossier.folder("images")
		$images.create()
		$blobs:=$dossier.folder("blobs")
		$blobs.create()

		$fiches:=New collection
		$anomalies:=New collection

		For each ($e; ds.XData.all().orderBy("PK_UUID asc"))

			// Champs simples (dates en AAAA-MM-JJ ou null, heure en secondes)
			$ligne:=New object
			$ligne.PK_UUID:=$e.PK_UUID
			$ligne.XNom:=$e.XNom
			$ligne.XType:=$e.XType
			$ligne.XDate:=Export_XDataDate($e.XDate)
			$ligne.XHeure:=$e.XHeure
			$ligne.XEntier:=$e.XEntier
			$ligne.XValeur:=$e.XValeur
			$ligne.XAlpha:=$e.XAlpha
			$ligne.XTexte:=$e.XTexte
			$ligne.XTexteSup:=$e.XTexteSup
			$ligne.XBool:=$e.XBool
			$ligne.XBoolSup:=$e.XBoolSup
			$ligne.XDateSup:=Export_XDataDate($e.XDateSup)
			$ligne.TailleBlob:=$e.TailleBlob
			$ligne.XObjet:=$e.XObjet

			// Images : un fichier PNG par image présente
			$image:=Export_XDataImage($e.XImage; $images; $e.PK_UUID+"-XImage"; $anomalies)
			$ligne.XImage:=$image
			If ($image#Null)
				$nbImages:=$nbImages+1
			End if
			$image:=Export_XDataImage($e.XImageSup; $images; $e.PK_UUID+"-XImageSup"; $anomalies)
			$ligne.XImageSup:=$image
			If ($image#Null)
				$nbImages:=$nbImages+1
			End if

			// BLOB : ensemble, clé privée exclue, ou contenu brut
			$blob:=$e.XBlob
			$numTable:=Num($e.XType)

			Case of
				: (BLOB size($blob)=0)
					$ligne.XBlob:=Null

				: ($e.XNom="mes données privées")
					// Clés RSA de 4D : jamais exportées (décision de la migration)
					$ligne.XBlob:=New object("Nature"; "exclu")

				: (($e.XType=String($numTable)) & (Is table number valid($numTable)))
					// Ensemble enregistré par ZEnsembleStoke : XType = numéro de table, XValeur = nombre de fiches
					$uuids:=Export_XDataEnsemble($blob; $numTable)
					If ($uuids=Null)
						$ligne.XBlob:=New object("Nature"; "ensemble"; "Table"; Table name($numTable); "Erreur"; "ensemble illisible")
						$anomalies.push("Ensemble « "+$e.XNom+" » ("+$e.PK_UUID+") : illisible.")
					Else
						$ligne.XBlob:=New object("Nature"; "ensemble"; "Table"; Table name($numTable); "UUID"; $uuids)
						$nbEnsembles:=$nbEnsembles+1
						If ($uuids.length#$e.XValeur)
							$anomalies.push("Ensemble « "+$e.XNom+" » ("+$e.PK_UUID+") : "+String($e.XValeur)+" fiches à l'enregistrement, "+String($uuids.length)+" retrouvées (fiches supprimées depuis).")
						End if
					End if

				Else
					// Contenu inconnu (préférence de type image, BLOB ou tableau de textes) : gardé tel quel
					$fichier:=$blobs.file($e.PK_UUID+".bin")
					$fichier.setContent($blob)
					$ligne.XBlob:=New object("Nature"; "binaire"; "Fichier"; "blobs/"+$fichier.fullName; "Taille"; BLOB size($blob))
					$nbBlobs:=$nbBlobs+1
			End case

			$fiches.push($ligne)

		End for each

		// Fichier principal
		$resultat:=New object
		$resultat.Format:="simplyasso-xdata"
		$resultat.Version:=1
		$resultat.Le:=Timestamp
		$resultat.Nombre:=$fiches.length
		$resultat.Anomalies:=$anomalies
		$resultat.Fiches:=$fiches
		$dossier.file("xdata.json").setText(JSON Stringify($resultat; *); "UTF-8-no-bom")

		$nombre:=$fiches.length

		If (Not($silencieux))
			ALERT("Export XData terminé : "+String($nombre)+" fiches, "+String($nbImages)+" images, "+String($nbEnsembles)+" ensembles, "+String($nbBlobs)+" BLOB bruts, "+String($anomalies.length)+" anomalie(s) (voir xdata.json)."+Char(Carriage return)+Char(Carriage return)+"Le dossier contient des données sensibles : effacez-le une fois la reprise faite.")
		End if

	End if

End if
