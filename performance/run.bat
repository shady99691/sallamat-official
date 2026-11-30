@echo off
rem Usage: run.bat [users] [loops] [rampup-seconds]     default: 1 3 1
setlocal
set "USERS=%~1"
set "LOOPS=%~2"
set "RAMP=%~3"
if "%USERS%"=="" set "USERS=1"
if "%LOOPS%"=="" set "LOOPS=3"
if "%RAMP%"=="" set "RAMP=1"
if not defined JMETER set "JMETER=%USERPROFILE%\Downloads\apache-jmeter-5.6.3\apache-jmeter-5.6.3\bin\jmeter.bat"
if not exist "%JMETER%" (echo JMeter not found: %JMETER% & exit /b 1)
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "STAMP=%%i"
set "OUT=%~dp0results\%STAMP%-u%USERS%"
mkdir "%OUT%"
call "%JMETER%" -n -t "%~dp0sallamat-smoke.jmx" -Jusers=%USERS% -Jloops=%LOOPS% -Jrampup=%RAMP% %JMETER_EXTRA% -l "%OUT%\data.jtl" -j "%OUT%\jmeter.log" -e -o "%OUT%\report"
echo.
echo Results folder: %OUT%
if exist "%OUT%\report\index.html" if not defined NO_OPEN start "" "%OUT%\report\index.html"
