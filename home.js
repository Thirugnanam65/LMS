let courses = [];
let filteredCourses = [];
let currentUser = null;
let currentFilter = 'all';
let searchQuery = '';

document.addEventListener('DOMContentLoaded', async () => {
    const courseGrid = document.getElementById('courseGrid');
    const homeUsername = document.getElementById('homeUsername');
    const gotoDashboard = document.getElementById('gotoDashboard');
    const searchInput = document.getElementById('searchInput');
    const filterTabs = document.getElementById('filterTabs');

    // Get current user
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        try {
            currentUser = JSON.parse(userData);
            homeUsername.textContent = currentUser.username || userData;
        } catch (e) {
            currentUser = { username: userData };
            homeUsername.textContent = userData;
        }
    } else {
        // Redirect to login if no user
        window.location.href = '/';
        return;
    }

    gotoDashboard.addEventListener('click', () => {
        window.location.href = '/dashboard';
    });

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        filterAndRenderCourses();
    });

    // Filter functionality
    filterTabs.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tab')) {
            // Remove active class from all tabs
            filterTabs.querySelectorAll('.filter-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Add active class to clicked tab
            e.target.classList.add('active');
            
            currentFilter = e.target.dataset.filter;
            filterAndRenderCourses();
        }
    });

    // Load courses from database
    await loadCourses();
    filterAndRenderCourses();
});

async function loadCourses() {
    try {
        // Show loading state
        const courseGrid = document.getElementById('courseGrid');
        courseGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px; color: #6b7280;">
                <div style="width: 40px; height: 40px; border: 3px solid #e5e7eb; border-top-color: #667eea; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
                <p style="font-size: 16px;">Loading amazing courses...</p>
            </div>
        `;
        
        const response = await fetch('/api/courses');
        const data = await response.json();
        
        if (data.success) {
            courses = data.courses.map(course => ({
                id: course.id,
                title: course.title,
                tag: course.tag,
                level: course.level,
                duration: course.duration,
                price: course.price,
                lessons: course.lessons,
                youtubeId: course.youtube_id,
                thumbnail: course.thumbnail,
                description: course.description
            }));
            
            // Sort courses by price (premium courses first, then by popularity)
            courses.sort((a, b) => {
                if (a.price !== b.price) return b.price - a.price;
                return b.lessons - a.lessons;
            });
        } else {
            console.error('Failed to load courses:', data.message);
            showNotification('Failed to load courses. Please refresh the page.', 'error');
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showNotification('Network error loading courses. Please check your connection.', 'error');
    }
}

function filterAndRenderCourses() {
    // Filter courses based on current filter and search query
    filteredCourses = courses.filter(course => {
        const matchesFilter = currentFilter === 'all' || course.tag === currentFilter;
        const matchesSearch = searchQuery === '' || 
            course.title.toLowerCase().includes(searchQuery) ||
            course.description.toLowerCase().includes(searchQuery) ||
            course.tag.toLowerCase().includes(searchQuery) ||
            course.level.toLowerCase().includes(searchQuery);
        
        return matchesFilter && matchesSearch;
    });
    
    renderCourses();
}

function renderCourses() {
    const courseGrid = document.getElementById('courseGrid');
    courseGrid.innerHTML = '';
    
    if (filteredCourses.length === 0) {
        courseGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: #6b7280;">
                <div style="font-size: 48px; margin-bottom: 16px;">🔍</div>
                <h3 style="font-size: 18px; margin-bottom: 8px; color: #374151;">No courses found</h3>
                <p>Try adjusting your search or filter criteria</p>
            </div>
        `;
        return;
    }
    
    filteredCourses.forEach((course, index) => {
        const card = document.createElement('article');
        card.className = 'course-card';
        card.dataset.courseId = course.id;
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="course-tag">${course.tag}</div>
            <div class="course-title">${course.title}</div>
            <div class="course-description">${course.description}</div>
            <div class="course-meta">
                <span class="course-price">$${course.price}</span>
                <span class="course-lessons">${course.lessons} lessons</span>
            </div>
            <div class="course-footer">
                <button class="course-buy-btn">
                    <span class="btn-icon">${course.thumbnail}</span>
                    <span>Enroll Now</span>
                </button>
                <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
                    <span class="course-level">${course.level}</span>
                    <span class="course-duration">${course.duration}</span>
                </div>
            </div>
        `;

        card.querySelector('.course-buy-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            handlePurchase(course);
        });

        card.addEventListener('click', (event) => {
            if (event.target.closest('.course-buy-btn')) return;
            handlePurchase(course);
        });

        courseGrid.appendChild(card);
    });
}

async function handlePurchase(course) {
    if (!currentUser || !currentUser.id) {
        showNotification('Please log in to purchase courses', 'error');
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);
        return;
    }
    
    // Add loading state to button
    const button = event.target.closest('.course-buy-btn');
    const originalText = button.innerHTML;
    button.innerHTML = '<span class="btn-icon">⏳</span><span>Processing...</span>';
    button.disabled = true;
    
    try {
        const response = await fetch('/api/purchase', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: currentUser.id,
                courseId: course.id
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            if (data.redirect === '/dashboard') {
                // Already purchased
                localStorage.setItem('selectedCourse', JSON.stringify(course));
                button.innerHTML = '<span class="btn-icon">✅</span><span>Already Enrolled!</span>';
                showNotification('Course already purchased! Redirecting to dashboard...', 'success');
                
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1500);
            } else {
                // Redirect to payment
                localStorage.setItem('pendingPurchase', JSON.stringify(course));
                showNotification('Redirecting to payment...', 'info');
                
                setTimeout(() => {
                    window.location.href = '/payment?courseId=' + course.id;
                }, 1000);
            }
        } else {
            button.innerHTML = originalText;
            button.disabled = false;
            showNotification('Error: ' + data.message, 'error');
        }
    } catch (error) {
        console.error('Purchase error:', error);
        button.innerHTML = originalText;
        button.disabled = false;
        showNotification('Network error. Please try again.', 'error');
    }
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 20px;
        border-radius: 12px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 4000);
}

// Add CSS for notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

