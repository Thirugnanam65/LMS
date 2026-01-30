# Learning Management System (LMS) with MySQL

A complete Learning Management System with modern UI, course management, and video streaming capabilities using Node.js, Express, and MySQL.

## Features

- 🎨 Modern and responsive UI design
- 🔐 Secure user authentication with bcrypt
- 💾 MySQL database integration
- 📚 Course catalog and purchase system
- 🎥 YouTube video integration for lessons
- 👤 User dashboard with purchased courses
- ✅ Form validation and error handling
- 🔄 Loading states and smooth transitions
- 💾 Remember me functionality

## Prerequisites

- Node.js (v14 or higher)
- MySQL Server (MySQL Workbench)
- npm (Node Package Manager)

## Quick Setup

### Option 1: Automated Setup (Recommended)

**For Windows:**
```bash
# Run the setup script
setup.bat
```

**For Mac/Linux:**
```bash
# Make script executable and run
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Database

1. Make sure MySQL Server is running
2. Update the `.env` file with your MySQL credentials:
   ```
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   PORT=3000
   ```

**Note:** The application will automatically create the database (`login_db`) and all required tables.

### 3. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Database Schema

The application will automatically create:
- Database: `login_db`
- Table: `users` - User accounts
  - `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
  - `username` (VARCHAR(50), UNIQUE)
  - `password` (VARCHAR(255)) - Hashed with bcrypt
  - `created_at` (TIMESTAMP)
  - `last_login` (TIMESTAMP)
  - `remember_me` (BOOLEAN)
- Table: `courses` - Available courses
  - `id` (VARCHAR(50), PRIMARY KEY)
  - `title` (VARCHAR(255))
  - `tag` (VARCHAR(50))
  - `level` (VARCHAR(50))
  - `duration` (VARCHAR(20))
  - `price` (DECIMAL(10,2))
  - `lessons` (INT)
  - `youtube_id` (VARCHAR(50))
  - `thumbnail` (VARCHAR(10))
  - `description` (TEXT)
  - `created_at` (TIMESTAMP)
- Table: `user_courses` - Course purchases
  - `id` (INT, AUTO_INCREMENT, PRIMARY KEY)
  - `user_id` (INT, FOREIGN KEY)
  - `course_id` (VARCHAR(50), FOREIGN KEY)
  - `purchased_at` (TIMESTAMP)

## API Endpoints

### Authentication
- **POST /api/login** - User login
- **POST /api/register** - User registration

### Courses
- **GET /api/courses** - Get all available courses
- **POST /api/purchase** - Purchase a course
- **GET /api/user/:userId/courses** - Get user's purchased courses

### Pages
- **GET /** - Login page
- **GET /signup** - Registration page
- **GET /home** - Course catalog (requires login)
- **GET /dashboard** - Video dashboard (requires login)

## Project Structure

```
logn/
├── index.html          # Login page
├── signup.html         # Registration page
├── home.html           # Course catalog page
├── dashboard.html      # Video dashboard page
├── styles.css          # Complete styling for all pages
├── script.js           # Login functionality
├── signup.js           # Registration functionality
├── home.js             # Course catalog functionality
├── dashboard.js        # Video dashboard functionality
├── server.js           # Node.js/Express backend with full LMS API
├── package.json        # Dependencies
└── README.md          # Documentation
```

## Security Notes

- Passwords are hashed using bcrypt before storing in the database
- Never commit database credentials to version control
- In production, use environment variables for sensitive data
- Consider adding rate limiting for login attempts
- Implement proper session management

## Troubleshooting

### Common Issues

#### 1. "Error connecting to MySQL"
- **Solution:** Make sure MySQL server is running
- **Check:** Verify database credentials in `.env` file
- **Verify:** MySQL port (3306) is accessible
- **Test:** Try connecting to MySQL using command line or MySQL Workbench

#### 2. "Port already in use"
- **Solution:** Change the PORT in `.env` file if 3000 is already in use
- **Alternative:** Kill the process using port 3000: `netstat -ano | findstr :3000` (Windows) or `lsof -ti:3000` (Mac/Linux)

#### 3. "Module not found"
- **Solution:** Run `npm install` to install all dependencies
- **Check:** Make sure you're in the correct project directory

#### 4. "Database connection lost"
- **Solution:** Restart the server
- **Check:** MySQL server is still running

#### 5. "Cannot access http://localhost:3000"
- **Check:** Server is running (you should see "Server is running on http://localhost:3000")
- **Check:** No firewall blocking the port
- **Try:** Use `127.0.0.1:3000` instead of `localhost:3000`

### Getting Help

If you encounter issues:
1. Check the console output for error messages
2. Verify all prerequisites are installed
3. Make sure MySQL credentials are correct in `.env`
4. Try restarting both MySQL server and the Node.js application

## License

ISC

