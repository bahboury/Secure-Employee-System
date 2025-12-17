class MaterialRegisterForm {
    constructor() {
        this.form = document.getElementById('registerForm');
        // FIX 1: Grab the actual Username input (ID: username)
        this.usernameInput = document.getElementById('username');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirmPassword');
        this.submitButton = document.getElementById('submitButton');
        this.buttonText = document.getElementById('buttonText');
        this.successMessage = document.getElementById('successMessage');

        this.init();
    }

    init() {
        this.bindEvents();
        // Removed setupPasswordToggle/setupRippleEffects for clarity 
        // to avoid conflicts with your simple HTML.
    }

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        // Bind all three inputs to their validation and clear methods
        this.setupInputValidation(this.usernameInput, 'username', this.validateUsername.bind(this));
        this.setupInputValidation(this.emailInput, 'email', this.validateEmail.bind(this));
        this.setupInputValidation(this.passwordInput, 'password', this.validatePassword.bind(this));
        if (this.confirmPasswordInput) {
            this.setupInputValidation(this.confirmPasswordInput, 'confirmPassword', this.validateConfirmPassword.bind(this));
        }
    }

    setupInputValidation(inputElement, field, validator) {
        if (inputElement) {
            inputElement.addEventListener('blur', validator);
            inputElement.addEventListener('input', () => this.clearError(field));
        }
    }

    // ---- Validation ----

    validateUsername() {
        if (!this.usernameInput) return true;
        const username = this.usernameInput.value.trim();

        if (!username) return this.showError('username', 'Username is required'), false;
        if (username.length < 3) return this.showError('username', 'At least 3 characters'), false;

        this.clearError('username');
        return true;
    }

    validateEmail() {
        if (!this.emailInput) return true;

        const email = this.emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) return this.showError('email', 'Email is required'), false;
        if (!emailRegex.test(email)) return this.showError('email', 'Enter a valid email'), false;

        this.clearError('email');
        return true;
    }

    validatePassword() {
        if (!this.passwordInput) return true;
        const password = this.passwordInput.value;

        if (!password) return this.showError('password', 'Password is required'), false;
        if (password.length < 6) return this.showError('password', 'Password must be at least 6 characters'), false;

        this.clearError('password');
        return true;
    }

    validateConfirmPassword() {
        if (!this.confirmPasswordInput || !this.passwordInput) return true;
        const password = this.passwordInput.value;
        const confirmPassword = this.confirmPasswordInput.value;

        if (!confirmPassword) return this.showError('confirmPassword', 'Confirmation required'), false;
        if (password !== confirmPassword) return this.showError('confirmPassword', 'Passwords do not match'), false;

        this.clearError('confirmPassword');
        return true;
    }

    // ---- Error Helpers ----

    showError(field, message) {
        const input = document.getElementById(field);
        const formGroup = input?.closest('.form-group') || input?.parentElement;
        const errorEl = document.getElementById(`${field}Error`) || formGroup?.querySelector('.error-message');

        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.add('show');
            errorEl.style.display = 'block';
            errorEl.style.color = 'red';
        }
        if (formGroup) {
            formGroup.classList.add('error');
        }
    }

    clearError(field) {
        const formGroup = document.querySelector(`#${field}`)?.closest('.form-group') || document.querySelector(`#${field}`)?.parentElement;
        const errorEl = document.getElementById(`${field}Error`) || formGroup?.querySelector('.error-message');

        if (errorEl) {
            errorEl.classList.remove('show');
            errorEl.textContent = '';
        }
        if (formGroup) {
            formGroup.classList.remove('error');
        }
    }

    // ---- Submit Handler ----

    async handleSubmit(e) {
        e.preventDefault();

        const valid = this.validateUsername() & this.validateEmail() & this.validatePassword() & this.validateConfirmPassword();

        if (!valid) {
            // Apply animation only on failure
            this.submitButton.style.animation = 'shake 0.5s';
            setTimeout(() => (this.submitButton.style.animation = ''), 500);
            return;
        }

        this.setLoading(true);

        try {
            const response = await this.registerToBackend();

            if (response.ok) {
                this.showSuccess();
            } else {
                let msg = 'Registration failed';
                try {
                    const err = await response.json();
                    msg = err.message || msg;
                } catch (_) {
                    msg = await response.text() || msg;
                }
                this.showError('password', msg); // Display error below password field
            }
        } catch (error) {
            this.showError('password', 'Network error. Check console.');
        } finally {
            this.setLoading(false);
        }
    }

    async registerToBackend() {
        // FIX: Now grabs all three required inputs
        const displayName = this.usernameInput.value.trim();
        const email = this.emailInput.value.trim();
        const password = this.passwordInput.value;

        const apiUrl = '/auth/register';

        // Simplified fetch logic for demonstration
        return await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // FINAL PAYLOAD: Send all three fields to match the RegisterDto
            body: JSON.stringify({
                username: displayName,
                email: email,
                password: password
            }),
            credentials: 'include'
        });
    }

    setLoading(isLoading) {
        if (!this.submitButton || !this.buttonText) return;
        this.submitButton.disabled = isLoading;
        this.buttonText.textContent = isLoading ? 'CREATING ACCOUNT...' : 'Register';
        this.submitButton.classList.toggle('loading', isLoading);
    }

    showSuccess() {
        if (!this.form || !this.successMessage) return;

        this.form.style.display = 'none';
        this.successMessage.style.display = 'flex';
        this.successMessage.classList.add('show');

        // Redirect after success animation completes
        setTimeout(() => {
            window.location.href = '../Login/index.html';
        }, 2500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MaterialRegisterForm();
});