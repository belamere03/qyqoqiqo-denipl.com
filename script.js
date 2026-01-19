// Global state management
const state = {
    currentTab: 'dashboard',
    currentWeek: new Date(),
    tasks: [],
    teamMembers: [],
    scheduledTasks: {},
    conflicts: [],
    recommendations: []
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    generateMockData();
    updateDashboard();
    generateRecommendations();
    renderTeamMembers();
    renderTasks();
    updateKPIs();
    initializeCharts();
    
    // Auto-refresh recommendations every 30 seconds
    setInterval(generateRecommendations, 30000);
    
    // Auto-update KPIs every 10 seconds
    setInterval(updateKPIs, 10000);
});

// Initialize application
function initializeApp() {
    console.log('Helm HR Ops Dashboard initialized');
    showTab('dashboard');
    updateCurrentWeek();
}

// Tab navigation
function showTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all nav buttons
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to selected nav button
    const selectedNavBtn = document.querySelector(`[data-testid="${tabName}-tab"]`);
    if (selectedNavBtn) {
        selectedNavBtn.classList.add('active');
    }
    
    state.currentTab = tabName;
    
    // Trigger specific tab initialization
    switch(tabName) {
        case 'scheduler':
            renderScheduler();
            break;
        case 'team':
            renderTeamMembers();
            break;
        case 'analytics':
            initializeCharts();
            break;
    }
}

// Generate mock data
function generateMockData() {
    // Mock tasks
    state.tasks = [
        {
            id: 'task-1',
            title: 'Code Review - Frontend',
            description: 'Review React components for the new dashboard',
            priority: 'high',
            duration: 2,
            skills: ['React', 'JavaScript', 'UI/UX'],
            estimatedHours: 2
        },
        {
            id: 'task-2',
            title: 'Database Optimization',
            description: 'Optimize queries for better performance',
            priority: 'medium',
            duration: 4,
            skills: ['SQL', 'Database', 'Performance'],
            estimatedHours: 4
        },
        {
            id: 'task-3',
            title: 'Client Meeting Prep',
            description: 'Prepare presentation for quarterly review',
            priority: 'urgent',
            duration: 1,
            skills: ['Presentation', 'Communication'],
            estimatedHours: 1
        },
        {
            id: 'task-4',
            title: 'API Documentation',
            description: 'Update API documentation for v2.0',
            priority: 'low',
            duration: 3,
            skills: ['Documentation', 'API'],
            estimatedHours: 3
        },
        {
            id: 'task-5',
            title: 'Security Audit',
            description: 'Conduct security review of authentication system',
            priority: 'high',
            duration: 6,
            skills: ['Security', 'Authentication'],
            estimatedHours: 6
        }
    ];
    
    // Mock team members
    state.teamMembers = [
        {
            id: 'member-1',
            name: 'Sarah Johnson',
            role: 'Senior Developer',
            avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face',
            skills: ['React', 'JavaScript', 'Node.js', 'UI/UX'],
            availability: 'available',
            currentLoad: 75,
            tasksCompleted: 23,
            efficiency: 94
        },
        {
            id: 'member-2',
            name: 'Mike Chen',
            role: 'Database Specialist',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face',
            skills: ['SQL', 'Database', 'Performance', 'Python'],
            availability: 'busy',
            currentLoad: 90,
            tasksCompleted: 18,
            efficiency: 87
        },
        {
            id: 'member-3',
            name: 'Emily Rodriguez',
            role: 'Project Manager',
            avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
            skills: ['Project Management', 'Communication', 'Presentation'],
            availability: 'available',
            currentLoad: 60,
            tasksCompleted: 31,
            efficiency: 96
        },
        {
            id: 'member-4',
            name: 'David Kim',
            role: 'Security Engineer',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face',
            skills: ['Security', 'Authentication', 'Penetration Testing'],
            availability: 'away',
            currentLoad: 45,
            tasksCompleted: 15,
            efficiency: 91
        },
        {
            id: 'member-5',
            name: 'Lisa Wang',
            role: 'Technical Writer',
            avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop&crop=face',
            skills: ['Documentation', 'API', 'Technical Writing'],
            availability: 'available',
            currentLoad: 55,
            tasksCompleted: 27,
            efficiency: 89
        }
    ];
    
    // Mock conflicts
    state.conflicts = [
        {
            id: 'conflict-1',
            title: 'Double Booking - Sarah Johnson',
            description: 'Sarah is scheduled for two meetings at 2:00 PM on Tuesday',
            type: 'scheduling',
            severity: 'high'
        },
        {
            id: 'conflict-2',
            title: 'Skill Mismatch - Database Task',
            description: 'Frontend developer assigned to database optimization task',
            type: 'skills',
            severity: 'medium'
        },
        {
            id: 'conflict-3',
            title: 'Overallocation - Mike Chen',
            description: 'Mike Chen is allocated 110% capacity this week',
            type: 'capacity',
            severity: 'high'
        }
    ];
}

// AI-powered recommendations
function generateRecommendations() {
    const recommendations = [];
    
    // Analyze workload distribution
    const overloadedMembers = state.teamMembers.filter(member => member.currentLoad > 85);
    const underutilizedMembers = state.teamMembers.filter(member => member.currentLoad < 70);
    
    if (overloadedMembers.length > 0 && underutilizedMembers.length > 0) {
        recommendations.push({
            title: 'Workload Rebalancing Opportunity',
            description: `Consider redistributing tasks from ${overloadedMembers[0].name} (${overloadedMembers[0].currentLoad}% load) to ${underutilizedMembers[0].name} (${underutilizedMembers[0].currentLoad}% load)`,
            confidence: 92,
            type: 'workload'
        });
    }
    
    // Skill-based task assignment
    const unassignedTasks = state.tasks.filter(task => !isTaskAssigned(task.id));
    if (unassignedTasks.length > 0) {
        const task = unassignedTasks[0];
        const bestMatch = findBestSkillMatch(task);
        if (bestMatch) {
            recommendations.push({
                title: `Optimal Assignment for "${task.title}"`,
                description: `${bestMatch.name} has ${getSkillMatchPercentage(task, bestMatch)}% skill match and ${bestMatch.currentLoad}% current load`,
                confidence: 88,
                type: 'assignment'
            });
        }
    }
    
    // Efficiency optimization
    const lowEfficiencyMembers = state.teamMembers.filter(member => member.efficiency < 90);
    if (lowEfficiencyMembers.length > 0) {
        recommendations.push({
            title: 'Efficiency Improvement Opportunity',
            description: `${lowEfficiencyMembers[0].name} could benefit from additional training or task reassignment (current efficiency: ${lowEfficiencyMembers[0].efficiency}%)`,
            confidence: 75,
            type: 'efficiency'
        });
    }
    
    // Conflict prevention
    if (state.conflicts.length > 0) {
        recommendations.push({
            title: 'Proactive Conflict Resolution',
            description: `${state.conflicts.length} scheduling conflicts detected. Consider implementing buffer time between meetings`,
            confidence: 95,
            type: 'conflict'
        });
    }
    
    // Time-based recommendations
    const currentHour = new Date().getHours();
    if (currentHour >= 9 && currentHour <= 11) {
        recommendations.push({
            title: 'Peak Productivity Window',
            description: 'Schedule high-concentration tasks during morning hours (9-11 AM) for optimal team performance',
            confidence: 82,
            type: 'timing'
        });
    }
    
    state.recommendations = recommendations;
    renderRecommendations();
}

// Helper functions for recommendations
function isTaskAssigned(taskId) {
    return Object.values(state.scheduledTasks).some(dayTasks => 
        Object.values(dayTasks).some(timeTasks => 
            timeTasks.some(task => task.id === taskId)
        )
    );
}

function findBestSkillMatch(task) {
    let bestMatch = null;
    let bestScore = 0;
    
    state.teamMembers.forEach(member => {
        if (member.availability === 'available' && member.currentLoad < 85) {
            const skillMatch = getSkillMatchPercentage(task, member);
            const loadFactor = (100 - member.currentLoad) / 100;
            const score = skillMatch * 0.7 + loadFactor * 30;
            
            if (score > bestScore) {
                bestScore = score;
                bestMatch = member;
            }
        }
    });
    
    return bestMatch;
}

function getSkillMatchPercentage(task, member) {
    const taskSkills = task.skills || [];
    const memberSkills = member.skills || [];
    
    if (taskSkills.length === 0) return 50;
    
    const matchingSkills = taskSkills.filter(skill => 
        memberSkills.some(memberSkill => 
            memberSkill.toLowerCase().includes(skill.toLowerCase()) ||
            skill.toLowerCase().includes(memberSkill.toLowerCase())
        )
    );
    
    return Math.round((matchingSkills.length / taskSkills.length) * 100);
}

// Render recommendations
function renderRecommendations() {
    const container = document.getElementById('recommendationsList');
    if (!container) return;
    
    if (state.recommendations.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No recommendations available at this time.</p>';
        return;
    }
    
    container.innerHTML = state.recommendations.map(rec => `
        <div class="recommendation-item" data-testid="recommendation-${rec.type}">
            <div class="recommendation-title">${rec.title}</div>
            <div class="recommendation-description">${rec.description}</div>
            <span class="recommendation-confidence">Confidence: ${rec.confidence}%</span>
        </div>
    `).join('');
}

// Update KPIs with real-time simulation
function updateKPIs() {
    const activeTasks = state.tasks.length + Math.floor(Math.random() * 3) - 1;
    const teamUtilization = Math.round(state.teamMembers.reduce((sum, member) => sum + member.currentLoad, 0) / state.teamMembers.length);
    const conflicts = state.conflicts.length;
    const efficiency = Math.round(state.teamMembers.reduce((sum, member) => sum + member.efficiency, 0) / state.teamMembers.length);
    
    // Update DOM elements
    const activeTasksEl = document.getElementById('activeTasks');
    const teamUtilizationEl = document.getElementById('teamUtilization');
    const conflictsEl = document.getElementById('conflicts');
    const efficiencyEl = document.getElementById('efficiency');
    
    if (activeTasksEl) activeTasksEl.textContent = activeTasks;
    if (teamUtilizationEl) teamUtilizationEl.textContent = teamUtilization + '%';
    if (conflictsEl) conflictsEl.textContent = conflicts;
    if (efficiencyEl) efficiencyEl.textContent = efficiency + '%';
}

// Scheduler functions
function changeWeek(direction) {
    const currentWeek = new Date(state.currentWeek);
    currentWeek.setDate(currentWeek.getDate() + (direction * 7));
    state.currentWeek = currentWeek;
    updateCurrentWeek();
}

function updateCurrentWeek() {
    const weekEl = document.getElementById('currentWeek');
    if (weekEl) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        weekEl.textContent = `Week of ${state.currentWeek.toLocaleDateString('en-US', options)}`;
    }
}

function renderScheduler() {
    renderTasks();
    renderScheduledTasks();
}

// Render tasks in task pool
function renderTasks() {
    const container = document.getElementById('taskList');
    if (!container) return;
    
    container.innerHTML = state.tasks.map(task => `
        <div class="task-item" 
             draggable="true" 
             data-task-id="${task.id}"
             data-testid="task-${task.id}"
             ondragstart="dragStart(event)">
            <div class="task-title">${task.title}</div>
            <div class="task-meta">
                <span class="task-priority ${task.priority}">${task.priority}</span>
                <span>${task.duration}h</span>
            </div>
        </div>
    `).join('');
}

// Render scheduled tasks
function renderScheduledTasks() {
    // Clear existing scheduled tasks
    document.querySelectorAll('.scheduled-task').forEach(el => el.remove());
    
    // Render scheduled tasks
    Object.keys(state.scheduledTasks).forEach(day => {
        Object.keys(state.scheduledTasks[day]).forEach(time => {
            const tasks = state.scheduledTasks[day][time];
            tasks.forEach((task, index) => {
                const slot = document.querySelector(`[data-day="${day}"] [data-time="${time}"]`);
                if (slot) {
                    const taskEl = document.createElement('div');
                    taskEl.className = 'scheduled-task';
                    taskEl.draggable = true;
                    taskEl.dataset.taskId = task.id;
                    taskEl.dataset.testid = `scheduled-task-${task.id}`;
                    taskEl.innerHTML = `
                        <div style="font-weight: 600; margin-bottom: 2px;">${task.title}</div>
                        <div style="font-size: 0.7rem; opacity: 0.8;">${task.duration}h</div>
                    `;
                    taskEl.ondragstart = dragStart;
                    taskEl.style.top = `${5 + (index * 60)}px`;
                    slot.appendChild(taskEl);
                }
            });
        });
    });
}

// Drag and drop functionality
let draggedTask = null;

function dragStart(event) {
    draggedTask = {
        id: event.target.dataset.taskId,
        element: event.target
    };
    event.target.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
}

function allowDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
}

function drop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');
    
    if (!draggedTask) return;
    
    const slot = event.currentTarget;
    const day = slot.closest('.day-column').dataset.day;
    const time = slot.dataset.time;
    
    if (!day || !time) return;
    
    // Initialize nested objects if they don't exist
    if (!state.scheduledTasks[day]) {
        state.scheduledTasks[day] = {};
    }
    if (!state.scheduledTasks[day][time]) {
        state.scheduledTasks[day][time] = [];
    }
    
    // Find the task
    const task = state.tasks.find(t => t.id === draggedTask.id);
    if (!task) return;
    
    // Remove from previous location if it was scheduled
    removeTaskFromSchedule(draggedTask.id);
    
    // Add to new location
    state.scheduledTasks[day][time].push(task);
    
    // Clean up
    draggedTask.element.classList.remove('dragging');
    draggedTask = null;
    
    // Re-render
    renderScheduledTasks();
    
    // Check for conflicts
    checkForConflicts();
    
    // Show success message
    showMessage(`Task "${task.title}" scheduled for ${day} at ${time}:00`, 'success');
}

function removeTaskFromSchedule(taskId) {
    Object.keys(state.scheduledTasks).forEach(day => {
        Object.keys(state.scheduledTasks[day]).forEach(time => {
            state.scheduledTasks[day][time] = state.scheduledTasks[day][time].filter(task => task.id !== taskId);
            if (state.scheduledTasks[day][time].length === 0) {
                delete state.scheduledTasks[day][time];
            }
        });
    });
}

// Conflict detection
function checkForConflicts() {
    const newConflicts = [];
    
    // Check for time slot conflicts
    Object.keys(state.scheduledTasks).forEach(day => {
        Object.keys(state.scheduledTasks[day]).forEach(time => {
            const tasks = state.scheduledTasks[day][time];
            if (tasks.length > 1) {
                newConflicts.push({
                    id: `conflict-${Date.now()}-${day}-${time}`,
                    title: `Multiple Tasks Scheduled`,
                    description: `${tasks.length} tasks scheduled for ${day} at ${time}:00`,
                    type: 'scheduling',
                    severity: 'high'
                });
            }
        });
    });
    
    // Update conflicts
    state.conflicts = state.conflicts.filter(c => c.type !== 'scheduling').concat(newConflicts);
    updateKPIs();
}

// Team member rendering
function renderTeamMembers() {
    const container = document.getElementById('teamGrid');
    if (!container) return;
    
    container.innerHTML = state.teamMembers.map(member => `
        <div class="team-member" data-testid="team-member-${member.id}">
            <div class="member-header">
                <img src="${member.avatar}" alt="${member.name}" class="member-avatar">
                <div class="member-info">
                    <h3>${member.name}</h3>
                    <div class="member-role">${member.role}</div>
                    <span class="availability-indicator ${member.availability}"></span>
                    <span style="font-size: 0.8rem; color: #6b7280; text-transform: capitalize;">${member.availability}</span>
                </div>
            </div>
            <div class="member-stats">
                <div class="stat-item">
                    <div class="stat-value">${member.currentLoad}%</div>
                    <div class="stat-label">Current Load</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${member.tasksCompleted}</div>
                    <div class="stat-label">Tasks Done</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${member.efficiency}%</div>
                    <div class="stat-label">Efficiency</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${member.skills.length}</div>
                    <div class="stat-label">Skills</div>
                </div>
            </div>
            <div style="margin-top: 1rem; font-size: 0.8rem; color: #6b7280;">
                <strong>Skills:</strong> ${member.skills.join(', ')}
            </div>
        </div>
    `).join('');
}

// Modal functions
function showCreateTaskModal() {
    const modal = document.getElementById('createTaskModal');
    if (modal) {
        modal.classList.add('show');
    }
}

function showAssignTeamModal() {
    showMessage('Team assignment feature coming soon!', 'info');
}

function showConflictResolution() {
    const modal = document.getElementById('conflictModal');
    if (modal) {
        renderConflicts();
        modal.classList.add('show');
    }
}

function showAddMemberModal() {
    showMessage('Add team member feature coming soon!', 'info');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

// Render conflicts
function renderConflicts() {
    const container = document.getElementById('conflictList');
    if (!container) return;
    
    if (state.conflicts.length === 0) {
        container.innerHTML = '<p class="message success">No conflicts detected! 🎉</p>';
        return;
    }
    
    container.innerHTML = state.conflicts.map(conflict => `
        <div class="conflict-item" data-testid="conflict-${conflict.id}">
            <div class="conflict-title">${conflict.title}</div>
            <div class="conflict-description">${conflict.description}</div>
            <div class="conflict-actions">
                <button class="conflict-btn resolve" onclick="resolveConflict('${conflict.id}')">
                    Resolve
                </button>
                <button class="conflict-btn reassign" onclick="reassignConflict('${conflict.id}')">
                    Reassign
                </button>
            </div>
        </div>
    `).join('');
}

// Conflict resolution
function resolveConflict(conflictId) {
    state.conflicts = state.conflicts.filter(c => c.id !== conflictId);
    renderConflicts();
    updateKPIs();
    showMessage('Conflict resolved successfully!', 'success');
}

function reassignConflict(conflictId) {
    const conflict = state.conflicts.find(c => c.id === conflictId);
    if (conflict) {
        showMessage(`Reassigning tasks for: ${conflict.title}`, 'info');
        // Simulate reassignment
        setTimeout(() => {
            resolveConflict(conflictId);
        }, 1500);
    }
}

// Form handling
document.addEventListener('submit', function(event) {
    if (event.target.id === 'createTaskForm') {
        event.preventDefault();
        createNewTask();
    }
});

function createNewTask() {
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    const duration = parseInt(document.getElementById('taskDuration').value);
    
    if (!title || !duration) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }
    
    const newTask = {
        id: `task-${Date.now()}`,
        title,
        description,
        priority,
        duration,
        skills: [],
        estimatedHours: duration
    };
    
    state.tasks.push(newTask);
    renderTasks();
    closeModal('createTaskModal');
    
    // Reset form
    document.getElementById('createTaskForm').reset();
    
    showMessage(`Task "${title}" created successfully!`, 'success');
    updateKPIs();
    generateRecommendations();
}

// Message system
function showMessage(text, type = 'info') {
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    messageEl.textContent = text;
    messageEl.style.position = 'fixed';
    messageEl.style.top = '20px';
    messageEl.style.right = '20px';
    messageEl.style.zIndex = '3000';
    messageEl.style.maxWidth = '300px';
    
    document.body.appendChild(messageEl);
    
    setTimeout(() => {
        messageEl.remove();
    }, 3000);
}

// Charts initialization
function initializeCharts() {
    initializeWorkloadChart();
    initializeEfficiencyChart();
}

function initializeWorkloadChart() {
    const canvas = document.getElementById('workloadChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const data = state.teamMembers.map(member => member.currentLoad);
    const labels = state.teamMembers.map(member => member.name.split(' ')[0]);
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw bar chart
    const barWidth = canvas.width / data.length - 20;
    const maxValue = Math.max(...data);
    
    data.forEach((value, index) => {
        const barHeight = (value / maxValue) * (canvas.height - 60);
        const x = index * (barWidth + 20) + 10;
        const y = canvas.height - barHeight - 30;
        
        // Draw bar
        ctx.fillStyle = value > 85 ? '#ef4444' : value < 70 ? '#10b981' : '#4f46e5';
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw label
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(labels[index], x + barWidth / 2, canvas.height - 10);
        
        // Draw value
        ctx.fillText(`${value}%`, x + barWidth / 2, y - 5);
    });
}

function initializeEfficiencyChart() {
    const canvas = document.getElementById('efficiencyChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Mock efficiency trend data
    const data = [85, 87, 89, 91, 94, 92, 94];
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw line chart
    const stepX = canvas.width / (data.length - 1);
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue || 1;
    
    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    data.forEach((value, index) => {
        const x = index * stepX;
        const y = canvas.height - 30 - ((value - minValue) / range) * (canvas.height - 60);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
        
        // Draw point
        ctx.fillStyle = '#4f46e5';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw label
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(labels[index], x, canvas.height - 10);
    });
    
    ctx.stroke();
}

// Event listeners for drag and drop cleanup
document.addEventListener('dragend', function(event) {
    event.target.classList.remove('dragging');
    document.querySelectorAll('.drag-over').forEach(el => {
        el.classList.remove('drag-over');
    });
});

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        document.querySelectorAll('.modal.show').forEach(modal => {
            modal.classList.remove('show');
        });
    }
    
    // Tab navigation shortcuts
    if (event.ctrlKey || event.metaKey) {
        switch(event.key) {
            case '1':
                event.preventDefault();
                showTab('dashboard');
                break;
            case '2':
                event.preventDefault();
                showTab('scheduler');
                break;
            case '3':
                event.preventDefault();
                showTab('team');
                break;
            case '4':
                event.preventDefault();
                showTab('analytics');
                break;
        }
    }
});

// Responsive handling
function handleResize() {
    if (state.currentTab === 'analytics') {
        initializeCharts();
    }
}

window.addEventListener('resize', handleResize);

// Performance monitoring
function logPerformance(action) {
    console.log(`[Helm HR Ops] ${action} completed at ${new Date().toISOString()}`);
}

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showTab,
        generateRecommendations,
        createNewTask,
        resolveConflict,
        state
    };
}