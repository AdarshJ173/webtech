@echo off
echo ============================================
echo  Smart Acoustic Swarm - Starting PHP Server
echo ============================================
echo.
echo Starting PHP development server...
echo Server will be available at: http://localhost:8000
echo.
echo To access the application:
echo   1. Open browser
echo   2. Navigate to: http://localhost:8000/start.html
echo   3. Or directly: http://localhost:8000/index.html
echo.
echo Press Ctrl+C to stop the server
echo ============================================
echo.
php -S localhost:8000
pause
