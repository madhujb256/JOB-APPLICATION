@echo off
setlocal
cd /d "%~dp0"
if not exist "server\node_modules\express" (
  call npm.cmd ci --prefix server || goto failed
)
if not exist "client\node_modules\vite" (
  call npm.cmd ci --prefix client || goto failed
)
docker compose up -d --wait || goto failed

curl.exe -fsS --max-time 3 http://127.0.0.1:5000/api/health >nul 2>&1
if errorlevel 1 start "Job Tracker API" /D "%~dp0server" cmd.exe /k npm.cmd start

for /L %%i in (1,1,20) do (
  curl.exe -fsS --max-time 2 http://127.0.0.1:5000/api/health >nul 2>&1 && goto frontend
  timeout /t 1 /nobreak >nul
)
echo Check the API window and MongoDB. Expected the API on port 5000.
goto failed

:frontend
curl.exe -fsS --max-time 3 http://127.0.0.1:5173/api/health >nul 2>&1
if not errorlevel 1 (
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)
cd client
call npm.cmd run dev -- --open --strictPort
if errorlevel 1 goto failed
exit /b 0

:failed
echo Job Tracker could not start. Check the message above and make sure Docker Desktop is running.
pause
exit /b 1
