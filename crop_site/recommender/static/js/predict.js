// static/js/predict.js
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('predictForm');
    const sampleBtn = document.getElementById('sampleBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    // Handle form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(form);
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Predicting...';
        submitBtn.disabled = true;
        
        try {
            // Send request to server
            const response = await fetch('/predict/', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });
            
            const result = await response.json();
            
            // Handle response
            if (result.status === 'success') {
                // Show success message with prediction
                alert(`Recommended Crop: ${result.prediction}`);
                
                // You can also update the page with the result
                const resultDiv = document.createElement('div');
                resultDiv.className = 'alert alert-success mt-3';
                resultDiv.innerHTML = `
                    <h5><i class="fas fa-check-circle me-2"></i>Prediction Complete</h5>
                    <p class="mb-0"><strong>Recommended Crop:</strong> ${result.prediction}</p>
                `;
                
                // Remove any existing result
                const existingResult = form.querySelector('.alert');
                if (existingResult) {
                    existingResult.remove();
                }
                
                form.appendChild(resultDiv);
            } else {
                // Show error message
                alert(`Error: ${result.message}`);
            }
            
        } catch (error) {
            alert('Network error. Please try again.');
            console.error('Error:', error);
        } finally {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    // Sample data button
    sampleBtn.addEventListener('click', function() {
        form.querySelector('[name="N"]').value = 90;
        form.querySelector('[name="P"]').value = 42;
        form.querySelector('[name="K"]').value = 43;
        form.querySelector('[name="temperature"]').value = 20.9;
        form.querySelector('[name="humidity"]').value = 82;
        form.querySelector('[name="ph"]').value = 6.5;
        form.querySelector('[name="rainfall"]').value = 202.9;
    });
    
    // Reset button
    resetBtn.addEventListener('click', function() {
        form.reset();
    });
    
    // Helper function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});