document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const username = localStorage.getItem('username');
    if (username) {
        document.getElementById('user-greeting').textContent = `Hello, ${username}`;
    }

    loadDashboard();
});

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');
}

async function loadDashboard() {
    try {
        const token = getToken();
        
        // Fetch All Courses
        const coursesRes = await fetch(`${API_URL}/courses`);
        const allCourses = await coursesRes.json();

        // Fetch Enrolled Courses
        const enrolledRes = await fetch(`${API_URL}/courses/enrolled`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const enrolledCourses = await enrolledRes.json();
        
        const enrolledIds = new Set(enrolledCourses.map(c => c._id));

        renderAvailableCourses(allCourses, enrolledIds);
        renderEnrolledCourses(enrolledCourses);
    } catch (err) {
        showMessage('dashboard-message', 'Failed to load courses', true);
    }
}

function renderAvailableCourses(courses, enrolledIds) {
    const grid = document.getElementById('available-courses-grid');
    grid.innerHTML = '';

    if (courses.length === 0) {
        grid.innerHTML = '<p>No courses available at the moment.</p>';
        return;
    }

    courses.forEach(course => {
        const isEnrolled = enrolledIds.has(course._id);
        const card = document.createElement('div');
        card.className = 'course-card';
        card.innerHTML = `
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="course-meta">
                <span>👨‍🏫 ${course.instructor}</span>
                <span>👥 ${course.capacity} max</span>
            </div>
            <button 
                class="btn-primary" 
                style="${isEnrolled ? 'background: var(--success); cursor: default;' : ''}"
                ${isEnrolled ? 'disabled' : `onclick="enroll('${course._id}')"`}
            >
                ${isEnrolled ? 'Enrolled ✓' : 'Enroll Now'}
            </button>
        `;
        grid.appendChild(card);
    });
}

function renderEnrolledCourses(courses) {
    const grid = document.getElementById('enrolled-courses-grid');
    grid.innerHTML = '';

    if (courses.length === 0) {
        grid.innerHTML = '<p>You have not enrolled in any courses yet.</p>';
        return;
    }

    courses.forEach(course => {
        const card = document.createElement('div');
        card.className = 'course-card';
        card.style.borderColor = 'var(--primary)';
        card.innerHTML = `
            <h3>${course.title}</h3>
            <p>${course.description}</p>
            <div class="course-meta">
                <span>👨‍🏫 ${course.instructor}</span>
            </div>
            <button class="btn-primary" style="background: var(--danger);" onclick="unenroll('${course._id}')">
                Unenroll
            </button>
        `;
        grid.appendChild(card);
    });
}

async function enroll(courseId) {
    try {
        const res = await fetch(`${API_URL}/courses/enroll`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ courseId })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            showMessage('dashboard-message', 'Successfully enrolled in course!', false);
            loadDashboard(); // reload to update UI
        } else {
            showMessage('dashboard-message', data.message || 'Enrollment failed', true);
        }
    } catch (err) {
        showMessage('dashboard-message', 'An error occurred during enrollment', true);
    }
}

async function unenroll(courseId) {
    try {
        const res = await fetch(`${API_URL}/courses/unenroll`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ courseId })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            showMessage('dashboard-message', 'Successfully unenrolled from course!', false);
            loadDashboard(); // reload to update UI
        } else {
            showMessage('dashboard-message', data.message || 'Unenrollment failed', true);
        }
    } catch (err) {
        showMessage('dashboard-message', 'An error occurred during unenrollment', true);
    }
}
