document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const signupBtn = document.getElementById('signupBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Hide previous messages
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';
        
        // Get form values
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validate inputs
        if (!username || !password || !confirmPassword) {
            showError('Please fill in all fields');
            return;
        }
        
        // Validate username length
        if (username.length < 3) {
            showError('Username must be at least 3 characters long');
            return;
        }
        
        // Validate password length
        if (password.length < 6) {
            showError('Password must be at least 6 characters long');
            return;
        }
        
        // Validate password match
        if (password !== confirmPassword) {
            showError('Passwords do not match');
            return;
        }
        
        // Show loading state
        signupBtn.disabled = true;
        signupBtn.classList.add('loading');
        
        try {
            // Send signup request to backend
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });
            
            // Check if response is ok before parsing JSON
            let data;
            try {
                data = await response.json();
            } catch (parseError) {
                console.error('Error parsing response:', parseError);
                throw new Error('Invalid response from server');
            }
            
            if (response.ok) {
                // Signup successful
                showSuccess('Account created successfully! Redirecting to login...');
                
                // Redirect to login page after 2 seconds
                setTimeout(() => {
                    window.location.href = '/index.html';
                }, 2000);
            } else {
                // Signup failed
                showError(data.message || 'Sign up failed. Please try again.');
                // Reset button state on error
                signupBtn.disabled = false;
                signupBtn.classList.remove('loading');
            }
        } catch (error) {
            console.error('Error:', error);
            let errorMsg = 'Connection error. Please make sure the server is running.';
            if (error.message) {
                errorMsg = error.message;
            } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
                errorMsg = 'Cannot connect to server. Make sure the server is running on http://localhost:3000';
            }
            showError(errorMsg);
            // Reset button state on error
            signupBtn.disabled = false;
            signupBtn.classList.remove('loading');
        }
    });
    
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }
    
    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.style.display = 'block';
    }
});

function togglePassword(fieldId) {
    const field = document.getElementById(fieldId);
    const toggle = field.nextElementSibling;
    
    if (field.type === 'password') {
        field.type = 'text';
        toggle.textContent = '🙈';
    } else {
        field.type = 'password';
        toggle.textContent = '👁️';
    }
}

