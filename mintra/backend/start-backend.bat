@echo off
cd /d "%~dp0"
if not exist node_modules\mongoose (
  echo Installing backend packages...
  call npm install
  if errorlevel 1 (
    echo Backend package installation failed.
    pause
    exit /b 1
  )
)
echo Importing the StyleIQ product catalogue into MongoDB Atlas...
call npm run seed
if errorlevel 1 (
  echo Product seed failed. Check backend\.env and Atlas IP access.
  pause
  exit /b 1
)
echo Starting StyleIQ API...
call npm start
pause
