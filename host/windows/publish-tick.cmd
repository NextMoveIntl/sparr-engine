@echo off
rem Starts one engine workflow on GitHub: publish.yml by default, or the one named as the first
rem argument (produce.yml). The workflow itself decides whether there is anything to do
rem (engine/queue.mjs due / next), so starting it with nothing to do is harmless and takes seconds.
rem Run by the Windows tasks SparrPublishTick (:56 every hour, 11:56 to 22:56 Amman) and
rem SparrProduceTick (04:30 and 13:30), because GitHub's own schedule for this repo fires hours
rem late or not at all.
setlocal
set "WF=%~1"
if "%WF%"=="" set "WF=publish.yml"
set "ROOT=%~dp0..\.."
set "LOG=%ROOT%\work\publish-tick.log"
set "ERR=%TEMP%\sparr-tick-%WF%.err"
set "GH=C:\Program Files\GitHub CLI\gh.exe"
if not exist "%ROOT%\work" mkdir "%ROOT%\work"
set N=0
:try
"%GH%" workflow run %WF% -R NextMoveIntl/sparr-engine >nul 2>"%ERR%"
if %errorlevel%==0 (
  echo %date% %time% started %WF%>>"%LOG%"
  exit /b 0
)
set /a N+=1
if %N% lss 5 (
  ping -n 31 127.0.0.1 >nul
  goto try
)
echo %date% %time% FAILED %WF% after %N% tries:>>"%LOG%"
type "%ERR%">>"%LOG%"
exit /b 1
