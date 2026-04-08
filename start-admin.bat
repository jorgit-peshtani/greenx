@echo off
echo ========================================
echo   GreenX Admin Desktop Panel
echo ========================================
echo.

cd admin-desktop

:: Check if node_modules exists
if not exist "node_modules\" (
    echo [INFO] First time running? Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
    echo.
)

:: Check if database needs seeding
echo [INFO] Checking admin credentials...
call node seed_admin.cjs

echo.
echo [OK] Starting GreenX Admin Panel...
echo.

npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [CRASH] The application crashed. 
    echo [TIP] Try closing any other Vite servers running on port 5173.
    pause
)
