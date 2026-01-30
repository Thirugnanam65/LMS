const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Course = require('./models/Course');
const UserCourse = require('./models/UserCourse');
const Payment = require('./models/Payment');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// MongoDB Connection
const connectDB = async () => {
    try {
        const options = {
            tls: true,
            tlsAllowInvalidCertificates: true,
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
        };
        
        await mongoose.connect(process.env.MONGODB_URI, options);
        console.log('Connected to MongoDB Atlas');
        console.log('Database name:', mongoose.connection.db.databaseName);
        
        // Monitor connection events
        mongoose.connection.on('connected', () => {
            console.log('Mongoose connected to MongoDB Atlas');
        });
        
        mongoose.connection.on('error', (err) => {
            console.error('Mongoose connection error:', err);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.log('Mongoose disconnected from MongoDB Atlas');
        });
        
        // Insert default courses after connection
        await insertDefaultCourses();
        
        // Start server
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
            console.log('Database is ready. You can now use the login/signup system.');
            console.log('Test endpoints:');
            console.log(`- Users: http://localhost:${PORT}/api/users`);
            console.log(`- Courses: http://localhost:${PORT}/api/courses`);
        });
    } catch (error) {
        console.error('MongoDB connection error:', error);
        console.error('Please check your MongoDB Atlas connection string in .env file');
        process.exit(1);
    }
};

// Connect to database
connectDB();

// Serve static pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/home', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/home.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'));
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/payment', (req, res) => {
    res.sendFile(path.join(__dirname, 'payment.html'));
});

// Login API endpoint
app.post('/api/login', async (req, res) => {
    const { username, password, rememberMe } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }
    
    try {
        // Check if user exists
        let user = await User.findOne({ username });
        
        if (!user) {
            // User doesn't exist, create new user (for demo purposes)
            const hashedPassword = await bcrypt.hash(password, 10);
            user = new User({
                username,
                password: hashedPassword,
                rememberMe: rememberMe || false,
                lastLogin: new Date()
            });
            
            await user.save();
            
            return res.json({ 
                success: true, 
                message: 'Account created and logged in successfully',
                user: { id: user._id, username: user.username }
            });
        } else {
            // User exists, verify password
            const passwordMatch = await bcrypt.compare(password, user.password);
            
            if (!passwordMatch) {
                return res.status(401).json({ 
                    success: false, 
                    message: 'Invalid username or password' 
                });
            }
            
            // Update last login and remember_me
            user.lastLogin = new Date();
            user.rememberMe = rememberMe || false;
            await user.save();
            
            return res.json({ 
                success: true, 
                message: 'Login successful',
                user: { id: user._id, username: user.username }
            });
        }
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'An error occurred during login' 
        });
    }
});

// Registration endpoint
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    
    console.log('Registration attempt:', { username, passwordLength: password?.length });
    console.log('MongoDB connection state:', mongoose.connection.readyState); // 1 = connected
    
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ 
            success: false, 
            message: 'Database not connected. Please try again.' 
        });
    }
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }
    
    if (username.length < 3) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username must be at least 3 characters long' 
        });
    }
    
    if (password.length < 6) {
        return res.status(400).json({ 
            success: false, 
            message: 'Password must be at least 6 characters long' 
        });
    }
    
    try {
        // Check if user already exists
        console.log('Checking if user exists...');
        const existingUser = await User.findOne({ username });
        console.log('Existing user check result:', existingUser ? 'User exists' : 'User does not exist');
        
        if (existingUser) {
            console.log('User already exists, returning error');
            return res.status(409).json({ 
                success: false, 
                message: 'Username already exists' 
            });
        }
        
        // Create new user
        console.log('Creating new user with username:', username);
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');
        
        const user = new User({
            username,
            password: hashedPassword
        });
        
        console.log('User object created, attempting to save...');
        const savedUser = await user.save();
        console.log('✅ User saved successfully to MongoDB Atlas:', { 
            id: savedUser._id, 
            username: savedUser.username,
            createdAt: savedUser.createdAt 
        });
        
        // Verify the user was actually saved by querying again
        const verifyUser = await User.findById(savedUser._id);
        console.log('✅ User verification successful:', verifyUser ? 'User found in database' : 'User NOT found in database');
        
        return res.json({ 
            success: true, 
            message: 'Account created successfully',
            user: { id: savedUser._id, username: savedUser.username }
        });
    } catch (error) {
        console.error('❌ Registration error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name,
            code: error.code
        });
        return res.status(500).json({ 
            success: false, 
            message: 'An error occurred during registration: ' + error.message 
        });
    }
});

// Insert default courses
async function insertDefaultCourses() {
    try {
        const courseCount = await Course.countDocuments();
        if (courseCount > 0) {
            console.log('Courses already exist in database');
            return;
        }

        const defaultCourses = [
            {
                id: 'web-dev',
                title: 'Full Stack Web Development',
                tag: 'FULL STACK',
                level: 'Intermediate',
                duration: '24h 30m',
                price: 89,
                lessons: 52,
                youtubeId: 'f0X1Tl8aHtA',
                thumbnail: '🌐',
                description: 'Master modern web development with React, Node.js, MongoDB, and deploy to production.'
            },
            {
                id: 'ai-python',
                title: 'AI & Machine Learning with Python',
                tag: 'AI/ML',
                level: 'Advanced',
                duration: '32h 15m',
                price: 129,
                lessons: 68,
                youtubeId: 'aircAruvnKk',
                thumbnail: '🤖',
                description: 'Deep dive into neural networks, computer vision, NLP, and deploy AI models to production.'
            },
            {
                id: 'ui-ux-pro',
                title: 'Professional UI/UX Design',
                tag: 'DESIGN',
                level: 'Intermediate',
                duration: '18h 45m',
                price: 79,
                lessons: 42,
                youtubeId: 'c9Wg6Cb_YlU',
                thumbnail: '🎨',
                description: 'Master Figma, user research, prototyping, and design systems for modern applications.'
            },
            {
                id: 'cloud-architect',
                title: 'Cloud Architecture & AWS',
                tag: 'CLOUD',
                level: 'Advanced',
                duration: '28h 20m',
                price: 119,
                lessons: 58,
                youtubeId: 'ubCNZRNjhyo',
                thumbnail: '☁️',
                description: 'Become AWS certified and build scalable cloud infrastructure with microservices.'
            },
            {
                id: 'mobile-native',
                title: 'iOS & Android Development',
                tag: 'MOBILE',
                level: 'Intermediate',
                duration: '26h 10m',
                price: 99,
                lessons: 48,
                youtubeId: 'VozPNrt-LfE',
                thumbnail: '📱',
                description: 'Build native mobile apps with Swift, Kotlin, and publish to App Store & Play Store.'
            }
        ];

        await Course.insertMany(defaultCourses);
        console.log('Default courses inserted successfully');
    } catch (error) {
        console.error('Error inserting default courses:', error);
    }
}

// Test endpoint to create user directly
app.post('/api/test-user', async (req, res) => {
    try {
        const testUser = new User({
            username: 'testuser_' + Date.now(),
            password: 'hashedpassword123'
        });
        
        const savedUser = await testUser.save();
        console.log('Test user created:', savedUser);
        
        res.json({ success: true, user: savedUser });
    } catch (error) {
        console.error('Test user creation failed:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Database health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        const dbState = mongoose.connection.readyState;
        const stateNames = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        
        // Test database operations
        const userCount = await User.countDocuments();
        const courseCount = await Course.countDocuments();
        
        res.json({
            success: true,
            database: {
                state: stateNames[dbState],
                stateCode: dbState,
                name: mongoose.connection.db?.databaseName || 'unknown',
                host: mongoose.connection.host,
                collections: {
                    users: userCount,
                    courses: courseCount
                }
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Health check error:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            database: {
                state: 'error',
                stateCode: mongoose.connection.readyState
            }
        });
    }
});

// API endpoint to get all users (for debugging)
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
        console.log('Total users in database:', users.length);
        res.json({ 
            success: true, 
            count: users.length,
            users 
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching users' 
        });
    }
});

// API endpoint to get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find().sort({ createdAt: -1 });
        res.json({ 
            success: true, 
            courses 
        });
    } catch (error) {
        console.error('Error fetching courses:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching courses' 
        });
    }
});

// API endpoint to initiate purchase
app.post('/api/purchase', async (req, res) => {
    const { userId, courseId } = req.body;
    
    if (!userId || !courseId) {
        return res.status(400).json({ 
            success: false, 
            message: 'User ID and Course ID are required' 
        });
    }
    
    try {
        // Check if course exists
        const course = await Course.findOne({ id: courseId });
        if (!course) {
            return res.status(404).json({ 
                success: false, 
                message: 'Course not found' 
            });
        }
        
        // Check if user already purchased this course
        const existingPurchase = await UserCourse.findOne({ userId, courseId });
        if (existingPurchase) {
            return res.json({ 
                success: true, 
                message: 'Course already purchased',
                redirect: '/dashboard',
                course
            });
        }
        
        // Redirect to payment page
        res.json({ 
            success: true, 
            message: 'Redirecting to payment',
            redirect: '/payment',
            course
        });
    } catch (error) {
        console.error('Error processing purchase:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
        });
    }
});

// API endpoint to process payment
app.post('/api/process-payment', async (req, res) => {
    const { userId, courseId, amount, paymentMethod, cardLastFour, cardName } = req.body;
    
    if (!userId || !courseId || !amount || !paymentMethod) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing required payment information' 
        });
    }
    
    try {
        // Generate transaction ID
        const transactionId = 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Create payment record
        const payment = new Payment({
            userId,
            courseId,
            amount,
            paymentMethod,
            cardLastFour,
            status: 'completed',
            transactionId,
            completedAt: new Date()
        });
        
        await payment.save();
        
        // Create course enrollment
        const userCourse = new UserCourse({
            userId,
            courseId,
            paymentId: payment._id
        });
        
        await userCourse.save();
        
        res.json({ 
            success: true, 
            message: 'Payment successful',
            transactionId,
            paymentId: payment._id
        });
    } catch (error) {
        console.error('Error processing payment:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Payment processing failed: ' + error.message 
        });
    }
});

// API endpoint to get user's purchased courses
app.get('/api/user/:userId/courses', async (req, res) => {
    const { userId } = req.params;
    
    try {
        const userCourses = await UserCourse.find({ userId })
            .populate('paymentId')
            .sort({ createdAt: -1 });
        
        const courses = [];
        for (const userCourse of userCourses) {
            const course = await Course.findOne({ id: userCourse.courseId });
            if (course) {
                courses.push({
                    ...course.toObject(),
                    purchasedAt: userCourse.createdAt
                });
            }
        }
        
        res.json({ 
            success: true, 
            courses 
        });
    } catch (error) {
        console.error('Error fetching user courses:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching purchased courses' 
        });
    }
});

// API endpoint to get all enrollments
app.get('/api/enrollments', async (req, res) => {
    try {
        const enrollments = await UserCourse.find()
            .populate('userId', 'username')
            .populate('paymentId')
            .sort({ createdAt: -1 });
        
        const result = [];
        for (const enrollment of enrollments) {
            const course = await Course.findOne({ id: enrollment.courseId });
            if (course && enrollment.userId) {
                result.push({
                    user_id: enrollment.userId._id,
                    username: enrollment.userId.username,
                    course_id: enrollment.courseId,
                    course_title: course.title,
                    price: course.price,
                    transaction_id: enrollment.paymentId?.transactionId || null,
                    payment_method: enrollment.paymentId?.paymentMethod || null,
                    card_last_four: enrollment.paymentId?.cardLastFour || null,
                    payment_status: enrollment.paymentId?.status || null,
                    payment_date: enrollment.paymentId?.completedAt || null,
                    purchased_at: enrollment.createdAt
                });
            }
        }
        
        res.json({ 
            success: true, 
            enrollments: result 
        });
    } catch (error) {
        console.error('Error fetching enrollments:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Error fetching enrollments' 
        });
    }
});