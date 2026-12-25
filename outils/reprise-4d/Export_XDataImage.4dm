//%attributes = {}
// <summary>
// Écrit une image de fiche XData dans un fichier PNG, pour l'export XData.
// </summary>
// <param name="$image">Image du champ (XImage ou XImageSup).</param>
// <param name="$dossier">Dossier de l'export où écrire l'image (« images » pour XData, « fichiers » pour la reprise).</param>
// <param name="$nom">Nom du fichier, sans extension.</param>
// <param name="$anomalies">Collection où noter un échec d'écriture.</param>
// <returns>Chemin relatif « <dossier>/….png » ; Null si l'image est vide ou n'a pas pu être écrite.</returns>

#DECLARE($image : Picture; $dossier : 4D.Folder; $nom : Text; $anomalies : Collection)->$relatif : Variant

var $fichier : 4D.File

$relatif:=Null

If (Picture size($image)>0)
	$fichier:=$dossier.file($nom+".png")
	WRITE PICTURE FILE($fichier.platformPath; $image; ".png")
	If (OK=1)
		$relatif:=$dossier.name+"/"+$fichier.fullName
	Else
		$anomalies.push("Image "+$nom+" : écriture impossible.")
	End if
End if
