@echo off
echo ==========================================
echo   Application Launcher - Setup Script
echo ==========================================
echo.

echo [1/3] Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..

echo.
echo [2/3] Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

echo.
echo [3/3] Building frontend...
call npm run build
if errorlevel 1 (
    echo ERROR: Failed to build frontend
    pause
    exit /b 1
)
cd ..

echo.
echo ==========================================
echo   Setup completed successfully!
echo ==========================================
echo.
echo Next step: Run start.bat to launch the server
echo.
pause
