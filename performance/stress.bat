@echo off
rem Stress (step load): users go up every step until errors pass the limit, then the test stops by itself.
rem Usage: stress.bat [users-per-step] [steps] [step-seconds] [max-errors-%%] [sla-ms]     default: 5 6 120 10 0 (0 = no SLA)
rem Example: stress.bat 10 8 120 10  =  10, 20, ... 80 users, 2 minutes each, stop at more than 10%% errors
setlocal
set "STEPUSERS=%~1"
set "STEPS=%~2"
set "STEPSEC=%~3"
set "MAXERR=%~4"
set "SLA=%~5"
if "%STEPUSERS%"=="" set "STEPUSERS=5"
if "%STEPS%"=="" set "STEPS=6"
if "%STEPSEC%"=="" set "STEPSEC=120"
if "%MAXERR%"=="" set "MAXERR=10"
if "%SLA%"=="" set "SLA=0"
set /a TOTAL=%STEPUSERS%*%STEPS%
set /a MINUTES=(%STEPS%*%STEPSEC%+59)/60
rem demo environment: keep the peak reasonable
if %TOTAL% GTR 300 (echo Max 300 users at the peak, you asked for %TOTAL% & exit /b 1)
if not defined JMETER set "JMETER=%USERPROFILE%\Downloads\apache-jmeter-5.6.3\apache-jmeter-5.6.3\bin\jmeter.bat"
if not exist "%JMETER%" (echo JMeter not found: %JMETER% & exit /b 1)
node "%~dp0build-load-test.js" stress %STEPS% %STEPSEC% || exit /b 1
echo Stress: %STEPS% steps x %STEPUSERS% users (peak %TOTAL%), about %MINUTES% minutes, stops at more than %MAXERR%%% errors
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set "STAMP=%%i"
set "OUT=%~dp0results\%STAMP%-stress-peak%TOTAL%"
mkdir "%OUT%"
call "%JMETER%" -n -t "%~dp0sallamat-stress.jmx" -Jstepusers=%STEPUSERS% -Jrampup=10 -Jmaxerrors=%MAXERR% -Jsla=%SLA% -Jjmeter.reportgenerator.overall_granularity=10000 -Jjmeter.reportgenerator.statistic_window=20000 %JMETER_EXTRA% -l "%OUT%\data.jtl" -j "%OUT%\jmeter.log" -e -o "%OUT%\report"
echo.
findstr /c:"STRESS STOP" "%OUT%\jmeter.log" || echo Did not reach the error limit: the system held %TOTAL% users.
echo Results folder: %OUT%
if exist "%OUT%\report\index.html" if not defined NO_OPEN start "" "%OUT%\report\index.html"
