@echo off
echo Starting EB Billing Application...
echo.

REM Try to find Node.js in common installation locations
set NODE_PATH=

if exist "C:\Program Files\nodejs\node.exe" (
    set NODE_PATH=C:\Program Files\nodejs
) else if exist "C:\Program Files (x86)\nodejs\node.exe" (
    set NODE_PATH=C:\Program Files (x86)\nodejs
) else if exist "%APPDATA%\npm\node.exe" (
    set NODE_PATH=%APPDATA%\npm
) else if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
    set NODE_PATH=%LOCALAPPDATA%\Programs\nodejs
)

if "%NODE_PATH%"=="" (
    echo ERROR: Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to check "Add to PATH" during installation.
    echo.
    pause
    exit /b 1
)

echo Found Node.js at: %NODE_PATH%
echo.

REM Add Node to PATH temporarily
set PATH=%NODE_PATH%;%PATH%

REM Navigate to project directory
cd /d "%~dp0"

echo Installing dependencies (if needed)...
call npm install

echo.
echo Starting development server...
echo.
echo The application will open at: http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev

pause
