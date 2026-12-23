@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd (
  echo Installing frontend packages...
  call npm install
  if errorlevel 1 (
    echo Frontend package installation failed.
    pause
    exit /b 1
  )
)
echo Starting StyleIQ website...
call npm run dev -- --host 127.0.0.1
pause
