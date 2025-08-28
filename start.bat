@echo off
echo ========================================
echo 🚀 Starting TalentFlex Complete Pipeline
echo ========================================
echo.
echo This will start the server on http://localhost:3001
echo Open http://localhost:3001 in your browser to test the pipeline
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
)

echo.
echo 🌐 Starting server...
echo.
call npm start