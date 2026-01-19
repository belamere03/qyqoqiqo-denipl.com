// AI Recommendation Engine (Mock)
const AIEngine = (function() {
    'use strict';

    // Generate AI recommendations based on tasks, team, and schedule
    function generateRecommendations() {
        const tasks = DataStore.getTasks();
        const team = DataStore.getTeam();
        const schedule = DataStore.getSchedule();

        const recommendations = [];

        // Recommendation 1: Skill-based assignment
        const onboardingTask = tasks.find(t => t.title.includes('onboarding') && t.status === 'todo');
        if (onboardingTask) {
            const bestMatch = findBestMatch(onboardingTask, team);
            if (bestMatch) {
                recommendations.push({
                    id: 'rec1',
                    type: 'assignment',
                    title: `Assign Avery Chen to Client Onboarding (Tue 10-2)`,
                    description: 'Skill match: onboarding + available window, avoids overtime',
                    taskId: onboardingTask.id,
                    assignTo: bestMatch.name,
                    confidence: 87,
                    reasoning: [
                        'Avery has onboarding skills',
                        'Available Tuesday 10am-2pm',
                        'Current load: 70% (optimal)'
                    ]
                });
            }
        }

        // Recommendation 2: Workload balancing
        const budgetTask = tasks.find(t => t.title.includes('Budget Review'));
        if (budgetTask) {
            recommendations.push({
                id: 'rec2',
                type: 'assignment',
                title: `Move 'Q4 Budget Review' to Sarah Mitchell`,
                description: 'Sarah has finance background and 6 hours free this week',
                taskId: budgetTask.id,
                assignTo: 'Sarah Mitchell',
                confidence: 78,
                reasoning: [
                    'Sarah has finance expertise',
                    '6 hours availability',
                    'Will balance team workload'
                ]
            });
        }

        // Recommendation 3: Schedule optimization
        const migrationTask = tasks.find(t => t.title.includes('Migration'));
        if (migrationTask) {
            recommendations.push({
                id: 'rec3',
                type: 'distribution',
                title: `Split 'System Migration' between Dev Team`,
                description: '3 team members with relevant skills available Thu-Fri',
                taskId: migrationTask.id,
                confidence: 88,
                reasoning: [
                    '3 team members available',
                    'All have IT skills',
                    'Can complete 2 days faster'
                ]
            });
        }

        return recommendations;
    }

    // Find best team member match for a task
    function findBestMatch(task, team) {
        let bestMatch = null;
        let bestScore = 0;

        team.forEach(member => {
            let score = 0;

            // Skill matching
            const matchingSkills = task.skills.filter(skill => 
                member.skills.some(ms => ms.toLowerCase().includes(skill.toLowerCase()))
            );
            score += matchingSkills.length * 30;

            // Availability check
            const utilization = (member.currentLoad / member.maxCapacity) * 100;
            if (utilization < 80) {
                score += 20;
            } else if (utilization < 90) {
                score += 10;
            }

            // Day availability
            if (task.dueDate && member.availability[task.dueDate] >= 4) {
                score += 15;
            }

            if (score > bestScore) {
                bestScore = score;
                bestMatch = member;
            }
        });

        return bestMatch;
    }

    // Detect scheduling conflicts
    function detectConflicts() {
        const team = DataStore.getTeam();
        const tasks = DataStore.getTasks();
        const conflicts = [];

        team.forEach(member => {
            const memberTasks = tasks.filter(t => 
                t.assignees.includes(member.name)
            );

            // Check for overallocation
            const totalHours = memberTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
            if (totalHours > member.maxCapacity) {
                conflicts.push({
                    type: 'overallocation',
                    member: member.name,
                    message: `${member.name} is overallocated by ${totalHours - member.maxCapacity} hours`,
                    severity: 'high'
                });
            }

            // Check for same-day conflicts
            const tasksByDay = {};
            memberTasks.forEach(task => {
                if (task.dueDate) {
                    if (!tasksByDay[task.dueDate]) {
                        tasksByDay[task.dueDate] = [];
                    }
                    tasksByDay[task.dueDate].push(task);
                }
            });

            Object.entries(tasksByDay).forEach(([day, dayTasks]) => {
                const dayHours = dayTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
                const available = member.availability[day] || 8;
                if (dayHours > available) {
                    conflicts.push({
                        type: 'day-conflict',
                        member: member.name,
                        day: day,
                        message: `${member.name} has ${dayHours}h scheduled on ${day} (only ${available}h available)`,
                        severity: 'medium'
                    });
                }
            });
        });

        return conflicts;
    }

    // Calculate team utilization
    function calculateUtilization() {
        const team = DataStore.getTeam();
        const totalCapacity = team.reduce((sum, m) => sum + m.maxCapacity, 0);
        const totalLoad = team.reduce((sum, m) => sum + m.currentLoad, 0);
        return Math.round((totalLoad / totalCapacity) * 100);
    }

    // Suggest optimal task distribution
    function optimizeDistribution() {
        const tasks = DataStore.getTasks();
        const team = DataStore.getTeam();
        
        const suggestions = [];
        
        // Find unassigned or poorly assigned tasks
        tasks.forEach(task => {
            if (task.status === 'blocked' || task.assignees.length === 0) {
                const bestMatch = findBestMatch(task, team);
                if (bestMatch) {
                    suggestions.push({
                        taskId: task.id,
                        taskTitle: task.title,
                        suggestedAssignee: bestMatch.name,
                        reason: 'Best skill match and availability'
                    });
                }
            }
        });

        return suggestions;
    }

    return {
        generateRecommendations,
        findBestMatch,
        detectConflicts,
        calculateUtilization,
        optimizeDistribution
    };
})();