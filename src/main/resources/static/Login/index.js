// Material Design Login Form JavaScript
class MaterialLoginForm {
    constructor() {
        this.form = document.getElementById('loginForm');
        // NOTE: We rely on the HTML being set to id="username" (or handling it)
        this.usernameInput = document.getElementById('username') || document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.passwordToggle = document.getElementById('passwordToggle');
        this.submitButton = this.form.querySelector('.login-btn');
        this.successMessage = document.getElementById('successMessage');
        this.socialButtons = document.querySelectorAll('.social-btn');

        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordToggle();
        this.setupSocialButtons();
        this.setupRippleEffects();
    }

    bindEvents() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // FIXED: Bind events to the correct validation function (Username)
        this.usernameInput.addEventListener('blur', () => this.validateUsername());
        this.passwordInput.addEventListener('blur', () => this.validatePassword());

        // Use the input's ID for error handling
        const usernameId = this.usernameInput.id;
        this.usernameInput.addEventListener('input', () => this.clearError(usernameId));
        this.passwordInput.addEventListener('input', () => this.clearError('password'));

        // Add Material Design input interactions
        [this.usernameInput, this.passwordInput].forEach(input => {
            input.addEventListener('focus', (e) => this.handleInputFocus(e));
            input.addEventListener('blur', (e) => this.handleInputBlur(e));
        });
    }

    setupPasswordToggle() {
        this.passwordToggle.addEventListener('click', (e) => {
            this.createRipple(e, this.passwordToggle.querySelector('.toggle-ripple'));

            const type = this.passwordInput.type === 'password' ? 'text' : 'password';
            this.passwordInput.type = type;

            const icon = this.passwordToggle.querySelector('.toggle-icon');
            icon.classList.toggle('show-password', type === 'text');
        });
    }

    setupSocialButtons() {
        this.socialButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                // 1. Identify if this is the Google button using the class from your HTML
                const isGoogle = button.classList.contains('google-material');

                if (isGoogle) {
                    // 2. Add Visual Ripple Effect (Keep your existing UI effect)
                    this.createRipple(e, button.querySelector('.social-ripple'));

                    // 3. THE FIX: Redirect browser to Spring Security's OAuth Endpoint
                    // This matches the default path Spring Boot creates for Google Login
                    window.location.href = '/oauth2/authorization/google';
                }
            });
        });
    }

    setupRippleEffects() {
        // Setup ripples for inputs
        [this.usernameInput, this.passwordInput].forEach(input => {
            input.addEventListener('focus', (e) => {
                const rippleContainer = input.parentNode.querySelector('.ripple-container');
                if (rippleContainer) this.createRipple(e, rippleContainer);
            });
        });

        // Setup ripple for main button
        this.submitButton.addEventListener('click', (e) => {
            const ripple = this.submitButton.querySelector('.btn-ripple');
            if (ripple) this.createRipple(e, ripple);
        });

        // Setup checkbox ripple
        const checkbox = document.querySelector('.checkbox-wrapper');
        if (checkbox) {
            checkbox.addEventListener('click', (e) => {
                const ripple = checkbox.querySelector('.checkbox-ripple');
                if (ripple) this.createRipple(e, ripple);
            });
        }
    }

    createRipple(event, container) {
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        container.appendChild(ripple);

        // Remove ripple after animation
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    handleInputFocus(e) {
        const inputWrapper = e.target.closest('.input-wrapper');
        if (inputWrapper) inputWrapper.classList.add('focused');
    }

    handleInputBlur(e) {
        const inputWrapper = e.target.closest('.input-wrapper');
        if (inputWrapper) inputWrapper.classList.remove('focused');
    }

    // --- NEW: validateUsername function ---
    validateUsername() {
        const username = this.usernameInput.value.trim();
        const inputId = this.usernameInput.id;

        if (!username) {
            this.showError(inputId, 'Username is required');
            return false;
        }

        // Removed email regex check. This accepts simple usernames like 'final_test'.
        this.clearError(inputId);
        return true;
    }

    validatePassword() {
        const password = this.passwordInput.value;

        if (!password) {
            this.showError('password', 'Password is required');
            return false;
        }

        if (password.length < 6) {
            this.showError('password', 'Password must be at least 6 characters');
            return false;
        }

        this.clearError('password');
        return true;
    }

    showError(field, message) {
        const errorElement = document.getElementById(`${field}Error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
            const input = document.getElementById(field);
            input.style.animation = 'materialShake 0.4s ease-in-out';
            setTimeout(() => {
                input.style.animation = '';
            }, 400);
        }
    }

    clearError(field) {
        const errorElement = document.getElementById(`${field}Error`);
        if (errorElement) {
            errorElement.classList.remove('show');
            errorElement.textContent = '';
        }
    }

    // --- FINAL SUBMISSION HANDLER ---
    async handleSubmit(e) {
        e.preventDefault();

        // FIXED: Call the correct validation function
        const isUsernameValid = this.validateUsername();
        const isPasswordValid = this.validatePassword();

        if (!isUsernameValid || !isPasswordValid) {
            this.submitButton.style.animation = 'materialPulse 0.3s ease';
            setTimeout(() => {
                this.submitButton.style.animation = '';
            }, 300);
            return;
        }

        this.setLoading(true);

        try {
            // Call the backend login endpoint
            const response = await this.loginToBackend();

            if (response.ok) {
                // Success: Browser handles cookie, redirect to Home
                this.showMaterialSuccess();
                setTimeout(() => {
                    window.location.href = '../Dashboard/index.html'; // Correct static path
                }, 2500);
            } else {
                // Failure: Parse error and show it (401 Unauthorized)
                const errorData = await response.json();
                this.showError(this.usernameInput.id, errorData.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            // Network or other errors (e.g., server is down)
            this.showError(this.usernameInput.id, 'Network error. Please check connection and certificate.');
            console.error(error);
        } finally {
            this.setLoading(false);
        }
    }

    // New helper method to handle the backend login API call
    async loginToBackend() {
        const username = this.usernameInput.value.trim(); // Sends username value
        const password = this.passwordInput.value;

        return await fetch('/auth/login', {
            method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({username, password}), // Backend AuthController expects 'username' (which is the email/ID)
            credentials: 'include' // Essential for sending the JSESSIONID cookie
        });
    }

    // --- Auxiliary Methods (Keep original logic) ---

    setLoading(loading) {
        this.submitButton.classList.toggle('loading', loading);
        this.submitButton.disabled = loading;
        // Disable social buttons during login
        this.socialButtons.forEach(button => {
            button.style.pointerEvents = loading ? 'none' : 'auto';
            button.style.opacity = loading ? '0.6' : '1';
        });
    }

    showMaterialSuccess() {
        this.form.style.transform = 'translateY(-16px) scale(0.95)';
        this.form.style.opacity = '0';

        setTimeout(() => {
            this.form.style.display = 'none';
            document.querySelector('.social-login').style.display = 'none';
            document.querySelector('.signup-link').style.display = 'none';
            this.successMessage.classList.add('show');
        }, 300);
    }

    // ... (Your original helper methods like createRipple, handleSocialLogin, etc., should be here) ...
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MaterialLoginForm();
});