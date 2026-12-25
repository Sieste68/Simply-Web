//%attributes = {}
// <summary>
// Déchiffre le RIB d'un membre (InfoBancaire.Infos) pour la reprise dans Simply Asso Web, comme cf_InfoBancaire :
// DECRYPT BLOB avec la clé publique, puis lecture de l'objet {banque ; iban ; bic}.
// Simply Asso Web le rechiffre aussitôt avec sa propre clé ; il n'est en clair que dans le dossier d'export.
// </summary>
// <param name="$contenu">Contenu chiffré du champ Infos.</param>
// <param name="$publique">Clé publique RSA de la base (vide : RIB non exporté).</param>
// <param name="$uuid">PK_UUID de la fiche (celui du membre), pour les anomalies.</param>
// <param name="$anomalies">Collection où noter un RIB illisible.</param>
// <returns>Objet {Banque ; IBAN ; BIC} ; {Erreur} si illisible ; Null si le champ est vide.</returns>

#DECLARE($contenu : Blob; $publique : Blob; $uuid : Text; $anomalies : Collection)->$rib : Variant

var $infos : Object
var Export_XDataErreurNum : Integer

$rib:=Null

Case of
	: (BLOB size($contenu)=0)
		// Aucun RIB enregistré

	: (BLOB size($publique)=0)
		$rib:=New object("Erreur"; "clé absente")

	Else
		Export_XDataErreurNum:=0
		ON ERR CALL("Export_XDataErreur")
		DECRYPT BLOB($contenu; $publique)
		If ((OK=1) & (Export_XDataErreurNum=0))
			BLOB_VersVariable(->$contenu; ->$infos)
		End if
		ON ERR CALL("")

		If ((Export_XDataErreurNum#0) | ($infos=Null))
			$rib:=New object("Erreur"; "illisible")
			$anomalies.push("RIB "+$uuid+" : illisible.")
		Else
			$rib:=New object("Banque"; String($infos.banque); "IBAN"; String($infos.iban); "BIC"; String($infos.bic))
		End if
End case
