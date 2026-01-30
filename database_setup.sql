-- Create database for login system
CREATE DATABASE IF NOT EXISTS login_db;

-- Use the database
USE login_db;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    remember_me BOOLEAN DEFAULT FALSE
);

-- Optional: Insert a test user (password is 'test123' hashed)
-- You can use this to test the login system
-- Note: This is just an example. In production, passwords should be hashed using bcrypt
-- INSERT INTO users (username, password) VALUES ('testuser', '$2b$10$rQ8K8K8K8K8K8K8K8K8K8uK8K8K8K8K8K8K8K8K8K8K8K8K8K8K8K');

