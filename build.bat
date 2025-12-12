@echo off
echo ==========================================
echo   Application Launcher - Build Script
echo ==========================================
echo.

echo [1/2] Installing dependencies...
cd backend
call npm install
cd ..
cd frontend
call npm install
cd ..

echo.
echo [2/2] Building frontend...
cd frontend
call npm run build
if errorlevel 1 (
    echo ERROR: Failed to build frontend
    pause
    exit /b 1
)
cd ..

echo.
echo ==========================================
echo   Build completed successfully!
echo ==========================================
echo.
echo Build output is in: frontend\build
echo.
pause
