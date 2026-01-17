// profile.js
document.addEventListener('DOMContentLoaded', function() {
    // Edit Profile Form
    const editProfileForm = document.getElementById('editProfileForm');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', function() {
            const formData = new FormData(editProfileForm);
            
            // Show loading
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving...';
            this.disabled = true;
            
            // Simulate API call (replace with actual API)
            setTimeout(() => {
                alert('Profile updated successfully!');
                this.innerHTML = '<i class="fas fa-check me-2"></i>Saved';
                
                // Reload after 1 second
                setTimeout(() => {
                    location.reload();
                }, 1000);
            }, 1500);
        });
    }
    
    // Change Password Form
    const changePasswordForm = document.getElementById('changePasswordForm');
    const savePasswordBtn = document.getElementById('savePasswordBtn');
    
    if (savePasswordBtn) {
        savePasswordBtn.addEventListener('click', function() {
            const currentPass = changePasswordForm.querySelector('[name="current_password"]').value;
            const newPass = changePasswordForm.querySelector('[name="new_password"]').value;
            const confirmPass = changePasswordForm.querySelector('[name="confirm_password"]').value;
            
            // Validation
            if (newPass.length < 8) {
                alert('Password must be at least 8 characters long');
                return;
            }
            
            if (newPass !== confirmPass) {
                alert('New passwords do not match');
                return;
            }
            
            // Show loading
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Changing...';
            this.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                alert('Password changed successfully!');
                $('#changePasswordModal').modal('hide');
                this.innerHTML = 'Change Password';
                this.disabled = false;
                changePasswordForm.reset();
            }, 1500);
        });
    }
    
    // Avatar Upload
    const avatarUpload = document.getElementById('avatarUpload');
    if (avatarUpload) {
        avatarUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            // Validate file type
            const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
            if (!validTypes.includes(file.type)) {
                alert('Please select a valid image file (JPG, PNG, or GIF)');
                return;
            }
            
            // Validate file size (2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert('File size must be less than 2MB');
                return;
            }
            
            // Preview image
            const reader = new FileReader();
            reader.onload = function(e) {
                const avatarPreview = document.querySelector('.avatar-preview .avatar-circle');
                avatarPreview.innerHTML = `<img src="${e.target.result}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                
                // Also update main avatar
                const mainAvatar = document.querySelector('.profile-avatar .avatar-circle');
                mainAvatar.innerHTML = `<img src="${e.target.result}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
                
                // Close modal after delay
                setTimeout(() => {
                    $('#avatarModal').modal('hide');
                    alert('Avatar updated successfully!');
                }, 1000);
            };
            reader.readAsDataURL(file);
        });
    }
    
    // Time Selector for Activity Chart
    const timeSelect = document.querySelector('.time-select');
    if (timeSelect) {
        timeSelect.addEventListener('change', function() {
            // Here you would fetch new data based on selected time period
            // For now, just show a loading message
            const chartContainer = document.querySelector('.chart-container');
            const originalHTML = chartContainer.innerHTML;
            
            chartContainer.innerHTML = `
                <div class="text-center py-5">
                    <div class="spinner-border text-primary mb-3"></div>
                    <p>Loading activity data for ${this.value}...</p>
                </div>
            `;
            
            // Simulate loading
            setTimeout(() => {
                chartContainer.innerHTML = originalHTML;
                alert(`Showing activity data for ${this.value}`);
            }, 1500);
        });
    }
    
    // Prediction Actions
    document.querySelectorAll('.btn-action[title="View Details"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.prediction-card');
            const cropName = card.querySelector('h5').textContent;
            alert(`Showing details for: ${cropName}`);
        });
    });
    
    document.querySelectorAll('.btn-action[title="Delete"]').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.prediction-card');
            const cropName = card.querySelector('h5').textContent;
            
            if (confirm(`Are you sure you want to delete the prediction for ${cropName}?`)) {
                card.style.opacity = '0.5';
                card.style.pointerEvents = 'none';
                
                // Simulate deletion
                setTimeout(() => {
                    card.remove();
                    alert('Prediction deleted successfully!');
                }, 1000);
            }
        });
    });
    
    // View All Predictions
    const viewAllBtn = document.querySelector('.btn-view-all');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', function(e) {
            e.preventDefault();
            alert('This would show all predictions in a separate page. Feature coming soon!');
        });
    }
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});