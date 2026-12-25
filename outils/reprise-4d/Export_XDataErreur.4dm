//%attributes = {}
// <summary>
// Méthode d'erreur (ON ERR CALL) de l'export XData : note le numéro de l'erreur sans l'afficher,
// pour qu'un ensemble illisible soit signalé dans l'export au lieu d'arrêter tout le traitement.
// </summary>

var Export_XDataErreurNum : Integer

Export_XDataErreurNum:=Error
