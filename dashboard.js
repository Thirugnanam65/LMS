const defaultLessons = [
    '1. Welcome & course overview',
    '2. Environment setup',
    '3. Core concepts',
    '4. Mini project walkthrough',
];

let currentUser = null;
let purchasedCourses = [];
let currentCourse = null;
let currentProgress = 0;

document.addEventListener('DOMContentLoaded', async () => {
    const courseTitle = document.getElementById('courseTitle');
    const courseSubtitle = document.getElementById('courseSubtitle');
    const infoTitle = document.getElementById('infoTitle');
    const infoMeta = document.getElementById('infoMeta');
    const infoDescription = document.getElementById('infoDescription');
    const lessonList = document.getElementById('lessonList');
    const videoPlayer = document.getElementById('videoPlayer');
    const logoutBtn = document.getElementById('logoutBtn');
    const backToHome = document.getElementById('backToHome');
    const courseSelector = document.getElementById('courseSelector');
    const courseTabs = document.getElementById('courseTabs');
    const courseProgress = document.getElementById('courseProgress');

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

    // Load user's purchased courses
    if (currentUser.id) {
        await loadPurchasedCourses();
    }

    // Render course selector if user has multiple courses
    if (purchasedCourses.length > 1) {
        renderCourseSelector();
        courseSelector.style.display = 'block';
    }

    // Check for selected course from localStorage or use first purchased course
    const storedCourse = localStorage.getItem('selectedCourse');
    let course = null;
    
    if (storedCourse) {
        try {
            const parsedCourse = JSON.parse(storedCourse);
            // Verify user has purchased this course
            const isPurchased = purchasedCourses.some(pc => pc.id === parsedCourse.id);
            if (isPurchased) {
                course = parsedCourse;
            }
        } catch (e) {
            console.error('Error parsing stored course:', e);
        }
    }
    
    // If no valid selected course, use first purchased course
    if (!course && purchasedCourses.length > 0) {
        course = purchasedCourses[0];
        course.youtubeId = course.youtube_id; // Map database field
    }

    if (!course) {
        renderEmptyState();
    } else {
        currentCourse = course;
        loadProgress();
        populateCourseDetails();
        updateActiveTab(course.id);
    }

    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('selectedCourse');
            showNotification('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        }
    });

    backToHome.addEventListener('click', () => {
        window.location.href = '/home';
    });
});

async function loadPurchasedCourses() {
    try {
        const response = await fetch(`/api/user/${currentUser.id}/courses`);
        const data = await response.json();
        
        if (data.success) {
            purchasedCourses = data.courses;
            console.log(`Loaded ${purchasedCourses.length} purchased courses`);
        } else {
            console.error('Failed to load purchased courses:', data.message);
            showNotification('Failed to load your courses', 'error');
        }
    } catch (error) {
        console.error('Error loading purchased courses:', error);
        showNotification('Network error loading courses', 'error');
    }
}

function populateCourseDetails() {
    const courseTitle = document.getElementById('courseTitle');
    const courseSubtitle = document.getElementById('courseSubtitle');
    const infoTitle = document.getElementById('infoTitle');
    const infoMeta = document.getElementById('infoMeta');
    const infoDescription = document.getElementById('infoDescription');
    const lessonList = document.getElementById('lessonList');
    const videoPlayer = document.getElementById('videoPlayer');
    
    courseTitle.textContent = currentCourse.title;
    courseSubtitle.textContent = `Master ${currentCourse.tag.toLowerCase()} with expert-curated content and hands-on projects.`;
    infoTitle.textContent = currentCourse.title;
    infoMeta.innerHTML = `
        <span>🕰️ ${currentCourse.duration}</span>
        <span>📚 ${currentCourse.lessons} lessons</span>
        <span>🏆 ${currentCourse.level}</span>
        <span>💰 $${currentCourse.price}</span>
    `;
    infoDescription.textContent = currentCourse.description;

    const lessons = generateLessons(currentCourse);
    renderLessonList(lessonList, lessons);
    renderVideoPlayer(videoPlayer, currentCourse.youtubeId || currentCourse.youtube_id);
    updateProgressBar();
}

function generateLessons(course) {
    const baseLessons = [
        'Course Introduction & Welcome',
        'Environment Setup & Tools',
        'Fundamentals & Core Concepts',
        'Hands-on Practice Session',
        'Advanced Techniques',
        'Real-world Project Build',
        'Best Practices & Optimization',
        'Final Project & Portfolio'
    ];
    
    // Generate lessons based on course type
    const lessons = [];
    const lessonCount = Math.min(course.lessons || 8, 12);
    
    for (let i = 0; i < lessonCount; i++) {
        if (i < baseLessons.length) {
            lessons.push(`${i + 1}. ${baseLessons[i]}`);
        } else {
            lessons.push(`${i + 1}. Advanced Topic ${i - baseLessons.length + 1}`);
        }
    }
    
    return lessons;
}

function renderCourseSelector() {
    const courseTabs = document.getElementById('courseTabs');
    courseTabs.innerHTML = '';
    
    purchasedCourses.forEach(course => {
        const tab = document.createElement('button');
        tab.className = 'course-tab';
        tab.dataset.courseId = course.id;
        tab.innerHTML = `
            <span class="course-tab-emoji">${course.thumbnail}</span>
            <span>${course.title}</span>
        `;
        
        tab.addEventListener('click', () => {
            selectCourse(course);
        });
        
        courseTabs.appendChild(tab);
    });
}

function selectCourse(course) {
    currentCourse = course;
    currentCourse.youtubeId = course.youtube_id;
    localStorage.setItem('selectedCourse', JSON.stringify(course));
    loadProgress();
    populateCourseDetails();
    updateActiveTab(course.id);
    showNotification(`Switched to ${course.title}`, 'success');
}

function updateActiveTab(courseId) {
    const tabs = document.querySelectorAll('.course-tab');
    tabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.courseId === courseId);
    });
}

function loadProgress() {
    const progressKey = `progress_${currentUser.id}_${currentCourse.id}`;
    currentProgress = parseInt(localStorage.getItem(progressKey) || '0');
}

function updateProgressBar() {
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    
    if (progressFill && progressText) {
        progressFill.style.width = `${currentProgress}%`;
        progressText.textContent = `${currentProgress}% Complete`;
    }
}

function renderEmptyState() {
    const courseTitle = document.getElementById('courseTitle');
    const courseSubtitle = document.getElementById('courseSubtitle');
    const videoPlayer = document.getElementById('videoPlayer');
    const lessonList = document.getElementById('lessonList');
    
    courseTitle.textContent = 'Start Your Learning Journey';
    courseSubtitle.textContent = 'Purchase your first course to unlock premium content and start building your skills.';
    renderVideoPlaceholder(videoPlayer);
    renderLessonList(lessonList, defaultLessons);
}

function renderLessonList(ulElement, lessons) {
    ulElement.innerHTML = '';
    lessons.forEach((lesson, index) => {
        const li = document.createElement('li');
        li.textContent = lesson;
        
        // Add completion status
        const completionThreshold = (index + 1) / lessons.length * 100;
        if (currentProgress >= completionThreshold) {
            li.classList.add('completed');
        } else if (currentProgress >= (completionThreshold - (100 / lessons.length))) {
            li.classList.add('current');
        }
        
        // Add click handler to mark as completed
        li.addEventListener('click', () => {
            const newProgress = Math.max(currentProgress, completionThreshold);
            updateProgress(newProgress);
        });
        
        ulElement.appendChild(li);
    });
}

function updateProgress(newProgress) {
    currentProgress = Math.min(100, Math.max(0, newProgress));
    const progressKey = `progress_${currentUser.id}_${currentCourse.id}`;
    localStorage.setItem(progressKey, currentProgress.toString());
    
    updateProgressBar();
    
    // Re-render lessons to update completion status
    if (currentCourse) {
        const lessons = generateLessons(currentCourse);
        const lessonList = document.getElementById('lessonList');
        renderLessonList(lessonList, lessons);
    }
    
    if (currentProgress === 100) {
        showNotification('Congratulations! Course completed! 🎉', 'success');
    }
}

function renderVideoPlayer(container, youtubeId) {
    if (!youtubeId) {
        renderVideoPlaceholder(container);
        return;
    }

    container.innerHTML = `
        <iframe
            src="https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1"
            title="Course video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
        ></iframe>
    `;
}

function renderVideoPlaceholder(container) {
    container.innerHTML = `
        <div style="
            position:absolute;
            inset:0;
            display:flex;
            flex-direction:column;
            align-items:center;
            justify-content:center;
            color:#cbd5f5;
            font-family:'Inter',sans-serif;
            padding:30px;
            text-align:center;
            background:linear-gradient(135deg,rgba(15,23,42,0.95),rgba(38,70,140,0.8));
        ">
            <div style="font-size:48px;margin-bottom:20px;">🎥</div>
            <p style="font-size:22px;font-weight:700;margin-bottom:12px;color:#ffffff;">Ready to Learn?</p>
            <p style="font-size:16px;color:#cbd5e1;margin-bottom:20px;line-height:1.5;">Purchase a course to unlock expert-curated video content and start your journey.</p>
            <button onclick="window.location.href='/home'" style="
                padding:12px 24px;
                background:linear-gradient(135deg,#667eea,#764ba2);
                color:white;
                border:none;
                border-radius:12px;
                font-weight:600;
                cursor:pointer;
                transition:all 0.3s ease;
            ">Browse Courses</button>
        </div>
    `;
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
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

