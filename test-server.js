// Simple test script to check if the server is running and the register endpoint works
const fetch = require('node-fetch');

async function testRegister() {
    try {
        console.log('Testing register endpoint...');
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: 'testuser' + Date.now(),
                password: 'test123456'
            })
        });
        
        const data = await response.json();
        console.log('Response status:', response.status);
        console.log('Response data:', data);
        
        if (response.ok) {
            console.log('✅ Register endpoint is working!');
        } else {
            console.log('❌ Register endpoint returned error:', data.message);
        }
    } catch (error) {
        console.error('❌ Error testing register endpoint:', error.message);
        console.log('Make sure the server is running: npm start');
    }
}

testRegister();

