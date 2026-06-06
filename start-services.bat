@echo off
echo Starting McPDF Pro Services...
echo.

REM Start Redis (if installed locally)
echo [1/3] Starting Redis...
start "Redis Server" redis-server

timeout /t 2 /nobreak > nul

REM Start PDF Worker
echo [2/3] Starting PDF Worker...
start "PDF Worker" node workers/pdfWorker.js

timeout /t 1 /nobreak > nul

REM Start Main Server
echo [3/3] Starting Main Server...
start "McPDF Pro Server" npm start

echo.
echo ✓ All services started!
echo.
echo Press any key to stop all services...
pause > nul

taskkill /FI "WINDOWTITLE eq Redis Server*" /T /F
taskkill /FI "WINDOWTITLE eq PDF Worker*" /T /F
taskkill /FI "WINDOWTITLE eq McPDF Pro Server*" /T /F

echo.
echo All services stopped.
