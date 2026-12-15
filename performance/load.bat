@echo off
rem Usage: load.bat [users] [minutes] [rampup-seconds] [sla-ms]     default: 5 5 60 0 (0 = no SLA)
setlocal
set "USERS=%~1"
set "MINUTES=%~2"
set "RAMP=%~3"
set "SLA=%~4"
if "%USERS%"=="" set "USERS=5"
if "%MINUTES%"=="" set "MINUTES=5"
if "%RAMP%"=="" set "RAMP=60"
if "%SLA%"=="" set "SLA=0"
set /a SECONDS_TOTAL=%MINUTES%*60
if not defined JMETER set "JMETER=%USERPROFILE%\Downloads\apache-jmeter-5.6.3\apache-jmeter-5.6.3\bin\jmeter.bat"
if not exist "%JMETER%" (echo JMeter not found: %JMETER% & exit /b 1)
node "%~dp0build-load-test.js" || exit /b 1
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "STAMP=%%i"
set "OUT=%~dp0results\%STAMP%-load-u%USERS%"
mkdir "%OUT%"
call "%JMETER%" -n -t "%~dp0sallamat-load.jmx" -Jusers=%USERS% -Jrampup=%RAMP% -Jduration=%SECONDS_TOTAL% -Jsla=%SLA% -Jjmeter.reportgenerator.statistic_window=20000 %JMETER_EXTRA% -l "%OUT%\data.jtl" -j "%OUT%\jmeter.log" -e -o "%OUT%\report"
echo.
echo Results folder: %OUT%
if exist "%OUT%\report\index.html" if not defined NO_OPEN start "" "%OUT%\report\index.html"
