@echo off
echo Setting up database...
echo.

set /p DB_USER="Enter MySQL username (default: root): "
if "%DB_USER%"=="" set DB_USER=root

set /p DB_PASS="Enter MySQL password (press Enter if no password): "

set DB_NAME=attendance_system

echo.
echo Creating database and tables...

REM Import schema
if exist "database\schema.sql" (
    mysql -u %DB_USER% -p%DB_PASS% < database\schema.sql
    echo [SUCCESS] Database setup complete!
) else (
    echo [ERROR] schema.sql not found in database\ directory
    pause
    exit /b 1
)

echo.
echo Generating admin password hash...
node create-admin.js

echo.
echo Database setup complete!
echo.
echo You can now start the application with:
echo   start-dev.bat

pause