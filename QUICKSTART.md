# Quick Start Guide

## Prerequisites
1. **Node.js** (v14 or higher) - Download from https://nodejs.org/
2. **MySQL Server** - Download from https://dev.mysql.com/downloads/mysql/

## Setup Steps

### 1. Configure Database
Edit the `.env` file and update your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
PORT=3000
```

### 2. Start MySQL Server
Make sure your MySQL server is running:
- **Windows**: Start MySQL from Services or MySQL Workbench
- **Mac**: `brew services start mysql` or use MySQL Workbench
- **Linux**: `sudo systemctl start mysql`

### 3. Install Dependencies (if not done)
```bash
npm install
```

### 4. Start the Application
```bash
npm start
```

### 5. Access the Application
Open your browser and go to: http://localhost:3000

## Default Login
The application will create user accounts automatically when you first try to login with any username/password combination.

## Features Available
- ✅ User Registration & Login
- ✅ Course Catalog with 18+ courses
- ✅ Course Purchase System
- ✅ Video Dashboard with YouTube integration
- ✅ Payment Processing (demo)
- ✅ User Dashboard with purchased courses

## Troubleshooting
- If you get "connection refused", make sure MySQL is running
- If port 3000 is busy, change PORT in .env file
- Check console for detailed error messages

## Test the Setup
1. Go to http://localhost:3000
2. Try logging in with any username/password (it will create an account)
3. Browse courses on the home page
4. Purchase a course to test the full flow
5. View purchased courses in the dashboard