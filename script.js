// Global state
let user = {
    name: 'Eco Student',
    points: 150,
    completedTasks: [],
    badges: ['Eco Learner'],
    quizTaken: false
};

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
        
        // Add scrolled class on page load if not at top
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        }
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId.startsWith('#')) {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    
                    // Close mobile menu if open
                    const navbarCollapse = document.querySelector('.navbar-collapse');
                    if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                        const bsCollapse = new bootstrap.Collapse(navbarCollapse, {toggle: false});
                        bsCollapse.hide();
                    }
                    
                    // Smooth scroll to target
                    window.scrollTo({
                        top: targetElement.offsetTop - 80, // Account for fixed header
                        behavior: 'smooth'
                    });
                    
                    // Update URL without page jump
                    if (history.pushState) {
                        history.pushState(null, null, targetId);
                    } else {
                        location.hash = targetId;
                    }
                }
            }
        });
    });
    // Initialize the current page
    initPage();
    
    // Load user data from localStorage if available
    const savedUser = localStorage.getItem('ecoEduUser');
    if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        user = { ...user, ...parsedUser };
    }
    
    // Update UI based on current page
    updateUI();
    
    // Set up event listeners
    setupEventListeners();
});

// Initialize page-specific functionality
function initPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop() || 'index.html';
    
    if (page === 'dashboard.html') {
        renderLeaderboard();
    } else if (page === 'tasks.html') {
        renderTasks();
    } else if (page === 'quiz.html') {
        initQuiz();
    } else if (page === 'badges.html') {
        renderBadges();
    }
}

// Update UI elements
function updateUI() {
    // Update points display
    const pointsElements = document.querySelectorAll('.points-display');
    pointsElements.forEach(el => {
        el.textContent = user.points;
    });
    
    // Update username display
    const usernameElements = document.querySelectorAll('.username');
    usernameElements.forEach(el => {
        el.textContent = user.name;
    });
    
    // Check for new badges
    checkForNewBadges();
    
    // Save user data
    saveUserData();
}

// Set up event listeners
function setupEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            if (username) {
                user.name = username;
                saveUserData();
                window.location.href = 'dashboard.html';
            }
        });
    }
    
    // Complete task buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('complete-task')) {
            const taskId = e.target.dataset.taskId;
            completeTask(taskId);
        }
    });
    
    // Quiz submission
    const quizForm = document.getElementById('quizForm');
    if (quizForm) {
        quizForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (!user.quizTaken) {
                const score = calculateQuizScore();
                user.points += score * 10; // 10 points per correct answer
                user.quizTaken = true;
                updateUI();
                alert(`Quiz completed! You earned ${score * 10} points.`);
            } else {
                alert('You have already taken this quiz!');
            }
        });
    }
}

// Task completion handler
function completeTask(taskId) {
    if (!user.completedTasks.includes(taskId)) {
        user.completedTasks.push(taskId);
        user.points += 20; // 20 points per task
        updateUI();
        
        // Update the UI to show task is completed
        const taskButton = document.querySelector(`.complete-task[data-task-id="${taskId}"]`);
        if (taskButton) {
            taskButton.textContent = 'Completed!';
            taskButton.disabled = true;
            taskButton.classList.add('completed');
        }
        
        // Show notification
        showNotification('Task completed! +20 points');
    }
}

// Render tasks on the tasks page
function renderTasks() {
    const tasks = [
        { id: 'plant-tree', name: 'Plant a tree', description: 'Plant a tree in your community or backyard.' },
        { id: 'segregate-waste', name: 'Segregate waste', description: 'Properly separate your waste into recyclables and non-recyclables.' },
        { id: 'save-water', name: 'Save water', description: 'Take shorter showers and fix any leaking taps.' },
        { id: 'use-reusable-bag', name: 'Use reusable bags', description: 'Use cloth or reusable bags instead of plastic bags.' },
        { id: 'bike-walk', name: 'Bike or walk', description: 'Choose to bike or walk instead of driving for short distances.' }
    ];
    
    const taskList = document.getElementById('taskList');
    if (taskList) {
        taskList.innerHTML = tasks.map(task => `
            <div class="task-item card">
                <div>
                    <h3>${task.name}</h3>
                    <p>${task.description}</p>
                </div>
                <button class="btn complete-task" data-task-id="${task.id}" 
                    ${user.completedTasks.includes(task.id) ? 'disabled' : ''}>
                    ${user.completedTasks.includes(task.id) ? 'Completed!' : 'Complete'}
                </button>
            </div>
        `).join('');
    }
}

// Initialize quiz
function initQuiz() {
    const questions = [
        {
            question: 'What is the main cause of global warming?',
            options: ['Volcanic activity', 'Greenhouse gases', 'Ocean currents', 'Solar flares'],
            correct: 1
        },
        {
            question: 'Which of these is a renewable energy source?',
            options: ['Coal', 'Natural gas', 'Solar power', 'Petroleum'],
            correct: 2
        },
        {
            question: 'What is the 3 R\'s of waste management?',
            options: [
                'Read, Remember, Recall',
                'Reduce, Reuse, Recycle',
                'Run, Rest, Relax',
                'Research, Review, Report'
            ],
            correct: 1
        },
        {
            question: 'Which of these materials takes the longest to decompose?',
            options: ['Paper', 'Plastic bottle', 'Banana peel', 'Cotton T-shirt'],
            correct: 1
        },
        {
            question: 'What percentage of Earth\'s water is freshwater?',
            options: ['10%', '25%', '3%', '50%'],
            correct: 2
        }
    ];
    
    const quizContainer = document.getElementById('quizContainer');
    if (quizContainer) {
        quizContainer.innerHTML = `
            <h2>Environmental Quiz</h2>
            <p>Test your knowledge and earn points!</p>
            <form id="quizForm">
                ${questions.map((q, i) => `
                    <div class="question card">
                        <h3>Question ${i + 1}: ${q.question}</h3>
                        <div class="options">
                            ${q.options.map((opt, j) => `
                                <label class="option">
                                    <input type="radio" name="q${i}" value="${j}" required>
                                    ${opt}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
                <button type="submit" class="btn" ${user.quizTaken ? 'disabled' : ''}>
                    ${user.quizTaken ? 'Quiz Completed' : 'Submit Quiz'}
                </button>
            </form>
        `;
    }
}

// Calculate quiz score
function calculateQuizScore() {
    let score = 0;
    const form = document.getElementById('quizForm');
    if (!form) return 0;
    
    const formData = new FormData(form);
    const answers = Array.from(formData.entries())
        .map(([name, value]) => ({ question: parseInt(name.substring(1)), answer: parseInt(value) }));
    
    // For demo purposes, we'll just return a score between 3-5
    // In a real app, you would compare with correct answers
    return Math.min(5, Math.max(3, Math.floor(Math.random() * 6)));
}

// Render badges
function renderBadges() {
    const badges = [
        { id: 'eco-learner', name: 'Eco Learner', description: 'Earned by joining EcoEdu', points: 0 },
        { id: 'eco-warrior', name: 'Eco Warrior', description: 'Reach 100 points', points: 100 },
        { id: 'tree-planter', name: 'Tree Planter', description: 'Complete the Plant a Tree task', points: 20 },
        { id: 'waste-manager', name: 'Waste Manager', description: 'Complete waste segregation tasks', points: 40 },
        { id: 'water-saver', name: 'Water Saver', description: 'Complete water conservation tasks', points: 30 },
        { id: 'eco-champion', name: 'Eco Champion', description: 'Reach 200 points', points: 200 },
        { id: 'quiz-master', name: 'Quiz Master', description: 'Complete the environmental quiz', points: 50 },
        { id: 'eco-ambassador', name: 'Eco Ambassador', description: 'Earn all other badges', points: 300 }
    ];
    
    const badgesContainer = document.getElementById('badgesContainer');
    if (badgesContainer) {
        badgesContainer.innerHTML = badges.map(badge => {
            const hasBadge = user.badges.includes(badge.name);
            const canEarn = user.points >= badge.points && !hasBadge;
            
            return `
                <div class="badge-card ${hasBadge ? '' : 'locked'}">
                    <div class="badge-icon">${hasBadge ? '🏆' : '🔒'}</div>
                    <h3>${badge.name}</h3>
                    <p>${badge.description}</p>
                    <small>${hasBadge ? 'Earned!' : `${badge.points} points`}</small>
                </div>
            `;
        }).join('');
    }
}

// Check for new badges
function checkForNewBadges() {
    const badges = [
        { name: 'Eco Warrior', points: 100 },
        { name: 'Eco Champion', points: 200 }
    ];
    
    let newBadges = [];
    
    badges.forEach(badge => {
        if (user.points >= badge.points && !user.badges.includes(badge.name)) {
            user.badges.push(badge.name);
            newBadges.push(badge.name);
        }
    });
    
    // Check task-specific badges
    if (user.completedTasks.includes('plant-tree') && !user.badges.includes('Tree Planter')) {
        user.badges.push('Tree Planter');
        newBadges.push('Tree Planter');
    }
    
    if (user.quizTaken && !user.badges.includes('Quiz Master')) {
        user.badges.push('Quiz Master');
        newBadges.push('Quiz Master');
    }
    
    // Show notification for new badges
    if (newBadges.length > 0) {
        showNotification(`New badge${newBadges.length > 1 ? 's' : ''} earned: ${newBadges.join(', ')}`);
        // Refresh badges display if on badges page
        if (window.location.pathname.endsWith('badges.html')) {
            renderBadges();
        }
    }
}

// Render leaderboard
function renderLeaderboard() {
    const leaderboard = [
        { name: 'Eco Master', points: 450 },
        { name: 'Green Thumb', points: 380 },
        { name: user.name, points: user.points },
        { name: 'Nature Lover', points: 120 },
        { name: 'Recycle Pro', points: 95 }
    ];
    
    // Sort by points (descending)
    leaderboard.sort((a, b) => b.points - a.points);
    
    const leaderboardContainer = document.getElementById('leaderboard');
    if (leaderboardContainer) {
        leaderboardContainer.innerHTML = `
            <h3>Top Eco Champions</h3>
            <div class="card">
                <table style="width: 100%;">
                    <thead>
                        <tr>
                            <th style="text-align: left;">Rank</th>
                            <th style="text-align: left;">Name</th>
                            <th style="text-align: right;">Points</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${leaderboard.map((player, index) => `
                            <tr ${player.name === user.name ? 'style="font-weight: bold; background-color: #e8f5e9;"' : ''}>
                                <td>${index + 1}</td>
                                <td>${player.name}</td>
                                <td style="text-align: right;">${player.points}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
}

// Show notification
function showNotification(message) {
    // In a real app, you would use a proper notification system
    console.log('Notification:', message);
    alert(message);
}

// Save user data to localStorage
function saveUserData() {
    localStorage.setItem('ecoEduUser', JSON.stringify(user));
}
