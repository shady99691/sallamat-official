@echo off
rem Create campaign endpoint (drafts only, nothing is sent).  Usage: campaign.bat [users 1-10] [loops 1-20] [rampup-seconds]     default: 3 5 5
setlocal
set "USERS=%~1"
set "LOOPS=%~2"
set "RAMP=%~3"
if "%USERS%"=="" set "USERS=3"
if "%LOOPS%"=="" set "LOOPS=5"
if "%RAMP%"=="" set "RAMP=5"
rem This test writes data on the server, so the size is capped on purpose
if %USERS% GTR 10 (echo Max 10 users for the write test & exit /b 1)
if %LOOPS% GTR 20 (echo Max 20 loops for the write test & exit /b 1)
node "%~dp0build-load-test.js" campaign || exit /b 1
call "%~dp0jmeter-run.bat" sallamat-campaign.jmx campaign-u%USERS% "users=%USERS%" "loops=%LOOPS%" "rampup=%RAMP%"
