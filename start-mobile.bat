@echo off
echo Starting GreenX Mobile App (Web) ...
cd mobile-app
:: Use --web to open directly in browser, and --clear to ensure no stash cache issues
echo Clearing cache and starting web...
npx expo start --web --clear
pause
