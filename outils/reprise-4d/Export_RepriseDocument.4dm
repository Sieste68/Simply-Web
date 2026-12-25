//%attributes = {}
// <summary>
// Écrit un document de la table Documents (champ Doc) dans le dossier fichiers/ de l'export, pour la reprise dans Simply Asso Web.
// Nom du fichier : PK_UUID du document, suivi de son extension si elle est sûre (lettres et chiffres seulement).
// </summary>
// <param name="$contenu">Contenu du champ Doc.</param>
// <param name="$extension">Extension enregistrée dans 4D (avec ou sans point).</param>
// <param name="$dossier">Dossier « fichiers » de l'export.</param>
// <param name="$uuid">PK_UUID du document.</param>
// <param name="$anomalies">Collection où noter un document vide.</param>
// <returns>Chemin relatif « fichiers/<PK_UUID>.<ext> » ; Null si le document est vide.</returns>

#DECLARE($contenu : Blob; $extension : Text; $dossier : 4D.Folder; $uuid : Text; $anomalies : Collection)->$relatif : Variant

var $ext : Text
var $fichier : 4D.File

$relatif:=Null

If (BLOB size($contenu)=0)
	$anomalies.push("Document "+$uuid+" : vide.")
Else
	// Extension sûre seulement (ni chemin ni caractère spécial)
	$ext:=$extension
	If (Position("."; $ext)=1)
		$ext:=Substring($ext; 2)
	End if
	If (Match regex("^[A-Za-z0-9]{1,10}$"; $ext; 1))
		$ext:="."+Lowercase($ext)
	Else
		$ext:=""
	End if

	$fichier:=$dossier.file($uuid+$ext)
	$fichier.setContent($contenu)
	$relatif:=$dossier.name+"/"+$fichier.fullName
End if
