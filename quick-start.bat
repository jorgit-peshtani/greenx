@echo off
echo ========================================
echo   GreeenX - Quick Start Script
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
echo.

:: Check if PostgreSQL is running
echo Checking PostgreSQL...
pg_isready >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] PostgreSQL might not be running
    echo Please ensure PostgreSQL is installed and running
    echo.
)

:: Check if Redis is running
echo Checking Redis...
redis-cli ping >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] Redis might not be running
    echo Please ensure Redis is installed and running
    echo.
)

echo ========================================
echo   Installing Dependencies
echo ========================================
echo.

:: Install backend dependencies
echo Installing backend dependencies...
cd backend
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install backend dependencies
        pause
        exit /b 1
    )
) else (
    echo Backend dependencies already installed
)
cd ..
echo.

:: Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install frontend dependencies
        pause
        exit /b 1
    )
) else (
    echo Frontend dependencies already installed
)
cd ..
echo.

:: Check for .env file
if not exist "backend\.env" (
    echo [WARNING] Backend .env file not found
    echo Copying .env.example to .env...
    copy "backend\.env.example" "backend\.env"
    echo.
    echo [IMPORTANT] Please edit backend\.env with your configuration
    echo Press any key to open the file...
    pause >nul
    notepad "backend\.env"
)

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo To start the application:
echo.
echo 1. Open TWO terminal windows
echo.
echo 2. In Terminal 1 (Backend):
echo    cd backend
echo    npm run dev
echo.
echo 3. In Terminal 2 (Frontend):
echo    cd frontend
echo    npm run dev
echo.
echo 4. Open your browser to:
echo    http://localhost:3000
echo.
echo 5. To start Mobile App (in Terminal 3):
echo    call start-mobile.bat
echo.
echo ========================================
echo.
echo Would you like to start the servers now? (Y/N)
set /p start="Enter choice: "

if /i "%start%"=="Y" (
    echo.
    echo Starting servers...
    echo Opening backend in new window...
    start cmd /k "cd backend && npm run dev"
    timeout /t 3 >nul
    echo Opening frontend in new window...
    start cmd /k "cd frontend && npm run dev"
    timeout /t 2 >nul
    echo Opening mobile app in new window...
    start cmd /k "call start-mobile.bat"
    timeout /t 2 >nul
    echo.
    echo Servers are starting!
    echo Backend: http://localhost:5000
    echo Frontend: http://localhost:3000
    echo.
    echo Press any key to exit this window...
    pause >nul
) else (
    echo.
    echo Setup complete! Start the servers manually when ready.
    pause
)
