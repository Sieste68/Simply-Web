//%attributes = {}
// <summary>
// Exporte une table pour la reprise dans Simply Asso Web : écrit tables/<Table>.json.
// Fiches dans l'ordre des enregistrements (ordre de création : sert d'ordre aux lignes de facture et de devis), numérotées par « Rang4D ».
// Champs : tous les champs stockés, sous leur nom 4D ; dates en AAAA-MM-JJ ou null ; heures en secondes ; objets tels quels.
// Images : fichier PNG dans fichiers/ (chemin relatif). BLOB : RIB déchiffré (InfoBancaire), document écrit dans fichiers/ (Documents), sinon null.
// </summary>
// <param name="$nom">Nom de la table (classe de données).</param>
// <param name="$dossier">Dossier « export-reprise ».</param>
// <param name="$publique">Clé publique RSA de la base (vide : RIB non exportés).</param>
// <param name="$anomalies">Collection où noter les problèmes rencontrés.</param>
// <returns>Nombre de fiches exportées.</returns>
// <remarks>Change la sélection courante de la table dans le process appelant (ALL RECORDS).</remarks>

#DECLARE($nom : Text; $dossier : 4D.Folder; $publique : Blob; $anomalies : Collection)->$nombre : Integer

var $classe : 4D.DataClass
var $es : 4D.EntitySelection
var $e : 4D.Entity
var $fichiers : 4D.Folder
var $ligne; $attribut; $resultat : Object
var $attributs; $fiches : Collection
var $nomAttribut : Text
var $numTable; $rang : Integer
var $valeur : Variant

$classe:=ds[$nom]
$fichiers:=$dossier.folder("fichiers")

If ($classe=Null)
	$anomalies.push("Table « "+$nom+" » : absente de cette base.")
Else

	// Champs stockés (les attributs calculés et les relations ne sont pas exportés)
	$attributs:=New collection
	For each ($nomAttribut; $classe)
		If ($classe[$nomAttribut].kind="storage")
			$attributs.push($classe[$nomAttribut])
		End if
	End for each

	// Ordre des enregistrements
	$numTable:=$classe.getInfo().tableNumber
	ALL RECORDS(Table($numTable)->)
	$es:=Create entity selection(Table($numTable)->)

	$fiches:=New collection
	$rang:=0

	For each ($e; $es)
		$rang:=$rang+1
		$ligne:=New object("Rang4D"; $rang)

		For each ($attribut; $attributs)
			$valeur:=$e[$attribut.name]
			Case of
				: ($attribut.type="date")
					$ligne[$attribut.name]:=Export_XDataDate($valeur)

				: ($attribut.type="image")
					$ligne[$attribut.name]:=Export_XDataImage($valeur; $fichiers; $nom+"-"+$e.PK_UUID+"-"+$attribut.name; $anomalies)

				: ($attribut.type="blob")
					Case of
						: ($nom="InfoBancaire")
							$ligne[$attribut.name]:=Export_RepriseRIB($valeur; $publique; $e.PK_UUID; $anomalies)
						: ($nom="Documents")
							$ligne[$attribut.name]:=Export_RepriseDocument($valeur; String($e.Extension); $fichiers; $e.PK_UUID; $anomalies)
						Else
							$ligne[$attribut.name]:=Null
					End case

				Else
					// Texte, nombre, booléen, heure (secondes), objet
					$ligne[$attribut.name]:=$valeur
			End case
		End for each

		$fiches.push($ligne)
	End for each

	$resultat:=New object
	$resultat.Table:=$nom
	$resultat.Nombre:=$fiches.length
	$resultat.Fiches:=$fiches
	$dossier.folder("tables").file($nom+".json").setText(JSON Stringify($resultat); "UTF-8-no-bom")

	$nombre:=$fiches.length

End if
