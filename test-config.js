const mysql = require('mysql2');
require('dotenv').config();

console.log('🔍 Testing Learning Management System Configuration...\n');

// Test environment variables
console.log('📋 Environment Configuration:');
console.log(`   DB_HOST: ${process.env.DB_HOST || 'localhost'}`);
console.log(`   DB_USER: ${process.env.DB_USER || 'root'}`);
console.log(`   DB_PASSWORD: ${process.env.DB_PASSWORD ? '[SET]' : '[NOT SET]'}`);
console.log(`   PORT: ${process.env.PORT || 3000}\n`);

// Test database connection
console.log('🔌 Testing Database Connection...');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    timeout: 5000
};

const connection = mysql.createConnection(dbConfig);

connection.connect((err) => {
    if (err) {
        console.log('❌ Database Connection Failed:');
        console.log(`   Error: ${err.message}`);
        console.log('\n💡 Solutions:');
        console.log('   1. Make sure MySQL server is running');
        console.log('   2. Check your credentials in .env file');
        console.log('   3. Verify MySQL is accessible on port 3306');
        process.exit(1);
    } else {
        console.log('✅ Database Connection Successful!');
        
        // Test if we can create database
        connection.query('CREATE DATABASE IF NOT EXISTS login_db', (err) => {
            if (err) {
                console.log('⚠️  Warning: Cannot create database');
                console.log(`   Error: ${err.message}`);
            } else {
                console.log('✅ Database "login_db" is ready');
            }
            
            connection.end();
            
            console.log('\n🎉 Configuration Test Complete!');
            console.log('\n🚀 Ready to start the server:');
            console.log('   npm start');
            console.log('\n🌐 Then open: http://localhost:3000');
        });
    }
});