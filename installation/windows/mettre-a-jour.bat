@echo off
rem Simply Asso Web : mise a jour en une fois, sur un PC Windows (Docker Desktop).
rem A placer dans le dossier de l'installation (a cote de compose.yaml), puis double-cliquer.
rem Telecharge la nouvelle version et recree les conteneurs avec elle. Les donnees ne sont jamais touchees :
rem rien n'est supprime. La base est mise a jour au demarrage, comme d'habitude.
rem
rem Reglages : modifiables ci-dessous, ou en parametres (ils l'emportent) :
rem   mettre-a-jour.bat [version] [projet]      exemple : mettre-a-jour.bat 0.9.19
rem Sans version demandee : la derniere version publiee de la serie en cours (par exemple 0.x). Si une nouvelle
rem serie est publiee (par exemple 1.0.0), le script demande d'abord la confirmation.
chcp 65001 >nul
setlocal

rem ---- Reglages ------------------------------------------------------------------------------------------------
rem Version a installer : vide = la derniere de la serie en cours (nouvelle serie : voir MAJEURE).
set "VERSION_VOULUE="
rem Passer a une nouvelle serie (par exemple de 0.x a 1.x) sans rien demander : oui ou non.
set "MAJEURE=non"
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
set "SERIE_NOUVELLE="
set "CHOIX=celle du fichier compose"
if not "%VERSION_VOULUE%"=="" (
  set "CHOIX=%VERSION_VOULUE%"
  goto choisie
)

rem Version precise fixee dans .env : respectee
set "VERSION_ENV="
if exist ".env" for /f "tokens=1,* delims==" %%a in ('findstr /b "VERSION=" ".env"') do set "VERSION_ENV=%%b"
if "%VERSION_ENV%"=="" goto installee
echo %VERSION_ENV%| findstr /r "^[0-9][0-9]*$" >nul
if not errorlevel 1 goto installee
set "VERSION_VOULUE=%VERSION_ENV%"
set "CHOIX=%VERSION_ENV% (fixée dans .env)"
goto choisie

:installee
rem Version installee, lue dans le conteneur (meme arrete)
set "AVANT="
for /f "delims=" %%i in ('docker compose %OPTION_PROJET% ps -a -q application 2^>nul') do (
  for /f "tokens=1,* delims==" %%e in ('docker inspect -f "{{range .Config.Env}}{{println .}}{{end}}" %%i 2^>nul ^| findstr /b "SIMPLYASSO_VERSION="') do set "AVANT=%%f"
)
if "%AVANT%"=="" goto choisie
set "SERIE="
for /f "tokens=1 delims=." %%s in ("%AVANT%") do set "SERIE=%%s"
set "VERSION_VOULUE=%SERIE%"
set "CHOIX=dernière de la série %SERIE% (installée : %AVANT%)"

rem Derniere version publiee, d'apres le registre public
set "DERNIERE="
powershell -NoProfile -Command "try { [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; $t=(Invoke-RestMethod 'https://ghcr.io/token?scope=repository:sieste68/simply-asso-web:pull').token; (Invoke-RestMethod -Headers @{Authorization=('Bearer '+$t)} 'https://ghcr.io/v2/sieste68/simply-asso-web/tags/list?n=1000').tags | Where-Object { $_ -match '^\d+\.\d+\.\d+$' } | Sort-Object { [version]$_ } | Select-Object -Last 1 } catch {}" > "%TEMP%\simplyasso-derniere.txt" 2>nul
set /p DERNIERE=<"%TEMP%\simplyasso-derniere.txt"
del "%TEMP%\simplyasso-derniere.txt" >nul 2>&1
if "%DERNIERE%"=="" (
  echo Registre des versions injoignable : mise à jour dans la série %SERIE%.
  goto choisie
)
set "NOUVELLE="
for /f "tokens=1 delims=." %%s in ("%DERNIERE%") do set "NOUVELLE=%%s"
if %NOUVELLE% LEQ %SERIE% goto choisie

echo Nouvelle série publiée : %DERNIERE% (installée : %AVANT%).
echo Un changement de série peut modifier le fonctionnement : faites d'abord une sauvegarde (Paramètres, Sauvegardes).
set "REPONSE=%MAJEURE%"
if /i not "%MAJEURE%"=="oui" set /p "REPONSE=Passer à la version %DERNIERE% ? (oui/non) "
if /i "%REPONSE%"=="oui" goto nouvelle
if /i "%REPONSE%"=="o" goto nouvelle
echo Série %SERIE% gardée.
goto choisie
:nouvelle
set "VERSION_VOULUE=%NOUVELLE%"
set "SERIE_NOUVELLE=%NOUVELLE%"
set "CHOIX=dernière de la série %NOUVELLE% (%DERNIERE%, installée : %AVANT%)"

:choisie
if not "%VERSION_VOULUE%"=="" set "VERSION=%VERSION_VOULUE%"
echo   version : %CHOIX%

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
if "%SERIE_NOUVELLE%"=="" goto attendre
rem Garde la serie choisie dans .env : Docker Desktop la relit s'il relance le projet
powershell -NoProfile -Command "$f=Join-Path (Get-Location) '.env'; $l=@(); if (Test-Path $f) { $l=@(Get-Content -Encoding UTF8 $f | Where-Object { $_ -notmatch '^VERSION=' }) }; $l+='VERSION=%SERIE_NOUVELLE%'; [IO.File]::WriteAllLines($f, [string[]]$l)"
echo Série %SERIE_NOUVELLE% notée dans .env (VERSION=%SERIE_NOUVELLE%).

:attendre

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
