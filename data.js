// Data Management Module
const DataStore = (function() {
    'use strict';

    const STORAGE_KEY = 'helmhr_data';

    // Initialize default data
    const defaultData = {
        tasks: [
            {
                id: 't1',
                title: 'Prepare payroll variance report',
                description: 'Analyze Q4 payroll discrepancies',
                status: 'todo',
                priority: 'high',
                assignees: ['Avery Chen', 'Sarah Mitchell'],
                dueDate: 'Thu',
                department: 'Finance',
                skills: ['finance', 'reporting'],
                estimatedHours: 8
            },
            {
                id: 't2',
                title: 'Client onboarding session',
                description: 'Onboard new client: TechCorp',
                status: 'todo',
                priority: 'medium',
                assignees: ['John Kim'],
                dueDate: 'Tue',
                department: 'Sales',
                skills: ['onboarding', 'client management'],
                estimatedHours: 4
            },
            {
                id: 't3',
                title: 'System migration phase 2',
                description: 'Migrate legacy HR data to new system',
                status: 'in-progress',
                priority: 'high',
                assignees: ['Lisa Martinez', 'Alex Davis', 'Avery Chen'],
                dueDate: 'Fri',
                department: 'IT',
                skills: ['IT', 'data migration'],
                estimatedHours: 16
            },
            {
                id: 't4',
                title: 'Employee satisfaction survey',
                description: 'Conduct quarterly employee survey',
                status: 'in-progress',
                priority: 'low',
                assignees: ['Sarah Mitchell'],
                dueDate: 'Mon',
                department: 'HR',
                skills: ['HR', 'surveys'],
                estimatedHours: 6
            },
            {
                id: 't5',
                title: 'Q4 budget review meeting',
                description: 'Review and approve Q4 budget allocations',
                status: 'blocked',
                priority: 'high',
                assignees: ['John Kim'],
                dueDate: 'Tue',
                department: 'Finance',
                skills: ['finance', 'budgeting'],
                estimatedHours: 4,
                blockReason: 'Waiting for finance data'
            }
        ],
        team: [
            {
                id: 'tm1',
                name: 'Avery Chen',
                email: 'avery.chen@helmhr.com',
                role: 'Senior Manager',
                skills: ['finance', 'onboarding', 'IT', 'leadership'],
                availability: {
                    Mon: 8,
                    Tue: 8,
                    Wed: 8,
                    Thu: 8,
                    Fri: 4
                },
                currentLoad: 28,
                maxCapacity: 40
            },
            {
                id: 'tm2',
                name: 'Sarah Mitchell',
                email: 'sarah.mitchell@helmhr.com',
                role: 'HR Specialist',
                skills: ['HR', 'surveys', 'finance', 'reporting'],
                availability: {
                    Mon: 8,
                    Tue: 8,
                    Wed: 2,
                    Thu: 8,
                    Fri: 8
                },
                currentLoad: 26,
                maxCapacity: 40
            },
            {
                id: 'tm3',
                name: 'John Kim',
                email: 'john.kim@helmhr.com',
                role: 'Operations Lead',
                skills: ['budgeting', 'client management', 'finance'],
                availability: {
                    Mon: 10,
                    Tue: 8,
                    Wed: 8,
                    Thu: 8,
                    Fri: 10
                },
                currentLoad: 38,
                maxCapacity: 40
            },
            {
                id: 'tm4',
                name: 'Lisa Martinez',
                email: 'lisa.martinez@helmhr.com',
                role: 'IT Coordinator',
                skills: ['IT', 'data migration', 'technical support'],
                availability: {
                    Mon: 8,
                    Tue: 8,
                    Wed: 8,
                    Thu: 8,
                    Fri: 8
                },
                currentLoad: 32,
                maxCapacity: 40
            },
            {
                id: 'tm5',
                name: 'Alex Davis',
                email: 'alex.davis@helmhr.com',
                role: 'Project Manager',
                skills: ['IT', 'project management', 'coordination'],
                availability: {
                    Mon: 8,
                    Tue: 8,
                    Wed: 8,
                    Thu: 8,
                    Fri: 8
                },
                currentLoad: 32,
                maxCapacity: 40
            }
        ],
        schedule: [
            {
                id: 's1',
                title: 'Team standup',
                day: 'Mon',
                assignedTo: 'All',
                type: 'meeting'
            },
            {
                id: 's2',
                title: 'Client onboarding - AC',
                day: 'Tue',
                assignedTo: 'Avery Chen',
                type: 'task'
            },
            {
                id: 's3',
                title: 'Budget review',
                day: 'Wed',
                assignedTo: 'John Kim',
                type: 'task'
            },
            {
                id: 's4',
                title: 'Payroll prep - ADMIN',
                day: 'Thu',
                assignedTo: 'Sarah Mitchell',
                type: 'task'
            },
            {
                id: 's5',
                title: 'System migration',
                day: 'Fri',
                assignedTo: 'Lisa Martinez',
                type: 'task'
            }
        ],
        activity: [
            {
                id: 'a1',
                text: '<strong>Avery Chen</strong> assigned to "Client Onboarding"',
                timestamp: '2 minutes ago',
                icon: 'user'
            },
            {
                id: 'a2',
                text: '<strong>Sarah Mitchell</strong> completed "Employee Survey"',
                timestamp: '15 minutes ago',
                icon: 'check'
            },
            {
                id: 'a3',
                text: '<strong>Scheduling conflict</strong> detected for John Kim',
                timestamp: '1 hour ago',
                icon: 'alert'
            },
            {
                id: 'a4',
                text: '<strong>Q4 Budget Review</strong> scheduled for Wed 14:00',
                timestamp: '2 hours ago',
                icon: 'calendar'
            },
            {
                id: 'a5',
                text: '<strong>Lisa Martinez</strong> assigned to "System Migration"',
                timestamp: '3 hours ago',
                icon: 'user'
            }
        ],
        kpis: {
            openTasks: 128,
            openTasksChange: 12,
            fillRate: 92,
            fillRateChange: 3,
            utilization: 76,
            utilizationChange: -2,
            conflicts: 9,
            conflictsChange: 4
        }
    };

    // Initialize data if not exists
    function init() {
        if (!localStorage.getItem(STORAGE_KEY)) {
            save(defaultData);
        }
    }

    function load() {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : defaultData;
    }

    function save(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function getTasks() {
        return load().tasks;
    }

    function getTeam() {
        return load().team;
    }

    function getSchedule() {
        return load().schedule;
    }

    function getActivity() {
        return load().activity;
    }

    function getKPIs() {
        return load().kpis;
    }

    function updateTask(taskId, updates) {
        const data = load();
        const taskIndex = data.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            data.tasks[taskIndex] = { ...data.tasks[taskIndex], ...updates };
            save(data);
            return true;
        }
        return false;
    }

    function addActivity(text, icon = 'info') {
        const data = load();
        const newActivity = {
            id: 'a' + Date.now(),
            text: text,
            timestamp: 'Just now',
            icon: icon
        };
        data.activity.unshift(newActivity);
        if (data.activity.length > 10) {
            data.activity = data.activity.slice(0, 10);
        }
        save(data);
    }

    // Initialize on load
    init();

    return {
        load,
        save,
        getTasks,
        getTeam,
        getSchedule,
        getActivity,
        getKPIs,
        updateTask,
        addActivity
    };
})();