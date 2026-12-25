//%attributes = {}
// <summary>
// Relit un ensemble enregistré dans un XBlob (document .4st écrit par SAVE SET dans ZEnsembleStoke)
// et donne les PK_UUID de ses fiches. Les numéros d'enregistrement d'un ensemble n'ont pas de sens
// dans Simply Asso Web : seuls les identifiants sont repris.
// </summary>
// <param name="$contenu">Contenu du XBlob.</param>
// <param name="$numTable">Numéro de la table de l'ensemble (XType de la fiche).</param>
// <returns>Collection des PK_UUID ; Null si l'ensemble est illisible.</returns>
// <remarks>Change la sélection courante de la table dans le process appelant (USE SET).</remarks>

#DECLARE($contenu : Blob; $numTable : Integer)->$uuids : Collection

var $fichier : 4D.File
var $es : 4D.EntitySelection
var Export_XDataErreurNum : Integer

// Document temporaire : LOAD SET ne lit qu'un fichier
$fichier:=Folder(Temporary folder; fk platform path).file("export-xdata-"+Generate UUID+".4st")
$fichier.setContent($contenu)

Export_XDataErreurNum:=0
ON ERR CALL("Export_XDataErreur")
LOAD SET(Table($numTable)->; "ExportXData"; $fichier.platformPath)
If (Export_XDataErreurNum=0)
	USE SET("ExportXData")
End if
CLEAR SET("ExportXData")
ON ERR CALL("")

$fichier.delete()

If (Export_XDataErreurNum=0)
	$es:=Create entity selection(Table($numTable)->)
	$uuids:=$es.distinct("PK_UUID")
Else
	$uuids:=Null
End if
