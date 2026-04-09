@echo off
echo =============================================
echo   Gaming Thumbnail Generator - Starting All
echo =============================================
echo.

REM Install backend deps if needed
echo [1/3] Checking Python dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt -q 2>nul
echo       Done.
echo.

REM Install frontend deps if needed
echo [2/3] Checking Node dependencies...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    npm install
)
echo       Done.
echo.

REM Start both servers
echo [3/3] Starting servers...
echo.
echo   Backend  -> http://localhost:8000
echo   Frontend -> http://localhost:3000
echo.
echo   Press Ctrl+C in either window to stop.
echo =============================================
echo.

REM Start backend in a new window
start "Thumbnail Generator - Backend" /d "%~dp0backend" cmd /k "python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in this window
cd /d "%~dp0frontend"
npm run dev
