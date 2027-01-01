@echo off
rem Simply Asso Web : mise a jour en une fois, sur un PC Windows (Docker Desktop).
rem A placer dans le dossier de l'installation (a cote de compose.yaml), puis double-cliquer.
rem Telecharge la nouvelle version et recree les conteneurs avec elle. Les donnees ne sont jamais touchees :
rem rien n'est supprime. La base est mise a jour au demarrage, comme d'habitude.
rem
rem Reglages : modifiables ci-dessous, ou en parametres (ils l'emportent) :
rem   mettre-a-jour.bat [version] [projet]      exemple : mettre-a-jour.bat 0.9.19
chcp 65001 >nul
setlocal

rem ---- Reglages ------------------------------------------------------------------------------------------------
rem Version a installer : vide = celle du fichier compose (par defaut, la derniere de la serie en cours).
set "VERSION_VOULUE="
rem Nom du projet : vide = celui que Docker choisit (nom du dossier, en minuscules), comme "docker compose" seul.
set "PROJET="
rem ---------------------------------------------------------------------------------------------------------------

if not "%~1"=="" set "VERSION_VOULUE=%~1"
if not "%~2"=="" set "PROJET=%~2"

cd /d "%~dp0"
echo Simply Asso Web : mise à jour
echo   dossier : %CD%

if not exist "compose.yaml" (
  echo ARRÊT : compose.yaml est absent de ce dossier. Placez ce fichier dans le dossier de l'installation.
  goto erreur
)
for %%d in (config donnees sauvegardes) do (
  if not exist "%%d\" (
    echo ARRÊT : le dossier %%d manque dans %CD%.
    goto erreur
  )
)
if not exist "compose.override.yaml" (
  echo ATTENTION : compose.override.yaml est absent. Sous Windows, il est nécessaire, voir le guide d'installation.
)

docker compose version >nul 2>&1
if errorlevel 1 (
  echo ARRÊT : Docker est introuvable. Lancez Docker Desktop, attendez qu'il soit prêt, puis relancez ce fichier.
  goto erreur
)

set "OPTION_PROJET="
if not "%PROJET%"=="" set "OPTION_PROJET=-p %PROJET%"
if not "%VERSION_VOULUE%"=="" set "VERSION=%VERSION_VOULUE%"
if "%VERSION_VOULUE%"=="" (echo   version : celle du fichier compose) else (echo   version : %VERSION_VOULUE%)

echo 1/3 Téléchargement de la nouvelle version...
docker compose %OPTION_PROJET% pull
if errorlevel 1 (
  echo ARRÊT : le téléchargement a échoué. Connexion Internet ? Rien n'a été modifié.
  goto erreur
)

echo 2/3 Redémarrage avec la nouvelle version (les données sont gardées)...
docker compose %OPTION_PROJET% up -d
if errorlevel 1 (
  echo ARRÊT : le redémarrage a échoué. Journal :
  docker compose %OPTION_PROJET% logs --tail 30
  goto erreur
)

echo 3/3 Attente du démarrage (jusqu'à 5 minutes : la base peut être mise à jour)...
set /a essais=0
:attente
set "ETAT="
for /f "delims=" %%i in ('docker compose %OPTION_PROJET% ps -q application 2^>nul') do (
  for /f "delims=" %%e in ('docker inspect -f "{{.State.Health.Status}}" %%i 2^>nul') do set "ETAT=%%e"
)
if "%ETAT%"=="healthy" goto pret
set /a essais+=1
if %essais% GEQ 60 (
  echo ATTENTION : Simply Asso Web ne répond pas encore. Attendez quelques minutes puis ouvrez http://localhost:8080
  docker compose %OPTION_PROJET% logs --tail 30 application
  goto erreur
)
timeout /t 5 /nobreak >nul
goto attente

:pret
set "INSTALLEE="
for /f "delims=" %%v in ('docker compose %OPTION_PROJET% exec -T application printenv SIMPLYASSO_VERSION 2^>nul') do set "INSTALLEE=%%v"
echo Terminé : Simply Asso Web %INSTALLEE% fonctionne. Ouvrez http://localhost:8080
echo Si Simply Asso Web était ouvert, cliquez « Recharger » dans l'avis « Nouvelle version installée ».
echo.
pause
exit /b 0

:erreur
echo.
pause
exit /b 1
