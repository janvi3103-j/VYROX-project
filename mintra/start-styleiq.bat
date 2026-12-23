@echo off
setlocal
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%styleiq-updated\temp"
echo ==========================================
echo       STYLEIQ - CONNECTED LOCAL STORE
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.12+ was not found. Install Node.js and reopen this file.
  pause
  exit /b 1
)
if not exist "%BACKEND%\.env" (
  copy "%BACKEND%\.env.example" "%BACKEND%\.env" >nul
  echo Created backend\.env from the example.
  echo Add your MongoDB Atlas URI, JWT secret and ADMIN_EMAIL to backend\.env first.
  notepad "%BACKEND%\.env"
  pause
  exit /b 1
)
if not exist "%FRONTEND%\.env" copy "%FRONTEND%\.env.example" "%FRONTEND%\.env" >nul
start "StyleIQ Backend" /D "%BACKEND%" cmd /k "call start-backend.bat"
start "StyleIQ Frontend" /D "%FRONTEND%" cmd /k "call start-frontend.bat"
echo.
echo Backend:  http://localhost:5000/api/health
echo Website:  http://localhost:5173
echo Keep both terminal windows open.
echo.
pause
