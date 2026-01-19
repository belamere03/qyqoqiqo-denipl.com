// Authentication Module
(function() {
    'use strict';

    const DEMO_USER = {
        email: 'demo@helmhr.com',
        password: 'demo123',
        name: 'Admin User'
    };

    // Initialize
    document.addEventListener('DOMContentLoaded', function() {
        // Check if already logged in
        if (isLoggedIn()) {
            window.location.href = 'dashboard.html';
            return;
        }

        // Setup form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }

        // Setup password toggle
        const togglePassword = document.querySelector('.toggle-password');
        if (togglePassword) {
            togglePassword.addEventListener('click', function() {
                const passwordInput = document.getElementById('password');
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
            });
        }
    });

    function handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Validate
        if (!email || !password) {
            showError('Please enter both email and password');
            return;
        }

        // Check credentials
        if (email === DEMO_USER.email && password === DEMO_USER.password) {
            // Demo user login
            login(DEMO_USER);
        } else if (password.length >= 6) {
            // Allow any email with 6+ char password (sign up)
            login({
                email: email,
                name: email.split('@')[0],
                password: password
            });
        } else {
            showError('Invalid credentials. Use demo@helmhr.com / demo123 or any email with 6+ char password');
        }
    }

    function login(user) {
        // Store user in localStorage
        const userData = {
            email: user.email,
            name: user.name,
            loggedInAt: new Date().toISOString()
        };
        localStorage.setItem('helmhr_user', JSON.stringify(userData));
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    }

    function isLoggedIn() {
        return localStorage.getItem('helmhr_user') !== null;
    }

    function showError(message) {
        alert(message);
    }
})();