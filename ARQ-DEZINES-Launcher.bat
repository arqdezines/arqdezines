@echo off
setlocal
 title ARQ DEZINES Launcher

set "PROJECT_DIR=W:\work\interiorDesign"
set "BACKEND_DIR=%PROJECT_DIR%\backend"
set "FRONTEND_DIR=%PROJECT_DIR%\frontend"

if not exist "%PROJECT_DIR%\" (
  echo ERROR: Project folder not found: %PROJECT_DIR%
  pause
  exit /b 1
)
if not exist "%BACKEND_DIR%\package.json" (
  echo ERROR: Backend package.json not found in %BACKEND_DIR%
  pause
  exit /b 1
)
if not exist "%FRONTEND_DIR%\package.json" (
  echo ERROR: Frontend package.json not found in %FRONTEND_DIR%
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed or not available in PATH.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm is not available in PATH.
  pause
  exit /b 1
)

echo Starting ARQ DEZINES...

start "ARQ DEZINES - Backend" cmd /k "cd /d "%BACKEND_DIR%" && npm run dev"
start "ARQ DEZINES - Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

echo Waiting for the development servers to start...
timeout /t 8 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo ARQ DEZINES launcher started.
echo Keep both terminal windows open while using the application.
echo Close the terminal windows to stop the servers.
endlocal
