//%attributes = {}
// <summary>
// Date 4D au format AAAA-MM-JJ, indépendant des réglages régionaux, pour l'export XData.
// </summary>
// <param name="$date">Date à convertir.</param>
// <returns>Texte AAAA-MM-JJ ; Null pour une date nulle (!00-00-00!).</returns>

#DECLARE($date : Date)->$texte : Variant

If ($date=!00-00-00!)
	$texte:=Null
Else
	$texte:=String(Year of($date); "0000")+"-"+String(Month of($date); "00")+"-"+String(Day of($date); "00")
End if
