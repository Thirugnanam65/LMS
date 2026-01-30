#!/bin/bash

echo "========================================"
echo "Learning Management System Setup"
echo "========================================"
echo

echo "1. Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    exit 1
fi

echo
echo "2. Dependencies installed successfully!"
echo

echo "========================================"
echo "Database Configuration Test"
echo "========================================"
echo
echo "Testing database connection..."
npm run test-config
if [ $? -ne 0 ]; then
    echo
    echo "⚠️  Database configuration needs attention."
    echo "Please update the .env file with your MySQL credentials."
    echo
    read -p "Press Enter to continue..."
    exit 1
fi

echo
echo "========================================"
echo "Setup Complete! 🎉"
echo "========================================"
echo
echo "Your Learning Management System is ready!"
echo
echo "To start the server:"
echo "  npm start"
echo
echo "Then open: http://localhost:3000"
echo
echo "Features available:"
echo "  ✅ User Registration & Login"
echo "  ✅ Course Catalog (18+ courses)"
echo "  ✅ Course Purchase System"
echo "  ✅ Video Dashboard"
echo "  ✅ Payment Processing"
echo

read -p "Press Enter to continue..."