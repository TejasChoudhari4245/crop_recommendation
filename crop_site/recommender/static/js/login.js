// login.js - Login page functionality

document.addEventListener('DOMContentLoaded', function() {
    console.log("Login JS loaded");
    
    // Initialize password visibility toggle
    initPasswordToggle();
    
    // Debug form submission
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        console.log("Form found:", loginForm);
        
        loginForm.addEventListener('submit', function(e) {
            console.log("Form submitted");
            console.log("Username:", this.querySelector('#username').value);
            console.log("Password:", this.querySelector('#password').value);
            
            // Add your form submission logic here
            // e.preventDefault(); // Uncomment to prevent default submission for AJAX
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Logging in...';
            }
        });
    }
    
    // Add form validation
    initFormValidation();
});

// Password toggle functionality
function initPasswordToggle() {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (togglePassword && passwordInput) {
        console.log("Password toggle initialized");
        
        togglePassword.addEventListener('click', function() {
            console.log("Toggle button clicked");
            
            // Toggle the type attribute
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            // Toggle the eye icon
            const icon = this.querySelector('i');
            if (type === 'text') {
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                console.log("Password shown");
            } else {
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                console.log("Password hidden");
            }
            
            // Focus back on password field
            passwordInput.focus();
        });
        
        // Also allow Alt+E shortcut to toggle password
        passwordInput.addEventListener('keydown', function(e) {
            if (e.altKey && e.key === 'e') {
                e.preventDefault();
                togglePassword.click();
            }
        });
    } else {
        console.error("Password toggle elements not found");
    }
}

// Form validation
function initFormValidation() {
    const passwordInput = document.getElementById('password');
    const usernameInput = document.getElementById('username');
    
    if (passwordInput) {
        // Show password strength
        passwordInput.addEventListener('input', function() {
            checkPasswordStrength(this.value);
        });
    }
    
    if (usernameInput) {
        // Validate username on blur
        usernameInput.addEventListener('blur', function() {
            validateUsername(this.value);
        });
    }
}

// Password strength checker
function checkPasswordStrength(password) {
    const strengthDiv = document.getElementById('passwordStrength');
    if (!strengthDiv) return;
    
    let strength = 0;
    let feedback = "";
    
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    switch(strength) {
        case 0:
        case 1:
            feedback = '<span class="text-danger">Weak</span>';
            break;
        case 2:
        case 3:
            feedback = '<span class="text-warning">Medium</span>';
            break;
        case 4:
        case 5:
            feedback = '<span class="text-success">Strong</span>';
            break;
    }
    
    strengthDiv.innerHTML = `Password strength: ${feedback}`;
}

// Username validation
function validateUsername(username) {
    const usernameError = document.getElementById('usernameError');
    if (!usernameError) return;
    
    if (username.length < 3) {
        usernameError.textContent = "Username must be at least 3 characters";
        usernameError.style.display = 'block';
        return false;
    } else {
        usernameError.style.display = 'none';
        return true;
    }
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter to submit form
    if (e.ctrlKey && e.key === 'Enter') {
        const form = document.querySelector('.login-form');
        if (form) {
            form.submit();
        }
    }
    
    // Escape to clear form
    if (e.key === 'Escape') {
        const form = document.querySelector('.login-form');
        if (form) {
            form.reset();
            const passwordInput = document.getElementById('password');
            if (passwordInput) {
                passwordInput.type = 'password';
                const toggleBtn = document.getElementById('togglePassword');
                if (toggleBtn) {
                    const icon = toggleBtn.querySelector('i');
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            }
        }
    }
});

// Add hover effects for password toggle
const toggleBtn = document.getElementById('togglePassword');
if (toggleBtn) {
    toggleBtn.addEventListener('mouseenter', function() {
        this.style.backgroundColor = '#e9ecef';
    });
    
    toggleBtn.addEventListener('mouseleave', function() {
        this.style.backgroundColor = '';
    });
}