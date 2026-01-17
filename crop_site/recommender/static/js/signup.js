// Signup Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Password visibility toggle
    const togglePasswordButtons = document.querySelectorAll('.toggle-password');
    
    togglePasswordButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const passwordInput = document.getElementById(targetId);
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                this.setAttribute('title', 'Hide password');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                this.setAttribute('title', 'Show password');
            }
        });
    });
    
    // Password validation
    const passwordInput = document.getElementById('id_password1');
    const passwordRequirements = document.querySelectorAll('.requirement');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            
            // Check length
            const lengthRequirement = document.querySelector('[data-requirement="length"]');
            if (password.length >= 8) {
                markRequirementValid(lengthRequirement);
            } else {
                markRequirementInvalid(lengthRequirement);
            }
            
            // Check if not common (simple check)
            const commonRequirement = document.querySelector('[data-requirement="not-common"]');
            const commonPasswords = ['password', '12345678', 'qwerty', 'admin', 'letmein'];
            if (!commonPasswords.includes(password.toLowerCase())) {
                markRequirementValid(commonRequirement);
            } else {
                markRequirementInvalid(commonRequirement);
            }
            
            // Check if not entirely numeric
            const numericRequirement = document.querySelector('[data-requirement="not-numeric"]');
            if (!/^\d+$/.test(password)) {
                markRequirementValid(numericRequirement);
            } else {
                markRequirementInvalid(numericRequirement);
            }
        });
    }
    
    function markRequirementValid(element) {
        const icon = element.querySelector('i');
        icon.classList.remove('text-danger');
        icon.classList.add('text-success');
        icon.classList.remove('fa-circle');
        icon.classList.add('fa-check-circle');
    }
    
    function markRequirementInvalid(element) {
        const icon = element.querySelector('i');
        icon.classList.remove('text-success');
        icon.classList.add('text-danger');
        icon.classList.remove('fa-check-circle');
        icon.classList.add('fa-circle');
    }
    
    // Password match validation
    const password1Input = document.getElementById('id_password1');
    const password2Input = document.getElementById('id_password2');
    
    if (password2Input && password1Input) {
        password2Input.addEventListener('input', function() {
            if (this.value !== password1Input.value) {
                this.classList.add('is-invalid');
                this.nextElementSibling?.classList.add('is-invalid');
            } else {
                this.classList.remove('is-invalid');
                this.nextElementSibling?.classList.remove('is-invalid');
            }
        });
    }
    
    // Form validation
    const signupForm = document.getElementById('signupForm');
    const termsCheckbox = document.getElementById('terms');
    const signupBtn = document.getElementById('signupBtn');
    
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            let isValid = true;
            
            // Clear previous errors
            const previousErrors = this.querySelectorAll('.is-invalid');
            previousErrors.forEach(el => {
                el.classList.remove('is-invalid');
                const feedback = el.nextElementSibling;
                if (feedback && feedback.classList.contains('invalid-feedback')) {
                    feedback.style.display = 'none';
                }
            });
            
            // Validate username
            const usernameInput = this.querySelector('#id_username');
            if (!usernameInput.value.trim()) {
                showError(usernameInput, 'Username is required');
                isValid = false;
            } else if (usernameInput.value.length > 150) {
                showError(usernameInput, 'Username must be 150 characters or fewer');
                isValid = false;
            }
            
            // Validate password
            if (!password1Input.value.trim()) {
                showError(password1Input, 'Password is required');
                isValid = false;
            } else if (password1Input.value.length < 8) {
                showError(password1Input, 'Password must be at least 8 characters');
                isValid = false;
            }
            
            // Validate password confirmation
            if (!password2Input.value.trim()) {
                showError(password2Input, 'Please confirm your password');
                isValid = false;
            } else if (password1Input.value !== password2Input.value) {
                showError(password2Input, 'Passwords do not match');
                isValid = false;
            }
            
            // Validate terms
            if (!termsCheckbox.checked) {
                document.getElementById('termsError').style.display = 'block';
                isValid = false;
            } else {
                document.getElementById('termsError').style.display = 'none';
            }
            
            if (!isValid) {
                e.preventDefault();
                
                // Scroll to first error
                const firstError = this.querySelector('.is-invalid');
                if (firstError) {
                    firstError.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                }
            } else {
                // Add loading state
                if (signupBtn) {
                    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
                    signupBtn.disabled = true;
                }
            }
        });
    }
    
    // Show error function
    function showError(input, message) {
        input.classList.add('is-invalid');
        
        // Create error message if it doesn't exist
        let errorDiv = input.nextElementSibling;
        if (!errorDiv || !errorDiv.classList.contains('invalid-feedback')) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            input.parentNode.insertBefore(errorDiv, input.nextSibling);
        }
        
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
    
    // Auto-hide alerts after 5 seconds
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });
    
    // Real-time username availability check (optional)
    const usernameInput = document.getElementById('id_username');
    let usernameTimeout;
    
    if (usernameInput) {
        usernameInput.addEventListener('input', function() {
            clearTimeout(usernameTimeout);
            
            usernameTimeout = setTimeout(() => {
                const username = this.value.trim();
                if (username.length >= 3) {
                    // You could implement AJAX call to check username availability here
                    console.log('Checking username:', username);
                }
            }, 500);
        });
    }
});