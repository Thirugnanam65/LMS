const mongoose = require('mongoose');
require('dotenv').config();

// Import User model
const User = require('./models/User');

async function testConnection() {
    try {
        console.log('Testing MongoDB Atlas connection...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB Atlas successfully!');
        console.log('Database name:', mongoose.connection.db.databaseName);
        
        // Test user creation
        console.log('\nTesting user creation...');
        const testUser = new User({
            username: 'testuser_' + Date.now(),
            password: 'testpassword123'
        });
        
        const savedUser = await testUser.save();
        console.log('✅ User created successfully:', {
            id: savedUser._id,
            username: savedUser.username,
            createdAt: savedUser.createdAt
        });
        
        // Check all users
        const allUsers = await User.find({}, { password: 0 });
        console.log('\n📊 Total users in database:', allUsers.length);
        console.log('Users:', allUsers.map(u => ({ id: u._id, username: u.username, createdAt: u.createdAt })));
        
        // Clean up test user
        await User.findByIdAndDelete(savedUser._id);
        console.log('✅ Test user cleaned up');
        
        mongoose.connection.close();
        console.log('\n🎉 All tests passed! MongoDB Atlas is working correctly.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (mongoose.connection.readyState === 1) {
            mongoose.connection.close();
        }
        process.exit(1);
    }
}

testConnection();