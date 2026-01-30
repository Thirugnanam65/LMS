let currentUser = null;
let courseData = null;

document.addEventListener('DOMContentLoaded', () => {
    // Get current user
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
        } catch (e) {
            currentUser = { username: userData };
        }
    } else {
        window.location.href = '/';
        return;
    }

    // Get course data from URL params or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('courseId');
    
    if (courseId) {
        loadCourseData(courseId);
    } else {
        // Try to get from localStorage
        const storedCourse = localStorage.getItem('pendingPurchase');
        if (storedCourse) {
            courseData = JSON.parse(storedCourse);
            displayCourseInfo();
        } else {
            window.location.href = '/home';
        }
    }

    setupFormHandlers();
});

async function loadCourseData(courseId) {
    try {
        const response = await fetch('/api/courses');
        const data = await response.json();
        
        if (data.success) {
            courseData = data.courses.find(c => c.id === courseId);
            if (courseData) {
                displayCourseInfo();
            } else {
                window.location.href = '/home';
            }
        }
    } catch (error) {
        console.error('Error loading course:', error);
        window.location.href = '/home';
    }
}

function displayCourseInfo() {
    const courseInfo = document.getElementById('courseInfo');
    const courseSummary = document.getElementById('courseSummary');
    
    courseInfo.textContent = `Complete payment for ${courseData.title}`;
    
    courseSummary.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #f8fafc, #e2e8f0);
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 24px;
            border: 1px solid #e5e7eb;
        ">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                <span style="font-size: 24px;">${courseData.thumbnail}</span>
                <div>
                    <h3 style="margin: 0; font-size: 18px; color: #111827;">${courseData.title}</h3>
                    <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 14px;">${courseData.tag} • ${courseData.level}</p>
                </div>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="color: #6b7280;">${courseData.lessons} lessons • ${courseData.duration}</span>
                <span style="font-size: 24px; font-weight: 800; color: #111827;">$${courseData.price}</span>
            </div>
        </div>
    `;
}

function setupFormHandlers() {
    const paymentForm = document.getElementById('paymentForm');
    const cardNumber = document.getElementById('cardNumber');
    const expiryDate = document.getElementById('expiryDate');
    const cvv = document.getElementById('cvv');

    // Format card number
    cardNumber.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });

    // Format expiry date
    expiryDate.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });

    // Format CVV
    cvv.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
    });

    paymentForm.addEventListener('submit', handlePayment);
}

async function handlePayment(e) {
    e.preventDefault();
    
    const payBtn = document.getElementById('payBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    
    // Hide messages
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
    
    // Get form data
    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    const cardName = document.getElementById('cardName').value;
    
    // Basic validation
    if (!cardNumber || !expiryDate || !cvv || !cardName) {
        showError('Please fill in all payment details');
        return;
    }
    
    if (cardNumber.length < 13) {
        showError('Please enter a valid card number');
        return;
    }
    
    // Show loading
    payBtn.disabled = true;
    payBtn.innerHTML = '<span>Processing Payment...</span>';
    
    try {
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Process payment
        const response = await fetch('/api/process-payment', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: currentUser.id,
                courseId: courseData.id,
                amount: courseData.price,
                paymentMethod: 'credit_card',
                cardLastFour: cardNumber.slice(-4),
                cardName: cardName
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Payment successful! Redirecting to your course...');
            localStorage.setItem('selectedCourse', JSON.stringify(courseData));
            localStorage.removeItem('pendingPurchase');
            
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 2000);
        } else {
            showError(data.message || 'Payment failed. Please try again.');
            resetButton();
        }
    } catch (error) {
        console.error('Payment error:', error);
        showError('Payment processing failed. Please try again.');
        resetButton();
    }
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

function showSuccess(message) {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = message;
    successMessage.style.display = 'block';
}

function resetButton() {
    const payBtn = document.getElementById('payBtn');
    payBtn.disabled = false;
    payBtn.innerHTML = '<span class="btn-text">Pay Now</span>';
}