@echo off
echo ========================================
echo   ThermoBloom Backend - NestJS
echo ========================================
echo.

cd backend

echo [1/2] Checking dependencies...
if not exist "node_modules" (
    echo Dependencies not found. Installing...
    call npm install
) else (
    echo Dependencies already installed.
)

echo.
echo [2/2] Starting NestJS backend...
echo.
echo Backend will run at: http://localhost:3000
echo Swagger docs: http://localhost:3000/api/docs
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

npm run start:dev

pause