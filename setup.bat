@echo off
echo ========================================
echo Learning Management System Setup
echo ========================================
echo.

echo 1. Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo 2. Dependencies installed successfully!
echo.

echo ========================================
echo Database Configuration Test
echo ========================================
echo.
echo Testing database connection...
call npm run test-config
if %errorlevel% neq 0 (
    echo.
    echo ⚠️  Database configuration needs attention.
    echo Please update the .env file with your MySQL credentials.
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Setup Complete! 🎉
echo ========================================
echo.
echo Your Learning Management System is ready!
echo.
echo To start the server:
echo   npm start
echo.
echo Then open: http://localhost:3000
echo.
echo Features available:
echo   ✅ User Registration & Login
echo   ✅ Course Catalog (18+ courses)
echo   ✅ Course Purchase System
echo   ✅ Video Dashboard
echo   ✅ Payment Processing
echo.

pause