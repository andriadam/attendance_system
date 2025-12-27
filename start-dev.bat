@echo off
echo Starting WFH Attendance System...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js v18 or higher.
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo [INFO] Installing root dependencies...
    call npm install
)

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo [INFO] Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

REM Create uploads directory
if not exist "apps\file-service\uploads" mkdir "apps\file-service\uploads"

echo.
echo [SUCCESS] All dependencies installed
echo.
echo Services will start on:
echo   - Frontend:          http://localhost:5173
echo   - API Gateway:       http://localhost:3000
echo   - API Documentation: http://localhost:3000/api/docs
echo   - Auth Service:      http://localhost:3001
echo   - Employee Service:  http://localhost:3002
echo   - Attendance Service: http://localhost:3003
echo   - File Service:      http://localhost:3004
echo.
echo Default Login:
echo   Username: admin
echo   Password: admin123
echo.
echo Starting all services...
echo.

REM Start all services
call npm run start:dev:all