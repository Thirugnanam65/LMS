// Simple script to list all courses in the database
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Mani@2006',
    database: 'login_db'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to database:', err);
        return;
    }
    
    console.log('Connected to database');
    
    const query = 'SELECT id, title, tag, level, price, duration, lessons FROM courses ORDER BY tag, title';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching courses:', err);
            return;
        }
        
        console.log('\n📚 ALL COURSES IN THE LMS:\n');
        console.log('='.repeat(80));
        
        let currentTag = '';
        results.forEach((course, index) => {
            if (course.tag !== currentTag) {
                currentTag = course.tag;
                console.log(`\n🏷️  ${currentTag} COURSES:`);
                console.log('-'.repeat(50));
            }
            
            console.log(`${index + 1}. ${course.title}`);
            console.log(`   💰 Price: $${course.price} | ⏱️  Duration: ${course.duration} | 📊 Level: ${course.level} | 📖 Lessons: ${course.lessons}`);
        });
        
        console.log('\n='.repeat(80));
        console.log(`📊 TOTAL COURSES: ${results.length}`);
        
        db.end();
    });
});