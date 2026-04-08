@echo off
echo ========================================
echo   GreenX Admin Setup
echo ========================================
echo.

echo [1/2] Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
)

echo.
echo [2/2] Seeding admin user...
node seed_admin.cjs
if %errorlevel% neq 0 (
    echo [ERROR] Seeding failed.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo You can now start the admin panel using:
echo    ..\start-admin.bat
echo.
pause
