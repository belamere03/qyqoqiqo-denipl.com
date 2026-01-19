// Main Application Logic
(function() {
    'use strict';

    let currentPage = 'overview';
    let draggedElement = null;

    // Initialize app
    document.addEventListener('DOMContentLoaded', function() {
        // Check authentication
        if (!isLoggedIn()) {
            window.location.href = 'index.html';
            return;
        }

        // Setup navigation
        setupNavigation();
        
        // Setup sidebar collapse
        setupSidebarCollapse();
        
        // Setup user menu
        setupUserMenu();
        
        // Load initial page
        loadPage('overview');
    });

    function isLoggedIn() {
        return localStorage.getItem('helmhr_user') !== null;
    }

    function getCurrentUser() {
        const userData = localStorage.getItem('helmhr_user');
        return userData ? JSON.parse(userData) : null;
    }

    function setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const page = this.getAttribute('data-page');
                loadPage(page);
            });
        });
    }

    function setupSidebarCollapse() {
        const collapseBtn = document.querySelector('.collapse-btn');
        const sidebar = document.querySelector('.sidebar');
        
        if (collapseBtn && sidebar) {
            collapseBtn.addEventListener('click', function() {
                sidebar.classList.toggle('collapsed');
            });
        }
    }

    function setupUserMenu() {
        const userBtn = document.querySelector('.user-btn');
        if (userBtn) {
            userBtn.addEventListener('click', function() {
                if (confirm('Do you want to logout?')) {
                    logout();
                }
            });
        }

        // Update user avatar
        const user = getCurrentUser();
        if (user) {
            const userAvatar = document.querySelector('.user-avatar');
            if (userAvatar) {
                userAvatar.textContent = user.name.charAt(0).toUpperCase();
            }
        }
    }

    function logout() {
        localStorage.removeItem('helmhr_user');
        window.location.href = 'index.html';
    }

    function loadPage(pageName) {
        currentPage = pageName;
        
        // Update active nav
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === pageName) {
                item.classList.add('active');
            }
        });

        // Render page content
        const pageContent = document.getElementById('pageContent');
        
        switch(pageName) {
            case 'overview':
                pageContent.innerHTML = renderOverviewPage();
                setupOverviewInteractions();
                break;
            case 'tasks':
                pageContent.innerHTML = renderTasksPage();
                setupTasksInteractions();
                break;
            case 'schedule':
                pageContent.innerHTML = renderSchedulePage();
                setupScheduleInteractions();
                break;
            case 'team':
                pageContent.innerHTML = renderTeamPage();
                break;
            case 'reports':
                pageContent.innerHTML = renderReportsPage();
                break;
            case 'settings':
                pageContent.innerHTML = renderSettingsPage();
                break;
        }
    }

    // === RENDER OVERVIEW PAGE ===
    function renderOverviewPage() {
        const kpis = DataStore.getKPIs();
        const recommendations = AIEngine.generateRecommendations();
        const tasks = DataStore.getTasks();
        const schedule = DataStore.getSchedule();
        const team = DataStore.getTeam();
        const activity = DataStore.getActivity();

        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-overview">Overview</h1>
                <p class="page-subtitle">Monitor performance and act on AI recommendations</p>
            </div>

            <!-- KPIs -->
            <div class="kpi-grid">
                <div class="kpi-card" data-testid="kpi-open-tasks">
                    <div class="kpi-header">
                        <span class="kpi-label">Open Tasks</span>
                        <div class="kpi-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 11l3 3L22 4"/>
                                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                            </svg>
                        </div>
                    </div>
                    <div class="kpi-value">${kpis.openTasks}</div>
                    <div class="kpi-change positive">
                        +${kpis.openTasksChange}%
                        <span class="kpi-change-label">from last week</span>
                    </div>
                </div>

                <div class="kpi-card" data-testid="kpi-fill-rate">
                    <div class="kpi-header">
                        <span class="kpi-label">Fill Rate</span>
                        <div class="kpi-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                        </div>
                    </div>
                    <div class="kpi-value">${kpis.fillRate}%</div>
                    <div class="kpi-change positive">
                        +${kpis.fillRateChange}%
                        <span class="kpi-change-label">from last week</span>
                    </div>
                </div>

                <div class="kpi-card" data-testid="kpi-utilization">
                    <div class="kpi-header">
                        <span class="kpi-label">Utilization</span>
                        <div class="kpi-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="1" x2="12" y2="23"/>
                                <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                            </svg>
                        </div>
                    </div>
                    <div class="kpi-value">${kpis.utilization}%</div>
                    <div class="kpi-change negative">
                        ${kpis.utilizationChange}%
                        <span class="kpi-change-label">from last week</span>
                    </div>
                </div>

                <div class="kpi-card" data-testid="kpi-conflicts">
                    <div class="kpi-header">
                        <span class="kpi-label">Conflicts</span>
                        <div class="kpi-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                                <line x1="12" y1="9" x2="12" y2="13"/>
                                <line x1="12" y1="17" x2="12.01" y2="17"/>
                            </svg>
                        </div>
                    </div>
                    <div class="kpi-value">${kpis.conflicts}</div>
                    <div class="kpi-change negative">
                        +${kpis.conflictsChange}
                        <span class="kpi-change-label">from last week</span>
                    </div>
                </div>
            </div>

            <!-- AI Recommendations -->
            <div class="ai-section" data-testid="ai-recommendations-section">
                <div class="ai-section-header">
                    <div>
                        <div class="ai-section-title">
                            <svg class="ai-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                            </svg>
                            AI Recommendations
                        </div>
                        <p class="ai-description">Suggested assignments and schedule optimizations based on availability, skills, and constraints.</p>
                    </div>
                    <button class="btn-apply-all" data-testid="apply-all-recommendations">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                        </svg>
                        Apply All
                    </button>
                </div>

                <div class="recommendation-list">
                    ${recommendations.map(rec => `
                        <div class="recommendation-item" data-rec-id="${rec.id}" data-testid="recommendation-${rec.id}">
                            <div class="rec-header">
                                <div class="rec-title">
                                    <svg class="rec-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M5 12h14M12 5l7 7-7 7"/>
                                    </svg>
                                    ${rec.title}
                                </div>
                                <div class="rec-actions">
                                    <button class="btn-apply" data-rec-id="${rec.id}" data-testid="apply-rec-${rec.id}">Apply</button>
                                    <button class="btn-dismiss" data-rec-id="${rec.id}" data-testid="dismiss-rec-${rec.id}">X</button>
                                </div>
                            </div>
                            <p class="rec-description">${rec.description}</p>
                            <div class="rec-meta">
                                <span class="rec-badge ${rec.type}">${rec.type}</span>
                                <span class="rec-confidence">${rec.confidence}% confidence</span>
                                <a class="rec-details-link">View AI calculation details ▼</a>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Bottom Grid -->
            <div class="grid-2col">
                <!-- Assignments Preview -->
                <div class="section-card">
                    <div class="section-header">
                        <h3 class="section-title">Assignments</h3>
                    </div>
                    <div class="kanban-board">
                        ${renderKanbanColumns(tasks, true)}
                    </div>
                </div>

                <!-- Schedule Preview -->
                <div class="section-card">
                    <div class="section-header">
                        <h3 class="section-title">Schedule (Week)</h3>
                        <div class="week-navigation">
                            <span class="week-range">Jan 15 - Jan 19, 2025</span>
                        </div>
                    </div>
                    ${renderScheduleCalendar(schedule)}
                </div>
            </div>

            <!-- Team & Activity -->
            <div class="grid-2col mt-4">
                <div class="section-card">
                    <div class="section-header">
                        <h3 class="section-title">Team Capacity (This Week)</h3>
                    </div>
                    ${renderTeamCapacityTable(team)}
                </div>

                <div class="section-card">
                    <div class="section-header">
                        <h3 class="section-title">Recent Activity</h3>
                    </div>
                    ${renderActivityList(activity)}
                </div>
            </div>
        `;
    }

    function setupOverviewInteractions() {
        // Apply individual recommendation
        document.querySelectorAll('.btn-apply').forEach(btn => {
            btn.addEventListener('click', function() {
                const recId = this.getAttribute('data-rec-id');
                applyRecommendation(recId);
            });
        });

        // Dismiss recommendation
        document.querySelectorAll('.btn-dismiss').forEach(btn => {
            btn.addEventListener('click', function() {
                const recId = this.getAttribute('data-rec-id');
                dismissRecommendation(recId);
            });
        });

        // Apply all recommendations
        const applyAllBtn = document.querySelector('.btn-apply-all');
        if (applyAllBtn) {
            applyAllBtn.addEventListener('click', function() {
                applyAllRecommendations();
            });
        }
    }

    function applyRecommendation(recId) {
        const recElement = document.querySelector(`[data-rec-id="${recId}"]`);
        if (recElement) {
            recElement.style.opacity = '0.5';
            setTimeout(() => {
                recElement.remove();
                DataStore.addActivity(`<strong>Applied AI recommendation:</strong> ${recId}`, 'check');
                alert('Recommendation applied successfully!');
                loadPage('overview');
            }, 300);
        }
    }

    function dismissRecommendation(recId) {
        const recElement = document.querySelector(`[data-rec-id="${recId}"]`);
        if (recElement) {
            recElement.style.transition = 'opacity 0.3s';
            recElement.style.opacity = '0';
            setTimeout(() => recElement.remove(), 300);
        }
    }

    function applyAllRecommendations() {
        if (confirm('Apply all AI recommendations?')) {
            DataStore.addActivity('<strong>Applied all AI recommendations</strong>', 'check');
            alert('All recommendations applied successfully!');
            loadPage('overview');
        }
    }

    // === RENDER TASKS PAGE ===
    function renderTasksPage() {
        const tasks = DataStore.getTasks();
        
        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-tasks">Tasks</h1>
                <p class="page-subtitle">Manage and assign tasks across your team</p>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">Task Board</h3>
                    <button class="btn-primary" data-testid="add-task-btn">+ Add Task</button>
                </div>
                <div class="kanban-board">
                    ${renderKanbanColumns(tasks, false)}
                </div>
            </div>
        `;
    }

    function renderKanbanColumns(tasks, compact = false) {
        const todoTasks = tasks.filter(t => t.status === 'todo');
        const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
        const blockedTasks = tasks.filter(t => t.status === 'blocked');

        return `
            <div class="kanban-column todo" data-status="todo" data-testid="kanban-todo">
                <div class="kanban-header">
                    <span class="kanban-title">To Do</span>
                    <span class="kanban-count">${todoTasks.length}</span>
                </div>
                ${todoTasks.slice(0, compact ? 2 : 10).map(task => renderTaskCard(task)).join('')}
            </div>

            <div class="kanban-column in-progress" data-status="in-progress" data-testid="kanban-in-progress">
                <div class="kanban-header">
                    <span class="kanban-title">In Progress</span>
                    <span class="kanban-count">${inProgressTasks.length}</span>
                </div>
                ${inProgressTasks.slice(0, compact ? 2 : 10).map(task => renderTaskCard(task)).join('')}
            </div>

            <div class="kanban-column blocked" data-status="blocked" data-testid="kanban-blocked">
                <div class="kanban-header">
                    <span class="kanban-title">Blocked</span>
                    <span class="kanban-count">${blockedTasks.length}</span>
                </div>
                ${blockedTasks.slice(0, compact ? 2 : 10).map(task => renderTaskCard(task)).join('')}
            </div>
        `;
    }

    function renderTaskCard(task) {
        return `
            <div class="task-card" draggable="true" data-task-id="${task.id}" data-testid="task-${task.id}">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">Due ${task.dueDate} • ${task.department}</div>
                <div class="task-assignees">
                    ${task.assignees.map((assignee, idx) => `
                        <div class="assignee-avatar" title="${assignee}">${assignee.charAt(0)}</div>
                    `).join('')}
                </div>
                <span class="task-priority ${task.priority}">${task.priority}</span>
            </div>
        `;
    }

    function setupTasksInteractions() {
        setupDragAndDrop();
        
        const addTaskBtn = document.querySelector('[data-testid="add-task-btn"]');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', function() {
                alert('Add task functionality - would open modal');
            });
        }
    }

    function setupDragAndDrop() {
        const taskCards = document.querySelectorAll('.task-card');
        const columns = document.querySelectorAll('.kanban-column');

        taskCards.forEach(card => {
            card.addEventListener('dragstart', handleDragStart);
            card.addEventListener('dragend', handleDragEnd);
        });

        columns.forEach(column => {
            column.addEventListener('dragover', handleDragOver);
            column.addEventListener('drop', handleDrop);
        });
    }

    function handleDragStart(e) {
        draggedElement = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
    }

    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }

        if (draggedElement && this.classList.contains('kanban-column')) {
            const newStatus = this.getAttribute('data-status');
            const taskId = draggedElement.getAttribute('data-task-id');
            
            // Update task status
            DataStore.updateTask(taskId, { status: newStatus });
            DataStore.addActivity(`<strong>Task moved:</strong> ${draggedElement.querySelector('.task-title').textContent} to ${newStatus}`, 'info');
            
            // Re-render
            loadPage(currentPage);
        }

        return false;
    }

    // === RENDER SCHEDULE PAGE ===
    function renderSchedulePage() {
        const schedule = DataStore.getSchedule();
        
        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-schedule">Schedule</h1>
                <p class="page-subtitle">View and manage team schedules</p>
            </div>

            <div class="section-card">
                <div class="schedule-header">
                    <h3 class="section-title">Week View</h3>
                    <div class="week-navigation">
                        <button class="week-nav-btn" data-testid="prev-week">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="15 18 9 12 15 6"/>
                            </svg>
                        </button>
                        <span class="week-range">Jan 15 - Jan 19, 2025</span>
                        <button class="week-nav-btn" data-testid="next-week">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="9 18 15 12 9 6"/>
                            </svg>
                        </button>
                    </div>
                </div>
                ${renderScheduleCalendar(schedule)}
            </div>
        `;
    }

    function renderScheduleCalendar(schedule) {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        
        return `
            <div class="calendar-grid">
                <div class="calendar-cell header">Team Member</div>
                ${days.map(day => `<div class="calendar-cell header">${day}</div>`).join('')}
                
                ${days.map(day => {
                    const dayEvents = schedule.filter(s => s.day === day);
                    return `
                        <div class="calendar-cell">
                            <div class="day-label">${day}</div>
                        </div>
                        <div class="calendar-cell" data-testid="schedule-${day.toLowerCase()}">
                            ${dayEvents.map(event => `
                                <div class="schedule-event ${event.title.toLowerCase().replace(/\s+/g, '-')}" data-testid="event-${event.id}">
                                    ${event.title}
                                </div>
                            `).join('')}
                            <button class="add-event-btn" data-day="${day}" data-testid="add-event-${day}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="12" y1="5" x2="12" y2="19"/>
                                    <line x1="5" y1="12" x2="19" y2="12"/>
                                </svg>
                                Add Event
                            </button>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function setupScheduleInteractions() {
        document.querySelectorAll('.add-event-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const day = this.getAttribute('data-day');
                alert(`Add event for ${day} - would open modal`);
            });
        });
    }

    // === RENDER TEAM PAGE ===
    function renderTeamPage() {
        const team = DataStore.getTeam();
        
        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-team">Team</h1>
                <p class="page-subtitle">Manage team members and capacity</p>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">Team Capacity Overview</h3>
                </div>
                ${renderTeamCapacityTable(team)}
            </div>

            <div class="section-card mt-4">
                <div class="section-header">
                    <h3 class="section-title">Team Members</h3>
                </div>
                <div class="kpi-grid">
                    ${team.map(member => `
                        <div class="kpi-card" data-testid="team-member-${member.id}">
                            <div class="kpi-header">
                                <span class="kpi-label">${member.name}</span>
                                <div class="user-avatar">${member.name.charAt(0)}</div>
                            </div>
                            <div style="font-size: 14px; color: var(--text-medium); margin-bottom: 8px;">${member.role}</div>
                            <div style="font-size: 12px; color: var(--text-light);">
                                <strong>Skills:</strong> ${member.skills.join(', ')}
                            </div>
                            <div style="margin-top: 12px;">
                                <div style="font-size: 12px; color: var(--text-light); margin-bottom: 4px;">
                                    Utilization: ${Math.round((member.currentLoad / member.maxCapacity) * 100)}%
                                </div>
                                <div style="height: 6px; background: var(--bg-light); border-radius: 3px; overflow: hidden;">
                                    <div style="height: 100%; width: ${(member.currentLoad / member.maxCapacity) * 100}%; background: var(--accent-teal);"></div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function renderTeamCapacityTable(team) {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        
        return `
            <table class="capacity-table">
                <thead>
                    <tr>
                        <th>Team Member</th>
                        ${days.map(day => `<th>${day}</th>`).join('')}
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${team.map(member => {
                        const utilization = Math.round((member.currentLoad / member.maxCapacity) * 100);
                        let status = 'ok';
                        let statusText = '✓ OK';
                        if (utilization > 95) {
                            status = 'over';
                            statusText = '+ Over';
                        } else if (utilization < 60) {
                            status = 'under';
                            statusText = '+ Under';
                        }
                        
                        return `
                            <tr data-testid="capacity-row-${member.id}">
                                <td class="team-member-name">${member.name}</td>
                                ${days.map(day => {
                                    const hours = member.availability[day];
                                    let indicator = 'available';
                                    let text = hours + 'h';
                                    if (hours >= 8) {
                                        indicator = 'busy';
                                    } else if (hours >= 10) {
                                        indicator = 'overloaded';
                                    } else if (hours === 0) {
                                        indicator = 'unavailable';
                                        text = '—';
                                    }
                                    return `
                                        <td class="capacity-cell">
                                            <span class="capacity-indicator ${indicator}">${text}</span>
                                        </td>
                                    `;
                                }).join('')}
                                <td>
                                    <span class="status-badge ${status}">${statusText}</span>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    function renderActivityList(activity) {
        return `
            <div class="activity-list">
                ${activity.map(item => `
                    <div class="activity-item" data-testid="activity-${item.id}">
                        <div class="activity-icon">
                            ${getActivityIcon(item.icon)}
                        </div>
                        <div class="activity-content">
                            <div class="activity-text">${item.text}</div>
                            <div class="activity-time">${item.timestamp}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function getActivityIcon(iconType) {
        const icons = {
            user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
            check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
            alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
            calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
            info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
        };
        return icons[iconType] || icons.info;
    }

    // === RENDER REPORTS PAGE ===
    function renderReportsPage() {
        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-reports">Reports</h1>
                <p class="page-subtitle">Analyze team performance and productivity</p>
            </div>

            <div class="section-card">
                <div class="text-center" style="padding: 60px 20px;">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin: 0 auto 20px; color: var(--text-light);">
                        <line x1="12" y1="20" x2="12" y2="10"/>
                        <line x1="18" y1="20" x2="18" y2="4"/>
                        <line x1="6" y1="20" x2="6" y2="16"/>
                    </svg>
                    <h3 style="font-size: 20px; margin-bottom: 12px;">Reports Dashboard</h3>
                    <p style="color: var(--text-light); margin-bottom: 24px;">View detailed analytics and export reports</p>
                    <button class="btn-primary">Generate Report</button>
                </div>
            </div>
        `;
    }

    // === RENDER SETTINGS PAGE ===
    function renderSettingsPage() {
        const user = getCurrentUser();
        
        return `
            <div class="page-header">
                <h1 class="page-title" data-testid="page-title-settings">Settings</h1>
                <p class="page-subtitle">Manage your account and preferences</p>
            </div>

            <div class="section-card">
                <h3 class="section-title mb-3">Account Information</h3>
                <div style="margin-bottom: 20px;">
                    <div style="font-size: 14px; color: var(--text-medium); margin-bottom: 4px;">Email</div>
                    <div style="font-size: 16px; font-weight: 600;">${user ? user.email : 'Not logged in'}</div>
                </div>
                <div style="margin-bottom: 20px;">
                    <div style="font-size: 14px; color: var(--text-medium); margin-bottom: 4px;">Name</div>
                    <div style="font-size: 16px; font-weight: 600;">${user ? user.name : 'Not logged in'}</div>
                </div>
                <button class="btn-primary" onclick="alert('Edit profile functionality')">Edit Profile</button>
            </div>

            <div class="section-card mt-4">
                <h3 class="section-title mb-3">Preferences</h3>
                <div style="display: flex; flex-direction: column; gap: 16px;">
                    <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                        <input type="checkbox" checked>
                        <span>Email notifications for new assignments</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                        <input type="checkbox" checked>
                        <span>Enable AI recommendations</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 12px; cursor: pointer;">
                        <input type="checkbox">
                        <span>Show conflict warnings</span>
                    </label>
                </div>
            </div>

            <div class="section-card mt-4">
                <h3 class="section-title mb-3">Danger Zone</h3>
                <button style="padding: 12px 24px; background: var(--accent-red); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;" onclick="if(confirm('Are you sure?')) { localStorage.clear(); window.location.href = 'index.html'; }">
                    Clear All Data
                </button>
            </div>
        `;
    }

})();
