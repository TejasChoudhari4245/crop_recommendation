// crop_analysis.js - Interactive crop analysis functionality

// Global variable to store current results
window.currentAnalysisResults = null;
const CSRF_TOKEN = getCookie('csrftoken');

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

document.addEventListener('DOMContentLoaded', function() {
    console.log("Crop Analysis JS loaded");
    
    // Initialize all components
    initFormValidation();
    initRangeSliders();
    initFormSubmission();
    initCropDatabase();
    initResultsToggle();
    initTooltips();
    initFormReset();
    initExportFunctionality();
    initSaveDraft();
});

// Initialize Bootstrap tooltips
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Range slider synchronization with number inputs
function initRangeSliders() {
    // List of input-slider pairs
    const pairs = [
        { input: 'nitrogen', slider: 'nitrogenSlider' },
        { input: 'phosphorus', slider: 'phosphorusSlider' },
        { input: 'potassium', slider: 'potassiumSlider' },
        { input: 'ph', slider: 'phSlider' },
        { input: 'rainfall', slider: 'rainfallSlider' },
        { input: 'temperature', slider: 'temperatureSlider' },
        { input: 'humidity', slider: 'humiditySlider' }
    ];
    
    pairs.forEach(pair => {
        const input = document.getElementById(pair.input);
        const slider = document.getElementById(pair.slider);
        
        if (input && slider) {
            // Initialize values
            if (!input.value) {
                const midValue = (parseFloat(slider.max) + parseFloat(slider.min)) / 2;
                input.value = midValue;
                slider.value = midValue;
            } else {
                slider.value = input.value;
            }
            
            // Sync slider with input
            input.addEventListener('input', function() {
                slider.value = this.value;
                updateInputVisual(this);
            });
            
            // Sync input with slider
            slider.addEventListener('input', function() {
                input.value = this.value;
                updateInputVisual(input);
            });
            
            // Initial visual update
            updateInputVisual(input);
        }
    });
}

// Update input visual based on value
function updateInputVisual(input) {
    const value = parseFloat(input.value);
    const min = parseFloat(input.min) || 0;
    const max = parseFloat(input.max) || 100;
    
    // Calculate percentage for color coding
    const percentage = ((value - min) / (max - min)) * 100;
    
    // Remove existing color classes
    input.classList.remove('good-value', 'medium-value', 'poor-value');
    
    // Add appropriate color class based on input type
    if (input.id === 'ph') {
        if (value >= 6.5 && value <= 7.5) {
            input.classList.add('good-value');
        } else if (value >= 6.0 && value <= 8.0) {
            input.classList.add('medium-value');
        } else {
            input.classList.add('poor-value');
        }
    } else {
        if (percentage >= 70) {
            input.classList.add('good-value');
        } else if (percentage >= 40) {
            input.classList.add('medium-value');
        } else {
            input.classList.add('poor-value');
        }
    }
}

// Form validation
function initFormValidation() {
    const form = document.getElementById('cropAnalysisForm');
    
    if (form) {
        // Real-time validation
        const inputs = form.querySelectorAll('input[required], select[required]');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    }
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = 'This field is required';
    }
    
    if (field.type === 'number' && value) {
        const numValue = parseFloat(value);
        const min = parseFloat(field.min);
        const max = parseFloat(field.max);
        
        if (numValue < min || numValue > max) {
            isValid = false;
            errorMessage = `Value must be between ${min} and ${max}`;
        }
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError(field);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    // Remove existing error
    clearFieldError(field);
    
    // Add error class to field
    field.classList.add('error');
    
    // Create or update error message element
    let errorElement = field.parentElement.querySelector('.error-message');
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message text-danger';
        field.parentElement.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    // Scroll to error if needed
    if (!isElementInViewport(field)) {
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Form submission - UPDATED to call Django backend
function initFormSubmission() {
    const form = document.getElementById('cropAnalysisForm');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const submitText = document.getElementById('submitText');
    const submitSpinner = document.getElementById('submitSpinner');
    
    if (form && analyzeBtn) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log("Form submission started");
            
            // Validate all fields
            let isValid = true;
            const inputs = form.querySelectorAll('input[required], select[required]');
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });
            
            if (!isValid) {
                // Highlight first error
                const firstError = form.querySelector('.error');
                if (firstError) {
                    firstError.focus();
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                return;
            }
            
            // Show loading state
            analyzeBtn.disabled = true;
            submitText.textContent = 'Analyzing...';
            submitSpinner.style.display = 'block';
            
            try {
                console.log("Getting form data...");
                // Get form data and map to your model's expected field names
                const formData = new FormData(form);
                const data = {
                    'N': parseFloat(formData.get('nitrogen')),  // Map nitrogen to N
                    'P': parseFloat(formData.get('phosphorus')), // Map phosphorus to P
                    'K': parseFloat(formData.get('potassium')),  // Map potassium to K
                    'temperature': parseFloat(formData.get('temperature')),
                    'humidity': parseFloat(formData.get('humidity')),
                    'ph': parseFloat(formData.get('ph')),
                    'rainfall': parseFloat(formData.get('rainfall')),
                    'season': formData.get('season'),
                    'soil_type': formData.get('soil_type'),
                    'irrigation': formData.get('irrigation')
                };
                
                console.log('Form data mapped:', data);
                
                // Call Django backend for prediction
                console.log("Calling Django backend...");
                const predictionResult = await getPredictionFromBackend(data);
                console.log("Backend response:", predictionResult);
                
                if (predictionResult.status === 'success') {
                    // Generate comprehensive results with the ML prediction
                    const results = generateResultsFromPrediction(data, predictionResult.prediction);
                    
                    // Store results globally
                    window.currentAnalysisResults = results;
                    
                    // Display results
                    showResults(results);
                    
                    // Scroll to results
                    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
                } else {
                    throw new Error(predictionResult.message || 'Prediction failed');
                }
                
            } catch (error) {
                console.error('Analysis error:', error);
                console.error('Full error:', error.stack);
                
                // Show detailed error message
                alert(`An error occurred during analysis: ${error.message}\n\nPlease check the console for more details.`);
            } finally {
                // Reset button state
                analyzeBtn.disabled = false;
                submitText.textContent = 'Analyze & Recommend';
                submitSpinner.style.display = 'none';
            }
        });
    }
}

// Call Django backend for prediction
async function getPredictionFromBackend(data) {
    try {
        console.log("Sending data to /predict/ endpoint...");
        
        // Call the existing predict_crop endpoint
        const response = await fetch('/predict/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'X-CSRFToken': CSRF_TOKEN,
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: new URLSearchParams({
                'N': data.N.toString(),
                'P': data.P.toString(),
                'K': data.K.toString(),
                'temperature': data.temperature.toString(),
                'humidity': data.humidity.toString(),
                'ph': data.ph.toString(),
                'rainfall': data.rainfall.toString()
            })
        });
        
        console.log("Response status:", response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log("Prediction result:", result);
        
        return result;
        
    } catch (error) {
        console.error("Error in getPredictionFromBackend:", error);
        
        // Fallback to local prediction if server fails
        console.log("Trying local fallback...");
        const fallbackResult = getLocalPrediction(data);
        return fallbackResult;
    }
}

// Local fallback prediction (if Django server fails)
function getLocalPrediction(data) {
    console.log("Using local prediction logic");
    
    // Simple rule-based fallback based on your model's patterns
    let prediction = 'Rice'; // Default
    
    // Rule-based predictions (you can expand these based on your model's behavior)
    if (data.temperature < 20) {
        prediction = 'Wheat';
    } else if (data.temperature > 30 && data.rainfall > 1500) {
        prediction = 'Sugarcane';
    } else if (data.ph < 6.0) {
        prediction = 'Potato';
    } else if (data.N < 40 && data.P < 30) {
        prediction = 'Soybean';
    } else if (data.rainfall < 500) {
        prediction = 'Cotton';
    } else if (data.temperature >= 20 && data.temperature <= 30 && data.rainfall >= 500 && data.rainfall <= 1000) {
        prediction = 'Maize';
    }
    
    return {
        status: 'success',
        prediction: prediction,
        isFallback: true
    };
}

// Generate comprehensive results from ML prediction
function generateResultsFromPrediction(data, predictedCrop) {
    console.log("Generating results for prediction:", predictedCrop);
    
    // COMPREHENSIVE CROP DATABASE with ALL crops your model can predict
    const cropDatabase = {
        'rice': {
            name: 'Rice',
            type: 'cereals',
            desc: 'Ideal for high rainfall areas with clay soil',
            season: 'Kharif',
            idealTemp: '25-35°C',
            idealRainfall: '1500-3000mm',
            idealPH: '5.0-7.5',
            waterRequirement: 'High',
            soilTypes: ['Clay', 'Clay Loam', 'Loamy'],
            growthPeriod: '90-150 days',
            marketValue: 'Medium-High'
        },
        'wheat': {
            name: 'Wheat',
            type: 'cereals',
            desc: 'Suitable for cool temperatures and well-drained soil',
            season: 'Rabi',
            idealTemp: '15-25°C',
            idealRainfall: '500-1000mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Sandy Loam'],
            growthPeriod: '120-150 days',
            marketValue: 'Medium'
        },
        'maize': {
            name: 'Maize',
            type: 'cereals',
            desc: 'Requires warm weather and moderate rainfall',
            season: 'Kharif',
            idealTemp: '20-32°C',
            idealRainfall: '600-1200mm',
            idealPH: '5.5-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Loamy'],
            growthPeriod: '90-120 days',
            marketValue: 'Medium'
        },
        'cotton': {
            name: 'Cotton',
            type: 'cash',
            desc: 'Prefers black soil and warm climate',
            season: 'Kharif',
            idealTemp: '25-40°C',
            idealRainfall: '500-1000mm',
            idealPH: '5.8-8.0',
            waterRequirement: 'Medium',
            soilTypes: ['Black', 'Clay'],
            growthPeriod: '150-180 days',
            marketValue: 'High'
        },
        'sugarcane': {
            name: 'Sugarcane',
            type: 'cash',
            desc: 'Needs fertile soil and ample water supply',
            season: 'Zaid',
            idealTemp: '20-35°C',
            idealRainfall: '1500-2500mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'High',
            soilTypes: ['Heavy', 'Clay'],
            growthPeriod: '300-365 days',
            marketValue: 'Medium'
        },
        'tomato': {
            name: 'Tomato',
            type: 'vegetables',
            desc: 'Versatile crop suitable for various conditions',
            season: 'All',
            idealTemp: '18-30°C',
            idealRainfall: '400-800mm',
            idealPH: '5.5-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Sandy Loam'],
            growthPeriod: '70-100 days',
            marketValue: 'Medium-High'
        },
        'potato': {
            name: 'Potato',
            type: 'vegetables',
            desc: 'Cool season crop requiring well-drained soil',
            season: 'Rabi',
            idealTemp: '15-25°C',
            idealRainfall: '500-900mm',
            idealPH: '5.0-6.5',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Loamy'],
            growthPeriod: '80-120 days',
            marketValue: 'Medium'
        },
        'soybean': {
            name: 'Soybean',
            type: 'pulses',
            desc: 'Legume crop improving soil fertility',
            season: 'Kharif',
            idealTemp: '20-30°C',
            idealRainfall: '450-950mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Clay Loam'],
            growthPeriod: '90-120 days',
            marketValue: 'Medium'
        },
        'banana': {
            name: 'Banana',
            type: 'fruits',
            desc: 'Tropical fruit requiring warm climate and ample water',
            season: 'All',
            idealTemp: '25-35°C',
            idealRainfall: '2000-2500mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'High',
            soilTypes: ['Deep Loamy', 'Alluvial', 'Well-drained'],
            growthPeriod: '9-12 months',
            marketValue: 'High'
        },
        'coffee': {
            name: 'Coffee',
            type: 'cash',
            desc: 'Requires tropical climate with moderate temperatures',
            season: 'All',
            idealTemp: '15-25°C',
            idealRainfall: '1500-2500mm',
            idealPH: '6.0-6.5',
            waterRequirement: 'High',
            soilTypes: ['Volcanic', 'Deep Loamy', 'Well-drained'],
            growthPeriod: '3-4 years',
            marketValue: 'High'
        },
        'coconut': {
            name: 'Coconut',
            type: 'cash',
            desc: 'Tropical palm tree requiring coastal climate',
            season: 'All',
            idealTemp: '25-32°C',
            idealRainfall: '1500-2500mm',
            idealPH: '5.5-7.0',
            waterRequirement: 'High',
            soilTypes: ['Sandy Loam', 'Coastal Sandy'],
            growthPeriod: '5-6 years',
            marketValue: 'Medium-High'
        },
        'mango': {
            name: 'Mango',
            type: 'fruits',
            desc: 'Tropical fruit tree requiring warm climate',
            season: 'Summer',
            idealTemp: '25-35°C',
            idealRainfall: '1000-2500mm',
            idealPH: '5.5-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Deep Loamy', 'Well-drained'],
            growthPeriod: '3-5 years',
            marketValue: 'High'
        },
        'grapes': {
            name: 'Grapes',
            type: 'fruits',
            desc: 'Requires warm dry climate with well-drained soil',
            season: 'Summer',
            idealTemp: '20-30°C',
            idealRainfall: '500-800mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Low-Medium',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '2-3 years',
            marketValue: 'High'
        },
        'apple': {
            name: 'Apple',
            type: 'fruits',
            desc: 'Temperate fruit requiring cool climate',
            season: 'Winter',
            idealTemp: '15-25°C',
            idealRainfall: '800-1200mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Well-drained'],
            growthPeriod: '3-5 years',
            marketValue: 'High'
        },
        'orange': {
            name: 'Orange',
            type: 'fruits',
            desc: 'Citrus fruit requiring subtropical climate',
            season: 'Winter',
            idealTemp: '20-30°C',
            idealRainfall: '1000-1500mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Sandy Loam'],
            growthPeriod: '3-5 years',
            marketValue: 'Medium-High'
        },
        'papaya': {
            name: 'Papaya',
            type: 'fruits',
            desc: 'Tropical fruit requiring warm humid climate',
            season: 'All',
            idealTemp: '25-30°C',
            idealRainfall: '1000-2000mm',
            idealPH: '6.0-6.5',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '6-9 months',
            marketValue: 'Medium'
        },
        'pomegranate': {
            name: 'Pomegranate',
            type: 'fruits',
            desc: 'Drought-resistant fruit tree',
            season: 'Summer',
            idealTemp: '25-35°C',
            idealRainfall: '500-800mm',
            idealPH: '5.5-7.5',
            waterRequirement: 'Low',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '2-3 years',
            marketValue: 'High'
        },
        'watermelon': {
            name: 'Watermelon',
            type: 'fruits',
            desc: 'Warm season fruit requiring ample water',
            season: 'Summer',
            idealTemp: '25-35°C',
            idealRainfall: '600-800mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'High',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '80-100 days',
            marketValue: 'Medium'
        },
        'muskmelon': {
            name: 'Muskmelon',
            type: 'fruits',
            desc: 'Summer fruit requiring warm climate',
            season: 'Summer',
            idealTemp: '25-30°C',
            idealRainfall: '500-700mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '70-90 days',
            marketValue: 'Medium'
        },
        'cucumber': {
            name: 'Cucumber',
            type: 'vegetables',
            desc: 'Warm season vegetable',
            season: 'Summer',
            idealTemp: '25-35°C',
            idealRainfall: '600-800mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'High',
            soilTypes: ['Sandy Loam', 'Loamy'],
            growthPeriod: '50-70 days',
            marketValue: 'Medium'
        },
        'carrot': {
            name: 'Carrot',
            type: 'vegetables',
            desc: 'Cool season root vegetable',
            season: 'Winter',
            idealTemp: '15-20°C',
            idealRainfall: '500-700mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '70-80 days',
            marketValue: 'Medium'
        },
        'onion': {
            name: 'Onion',
            type: 'vegetables',
            desc: 'Bulb vegetable requiring cool climate',
            season: 'Rabi',
            idealTemp: '15-25°C',
            idealRainfall: '500-700mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Sandy Loam'],
            growthPeriod: '90-120 days',
            marketValue: 'Medium'
        },
        'chickpea': {
            name: 'Chickpea',
            type: 'pulses',
            desc: 'Drought-resistant pulse crop',
            season: 'Rabi',
            idealTemp: '20-30°C',
            idealRainfall: '400-600mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Low',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '100-120 days',
            marketValue: 'Medium'
        },
        'lentil': {
            name: 'Lentil',
            type: 'pulses',
            desc: 'Cool season pulse crop',
            season: 'Rabi',
            idealTemp: '15-25°C',
            idealRainfall: '400-600mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Low',
            soilTypes: ['Loamy', 'Well-drained'],
            growthPeriod: '90-110 days',
            marketValue: 'Medium'
        },
        'blackgram': {
            name: 'Blackgram',
            type: 'pulses',
            desc: 'Kharif season pulse crop',
            season: 'Kharif',
            idealTemp: '25-35°C',
            idealRainfall: '600-800mm',
            idealPH: '6.5-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Clay Loam'],
            growthPeriod: '90-100 days',
            marketValue: 'Medium'
        },
        'mungbean': {
            name: 'Mungbean',
            type: 'pulses',
            desc: 'Summer pulse crop',
            season: 'Summer',
            idealTemp: '25-35°C',
            idealRainfall: '500-700mm',
            idealPH: '6.5-7.5',
            waterRequirement: 'Medium',
            soilTypes: ['Sandy Loam', 'Loamy'],
            growthPeriod: '75-90 days',
            marketValue: 'Medium'
        },
        'pigeonpeas': {
            name: 'Pigeonpeas',
            type: 'pulses',
            desc: 'Drought-resistant perennial pulse',
            season: 'Kharif',
            idealTemp: '25-35°C',
            idealRainfall: '600-1000mm',
            idealPH: '6.0-7.5',
            waterRequirement: 'Low',
            soilTypes: ['Sandy Loam', 'Well-drained'],
            growthPeriod: '150-180 days',
            marketValue: 'Medium'
        }
    };
    
    // Get predicted crop info (case-insensitive)
    const cropKey = predictedCrop.toLowerCase().trim();
    let topCrop = cropDatabase[cropKey];
    
    // If crop not in database, create a generic entry
    if (!topCrop) {
        console.warn(`Crop "${predictedCrop}" not in database, creating generic entry`);
        topCrop = {
            name: predictedCrop.charAt(0).toUpperCase() + predictedCrop.slice(1).toLowerCase(),
            type: 'others',
            desc: `Based on your soil and climate conditions, ${predictedCrop} is predicted to be suitable. This is a prediction from our ML model.`,
            season: 'All',
            idealTemp: '20-30°C',
            idealRainfall: '500-1500mm',
            idealPH: '6.0-7.0',
            waterRequirement: 'Medium',
            soilTypes: ['Loamy', 'Well-drained'],
            growthPeriod: '90-180 days',
            marketValue: 'Medium',
            isGeneric: true
        };
    }
    
    // Generate alternative recommendations based on input
    const alternatives = generateAlternativeRecommendations(data, cropDatabase, cropKey);
    
    // Generate insights
    const insights = generateInsights(data, topCrop, predictedCrop);
    
    // Calculate confidence score
    const confidence = calculateConfidenceScore(data, topCrop);
    
    // Calculate soil health score
    const soilScore = calculateSoilHealthScore(data);
    
    return {
        topCrop: {
            ...topCrop,
            originalPrediction: predictedCrop,
            score: confidence
        },
        recommendations: alternatives,
        insights: insights,
        confidence: confidence,
        soilScore: soilScore,
        formData: data,
        alternatives: alternatives.slice(1, 5)
    };
}

// Generate alternative recommendations
function generateAlternativeRecommendations(data, cropDatabase, mainPrediction) {
    const recommendations = [];
    
    // Score all crops based on input parameters
    for (const [cropKey, cropInfo] of Object.entries(cropDatabase)) {
        let score = 50; // Base score
        
        // Temperature matching
        const tempRanges = cropInfo.idealTemp.split('-');
        const minTemp = parseFloat(tempRanges[0]);
        const maxTemp = parseFloat(tempRanges[1]);
        
        if (data.temperature >= minTemp && data.temperature <= maxTemp) {
            score += 30;
        } else {
            const deviation = Math.min(
                Math.abs(data.temperature - minTemp),
                Math.abs(data.temperature - maxTemp)
            );
            score += Math.max(0, 30 - deviation * 2);
        }
        
        // Season matching (if season data is available)
        if (data.season && (cropInfo.season.toLowerCase() === data.season.toLowerCase() || cropInfo.season === 'All')) {
            score += 20;
        }
        
        // pH matching
        const phRanges = cropInfo.idealPH.split('-');
        const minPH = parseFloat(phRanges[0]);
        const maxPH = parseFloat(phRanges[1]);
        
        if (data.ph >= minPH && data.ph <= maxPH) {
            score += 20;
        } else {
            const deviation = Math.min(
                Math.abs(data.ph - minPH),
                Math.abs(data.ph - maxPH)
            );
            score += Math.max(0, 20 - deviation * 5);
        }
        
        // Rainfall matching
        const rainRanges = cropInfo.idealRainfall.split('-');
        const minRain = parseFloat(rainRanges[0]);
        const maxRain = parseFloat(rainRanges[1]);
        
        if (data.rainfall >= minRain && data.rainfall <= maxRain) {
            score += 30;
        } else {
            const deviation = Math.min(
                Math.abs(data.rainfall - minRain),
                Math.abs(data.rainfall - maxRain)
            );
            score += Math.max(0, 30 - deviation / 50);
        }
        
        recommendations.push({
            ...cropInfo,
            score: Math.min(Math.max(score, 0), 100)
        });
    }
    
    // Sort by score (highest first)
    recommendations.sort((a, b) => b.score - a.score);
    
    return recommendations.slice(0, 10); // Get top 10 recommendations
}

// Generate insights
function generateInsights(data, topCrop, predictedCrop) {
    const insights = [];
    
    // ML Model prediction info
    insights.push(`ML Model Prediction: <strong>${predictedCrop}</strong>`);
    
    if (topCrop.isGeneric) {
        insights.push(`Note: This prediction comes directly from our machine learning model.`);
    }
    
    // Nutrient analysis
    if (data.N < 20) {
        insights.push('Critical nitrogen deficiency. Immediate nitrogen fertilization required.');
    } else if (data.N < 40) {
        insights.push('Low nitrogen levels. Consider adding nitrogen-rich fertilizers.');
    } else if (data.N > 120) {
        insights.push('Very high nitrogen levels. Suitable for leafy vegetables.');
    } else if (data.N >= 60 && data.N <= 100) {
        insights.push('Optimal nitrogen levels for most crops.');
    }
    
    if (data.P < 15) {
        insights.push('Severe phosphorus deficiency. Essential for root development.');
    } else if (data.P < 30) {
        insights.push('Low phosphorus levels. Phosphorus fertilizers recommended.');
    } else if (data.P > 80) {
        insights.push('High phosphorus levels. Good for flowering and fruiting.');
    }
    
    if (data.K < 20) {
        insights.push('Potassium deficiency detected. Important for disease resistance.');
    } else if (data.K < 40) {
        insights.push('Moderate potassium levels. Potassium supplements may help.');
    } else if (data.K > 100) {
        insights.push('High potassium levels. Excellent for fruit quality.');
    }
    
    // pH analysis
    if (data.ph < 5.0) {
        insights.push('Highly acidic soil. Lime application strongly recommended.');
    } else if (data.ph < 6.0) {
        insights.push('Slightly acidic soil. Ideal for crops like potato and tea.');
    } else if (data.ph >= 6.0 && data.ph <= 7.5) {
        insights.push('Optimal pH range for most agricultural crops.');
    } else if (data.ph > 7.5 && data.ph <= 8.5) {
        insights.push('Alkaline soil conditions. Suitable for cabbage and spinach.');
    } else {
        insights.push('Extreme pH conditions. Soil amendments recommended.');
    }
    
    // Temperature insights
    if (data.temperature < 15) {
        insights.push('Cool conditions. Ideal for Rabi season crops like wheat and barley.');
    } else if (data.temperature >= 25 && data.temperature <= 35) {
        insights.push('Warm tropical conditions. Suitable for Kharif season crops.');
    } else if (data.temperature > 35) {
        insights.push('Hot conditions. Consider heat-tolerant varieties.');
    }
    
    // Rainfall insights
    if (data.rainfall < 300) {
        insights.push('Low rainfall area. Consider drought-resistant crops or irrigation.');
    } else if (data.rainfall < 500) {
        insights.push('Moderate rainfall. Suitable for crops with low water requirements.');
    } else if (data.rainfall > 2000) {
        insights.push('High rainfall area. Ensure proper drainage systems.');
    } else if (data.rainfall >= 800 && data.rainfall <= 1500) {
        insights.push('Adequate rainfall for most crops.');
    }
    
    // Crop-specific insights
    insights.push(`${topCrop.name} is best grown in <strong>${topCrop.season}</strong> season.`);
    insights.push(`Water requirement: <strong>${topCrop.waterRequirement}</strong>`);
    
    // General recommendations
    insights.push('Regular soil testing every 2-3 years is recommended.');
    insights.push('Consider crop rotation to maintain soil health.');
    
    return insights;
}

// Calculate confidence score
function calculateConfidenceScore(data, crop) {
    let score = 70; // Base confidence
    
    // Check temperature range
    const tempRanges = crop.idealTemp.split('-');
    const minTemp = parseFloat(tempRanges[0]);
    const maxTemp = parseFloat(tempRanges[1]);
    
    if (data.temperature >= minTemp && data.temperature <= maxTemp) {
        score += 15;
    } else {
        const deviation = Math.min(
            Math.abs(data.temperature - minTemp),
            Math.abs(data.temperature - maxTemp)
        );
        score += Math.max(0, 15 - deviation);
    }
    
    // Check pH range
    const phRanges = crop.idealPH.split('-');
    const minPH = parseFloat(phRanges[0]);
    const maxPH = parseFloat(phRanges[1]);
    
    if (data.ph >= minPH && data.ph <= maxPH) {
        score += 10;
    } else {
        const deviation = Math.min(
            Math.abs(data.ph - minPH),
            Math.abs(data.ph - maxPH)
        );
        score += Math.max(0, 10 - deviation * 2);
    }
    
    // Season matching
    if (crop.season.toLowerCase() === data.season || crop.season === 'All') {
        score += 5;
    }
    
    return Math.min(score, 95);
}

// Calculate soil health score
function calculateSoilHealthScore(data) {
    let score = 50; // Base score
    
    // Nitrogen (0-140)
    if (data.N >= 40 && data.N <= 100) score += 20;
    else if (data.N >= 20 && data.N <= 120) score += 10;
    else score += 5;
    
    // Phosphorus (0-145)
    if (data.P >= 25 && data.P <= 75) score += 15;
    else if (data.P >= 15 && data.P <= 85) score += 10;
    else score += 5;
    
    // Potassium (0-205)
    if (data.K >= 30 && data.K <= 80) score += 15;
    else if (data.K >= 20 && data.K <= 100) score += 10;
    else score += 5;
    
    // pH (0-14)
    if (data.ph >= 6.0 && data.ph <= 7.5) score += 20;
    else if (data.ph >= 5.5 && data.ph <= 8.0) score += 10;
    else score += 5;
    
    return Math.min(score, 100);
}

// Display results
function showResults(results) {
    console.log("Showing results:", results);
    
    // Show results section
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.style.display = 'block';
    }
    
    // Update top recommendations
    const recommendedCropElement = document.getElementById('recommendedCrop');
    if (recommendedCropElement) {
        if (results.topCrop.isGeneric) {
            recommendedCropElement.innerHTML = `${results.topCrop.name} <span class="badge bg-info ms-2">ML Model</span>`;
        } else {
            recommendedCropElement.textContent = results.topCrop.name;
        }
    }
    
    document.getElementById('confidenceScore').textContent = `${results.confidence}%`;
    document.getElementById('bestSeason').textContent = results.topCrop.season;
    
    // Update recommendations list
    const recommendationsList = document.getElementById('recommendationsList');
    if (recommendationsList) {
        recommendationsList.innerHTML = '';
        
        results.recommendations.slice(0, 8).forEach((crop, index) => {
            const item = document.createElement('div');
            item.className = 'recommendation-item';
            
            // Determine score color
            let scoreColor = '#dc3545'; // Red for low
            if (crop.score >= 80) scoreColor = '#28a745'; // Green for high
            else if (crop.score >= 60) scoreColor = '#ffc107'; // Yellow for medium
            
            item.innerHTML = `
                <div class="recommendation-rank">${index + 1}</div>
                <div class="recommendation-content">
                    <h5>${crop.name} ${crop.isGeneric ? '<span class="badge bg-info ms-1">ML</span>' : ''}</h5>
                    <p>${crop.desc}</p>
                    <div class="crop-details">
                        <small><strong>Season:</strong> ${crop.season} | 
                        <strong>Type:</strong> ${crop.type} | 
                        <strong>Water:</strong> ${crop.waterRequirement}</small>
                    </div>
                </div>
                <div class="recommendation-score" style="color: ${scoreColor}">${Math.round(crop.score)}%</div>
            `;
            recommendationsList.appendChild(item);
        });
    }
    
    // Update insights
    const insightsList = document.getElementById('insightsList');
    if (insightsList) {
        insightsList.innerHTML = '';
        
        results.insights.forEach(insight => {
            const item = document.createElement('div');
            item.className = 'insight-item';
            item.innerHTML = `
                <i class="fas fa-info-circle"></i>
                <div class="insight-text">
                    <p>${insight}</p>
                </div>
            `;
            insightsList.appendChild(item);
        });
    }
    
    // Update soil score
    const scoreText = document.querySelector('.score-text');
    const circleProgress = document.querySelector('.circle-progress');
    if (scoreText && circleProgress) {
        scoreText.textContent = `${results.soilScore}%`;
        circleProgress.style.background = 
            `conic-gradient(#4caf50 ${results.soilScore}%, #e0e0e0 0)`;
    }
    
    // Update nutrient bars
    updateNutrientBars(results);
    
    // Initialize chart
    initializeChart(results.recommendations.slice(0, 5));
}

function updateNutrientBars(results) {
    const nitrogenValue = Math.min(Math.max(results.formData.N / 140 * 100, 10), 100);
    const phosphorusValue = Math.min(Math.max(results.formData.P / 145 * 100, 10), 100);
    const potassiumValue = Math.min(Math.max(results.formData.K / 205 * 100, 10), 100);
    
    const nutrientFills = document.querySelectorAll('.nutrient-fill');
    const nutrientValues = document.querySelectorAll('.nutrient-value');
    
    if (nutrientFills.length >= 3 && nutrientValues.length >= 3) {
        nutrientFills[0].style.width = `${nitrogenValue}%`;
        nutrientValues[0].textContent = `${Math.round(nitrogenValue)}%`;
        
        nutrientFills[1].style.width = `${phosphorusValue}%`;
        nutrientValues[1].textContent = `${Math.round(phosphorusValue)}%`;
        
        nutrientFills[2].style.width = `${potassiumValue}%`;
        nutrientValues[2].textContent = `${Math.round(potassiumValue)}%`;
    }
}

// Initialize chart
function initializeChart(crops) {
    const ctx = document.getElementById('cropComparisonChart');
    if (!ctx) return;
    
    const canvas = ctx.getContext('2d');
    if (!canvas) return;
    
    // Destroy existing chart if it exists
    if (window.cropChart) {
        window.cropChart.destroy();
    }
    
    const labels = crops.map(crop => crop.name);
    const scores = crops.map(crop => crop.score);
    const colors = scores.map(score => {
        if (score >= 80) return '#4caf50';
        if (score >= 60) return '#ff9800';
        return '#f44336';
    });
    
    window.cropChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Suitability Score (%)',
                data: scores,
                backgroundColor: colors,
                borderColor: colors.map(color => color.replace('0.8', '1')),
                borderWidth: 1,
                borderRadius: 5,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Score: ${context.parsed.y}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Toggle between form and results
function initResultsToggle() {
    const backToFormBtn = document.getElementById('backToForm');
    
    if (backToFormBtn) {
        backToFormBtn.addEventListener('click', function() {
            document.getElementById('resultsSection').style.display = 'none';
            document.getElementById('analysis-form').scrollIntoView({ behavior: 'smooth' });
        });
    }
}

// Crop database functionality (for the crop catalog section)
function initCropDatabase() {
    const crops = [
        { 
            id: 1, 
            name: 'Rice', 
            category: 'cereals', 
            image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'Kharif',
            water: 'High',
            temperature: '25-35°C',
            soil: 'Clay, Loamy'
        },
        { 
            id: 2, 
            name: 'Wheat', 
            category: 'cereals', 
            image: 'https://images.unsplash.com/photo-1561136594-7f68413baa99?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'Rabi',
            water: 'Medium',
            temperature: '15-25°C',
            soil: 'Well-drained Loamy'
        },
        { 
            id: 3, 
            name: 'Maize', 
            category: 'cereals', 
            image: '/static/images/crops/maize.png',
            season: 'Kharif',
            water: 'Medium',
            temperature: '20-30°C',
            soil: 'Sandy Loam'
        },
        { 
            id: 4, 
            name: 'Banana', 
            category: 'fruits', 
            image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'All',
            water: 'High',
            temperature: '25-35°C',
            soil: 'Deep Loamy, Alluvial'
        },
        { 
            id: 5, 
            name: 'Cotton', 
            category: 'cash', 
            image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'Kharif',
            water: 'Medium',
            temperature: '25-35°C',
            soil: 'Black Cotton'
        },
        { 
            id: 6, 
            name: 'Sugarcane', 
            category: 'cash', 
            image: 'https://images.unsplash.com/photo-1586771107445-d3ca888129fe?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'Zaid',
            water: 'High',
            temperature: '20-30°C',
            soil: 'Heavy Soil'
        },
        { 
            id: 7, 
            name: 'Tomato', 
            category: 'vegetables', 
            image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'All',
            water: 'Medium',
            temperature: '20-30°C',
            soil: 'Well-drained Loamy'
        },
        { 
            id: 8, 
            name: 'Potato', 
            category: 'vegetables', 
            image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
            season: 'Rabi',
            water: 'Medium',
            temperature: '15-20°C',
            soil: 'Sandy Loam'
        }
    ];
    
    // Initialize grid
    renderCropsGrid(crops);
    
    // Filter functionality
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active button
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter crops
            const category = this.dataset.category;
            const filteredCrops = category === 'all' 
                ? crops 
                : crops.filter(crop => crop.category === category);
            
            renderCropsGrid(filteredCrops);
        });
    });
    
    // Search functionality
    const searchInput = document.getElementById('cropSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const activeFilter = document.querySelector('.filter-btn.active').dataset.category;
            
            let filteredCrops = crops.filter(crop => 
                crop.name.toLowerCase().includes(searchTerm)
            );
            
            if (activeFilter !== 'all') {
                filteredCrops = filteredCrops.filter(crop => crop.category === activeFilter);
            }
            
            renderCropsGrid(filteredCrops);
        });
    }
}

function renderCropsGrid(crops) {
    const grid = document.getElementById('cropsGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (crops.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-search fa-3x text-muted mb-3"></i>
                <h4>No crops found</h4>
                <p class="text-muted">Try a different search or filter</p>
            </div>
        `;
        return;
    }
    
    crops.forEach(crop => {
        const card = document.createElement('div');
        card.className = 'crop-card';
        card.innerHTML = `
            <div class="crop-image">
                <img src="${crop.image}" alt="${crop.name}">
            </div>
            <div class="crop-info">
                <h4 class="crop-name">${crop.name}</h4>
                <span class="crop-category">${crop.category.toUpperCase()}</span>
                <p class="crop-details">
                    <strong>Season:</strong> ${crop.season}<br>
                    <strong>Water:</strong> ${crop.water}<br>
                    <strong>Temperature:</strong> ${crop.temperature}
                </p>
                <div class="crop-stats">
                    <span><i class="fas fa-mountain"></i> ${crop.soil}</span>
                    <span><i class="fas fa-info-circle"></i> Details</span>
                </div>
            </div>
        `;
        
        // Add click event to show crop details
        card.addEventListener('click', function() {
            showCropDetails(crop);
        });
        
        grid.appendChild(card);
    });
}

function showCropDetails(crop) {
    // Create modal or show details in a section
    alert(`Crop Details:\n\nName: ${crop.name}\nCategory: ${crop.category}\nSeason: ${crop.season}\nWater Requirement: ${crop.water}\nTemperature: ${crop.temperature}\nSoil Type: ${crop.soil}`);
}

// Form reset functionality
function initFormReset() {
    const resetBtn = document.getElementById('resetForm');
    
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to reset all fields?')) {
                document.getElementById('cropAnalysisForm').reset();
                
                // Reset range sliders
                document.querySelectorAll('.range-slider').forEach(slider => {
                    slider.value = (parseFloat(slider.max) + parseFloat(slider.min)) / 2;
                });
                
                // Clear visual indicators
                document.querySelectorAll('.form-control').forEach(input => {
                    input.classList.remove('good-value', 'medium-value', 'poor-value');
                });
                
                // Clear errors
                document.querySelectorAll('.error-message').forEach(error => {
                    error.style.display = 'none';
                });
                
                document.querySelectorAll('.error').forEach(field => {
                    field.classList.remove('error');
                });
                
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }
}

// Save draft functionality
function initSaveDraft() {
    const saveDraftBtn = document.getElementById('saveDraft');
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', function() {
            const form = document.getElementById('cropAnalysisForm');
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Save to localStorage
            localStorage.setItem('cropAnalysisDraft', JSON.stringify(data));
            
            // Show success message
            showToast('Draft saved successfully!', 'success');
        });
    }
    
    // Load draft on page load
    const draft = localStorage.getItem('cropAnalysisDraft');
    if (draft) {
        setTimeout(() => {
            if (confirm('A saved draft was found. Would you like to load it?')) {
                const data = JSON.parse(draft);
                Object.keys(data).forEach(key => {
                    const input = document.getElementById(key);
                    if (input) {
                        input.value = data[key];
                        
                        // Update range sliders
                        const slider = document.getElementById(key + 'Slider');
                        if (slider) {
                            slider.value = data[key];
                        }
                        
                        // Update visual
                        updateInputVisual(input);
                    }
                });
                
                showToast('Draft loaded successfully!', 'info');
            }
        }, 500);
    }
}

// Export & Share functionality
function initExportFunctionality() {
    console.log("Initializing export functionality...");
    
    // PDF Export
    const exportPdfBtn = document.getElementById('exportPdf');
    if (exportPdfBtn) {
        console.log("PDF export button found");
        exportPdfBtn.addEventListener('click', exportToPDF);
    }
    
    // Excel Export
    const exportExcelBtn = document.getElementById('exportExcel');
    if (exportExcelBtn) {
        console.log("Excel export button found");
        exportExcelBtn.addEventListener('click', exportToExcel);
    }
    
    // Share Results
    const shareResultsBtn = document.getElementById('shareResults');
    if (shareResultsBtn) {
        console.log("Share results button found");
        shareResultsBtn.addEventListener('click', openShareModal);
    }
    
    // Save to History
    const saveHistoryBtn = document.getElementById('saveHistory');
    if (saveHistoryBtn) {
        console.log("Save history button found");
        saveHistoryBtn.addEventListener('click', saveToHistory);
    }
    
    // Share Modal functionality
    initShareModal();
}

// Initialize share modal
function initShareModal() {
    console.log("Initializing share modal...");
    
    // Copy link buttons
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    if (copyLinkBtn) {
        console.log("Copy link button found");
        copyLinkBtn.addEventListener('click', copyShareLink);
    }
    
    const copyLink = document.getElementById('copyLink');
    if (copyLink) {
        console.log("Copy link button 2 found");
        copyLink.addEventListener('click', copyShareLink);
    }
    
    // Email share
    const shareEmailBtn = document.getElementById('shareEmail');
    if (shareEmailBtn) {
        console.log("Email share button found");
        shareEmailBtn.addEventListener('click', shareViaEmail);
    }
    
    // WhatsApp share
    const shareWhatsAppBtn = document.getElementById('shareWhatsApp');
    if (shareWhatsAppBtn) {
        console.log("WhatsApp share button found");
        shareWhatsAppBtn.addEventListener('click', shareViaWhatsApp);
    }
    
    // Facebook share
    const shareFacebookBtn = document.getElementById('shareFacebook');
    if (shareFacebookBtn) {
        console.log("Facebook share button found");
        shareFacebookBtn.addEventListener('click', shareViaFacebook);
    }
    
    // Twitter share
    const shareTwitterBtn = document.getElementById('shareTwitter');
    if (shareTwitterBtn) {
        console.log("Twitter share button found");
        shareTwitterBtn.addEventListener('click', shareViaTwitter);
    }
}

// Export to PDF
async function exportToPDF() {
    console.log("Export to PDF clicked");
    const exportBtn = document.getElementById('exportPdf');
    const originalHTML = exportBtn.innerHTML;
    
    try {
        // Show loading state
        exportBtn.disabled = true;
        exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating PDF...';
        
        // Get current results data
        const results = window.currentAnalysisResults || getCurrentResults();
        
        if (!results) {
            showToast('No analysis results found. Please run an analysis first.', 'error');
            return;
        }
        
        // Simple PDF generation using window.print
        const printContent = generatePrintableContent(results);
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
        
        showToast('PDF generation started. Use browser print dialog.', 'info');
        
    } catch (error) {
        console.error('PDF Export Error:', error);
        showToast('Failed to generate PDF. Please try again.', 'error');
    } finally {
        // Reset button state
        exportBtn.disabled = false;
        exportBtn.innerHTML = originalHTML;
    }
}

// Export to Excel
async function exportToExcel() {
    console.log("Export to Excel clicked");
    const exportBtn = document.getElementById('exportExcel');
    const originalHTML = exportBtn.innerHTML;
    
    try {
        // Show loading state
        exportBtn.disabled = true;
        exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating Excel...';
        
        // Get current results data
        const results = window.currentAnalysisResults || getCurrentResults();
        
        if (!results) {
            showToast('No analysis results found. Please run an analysis first.', 'error');
            return;
        }
        
        // Generate CSV content
        const csvContent = generateCSVContent(results);
        
        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `Crop_Analysis_${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Clean up
        setTimeout(() => URL.revokeObjectURL(url), 100);
        
        showToast('Excel data downloaded successfully!', 'success');
        
    } catch (error) {
        console.error('Excel Export Error:', error);
        showToast('Failed to generate Excel file. Please try again.', 'error');
    } finally {
        // Reset button state
        exportBtn.disabled = false;
        exportBtn.innerHTML = originalHTML;
    }
}

// Helper functions for export
function generatePrintableContent(results) {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Crop Analysis Report</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { color: #2e7d32; }
                .section { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; }
                table { width: 100%; border-collapse: collapse; }
                th, td { border: 1px solid #ddd; padding: 8px; }
                th { background-color: #f2f2f2; }
            </style>
        </head>
        <body>
            <h1>Crop Analysis Report</h1>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            
            <div class="section">
                <h2>Recommended Crop: ${results.topCrop.name}</h2>
                <p><strong>Confidence:</strong> ${results.confidence}%</p>
                <p><strong>Season:</strong> ${results.topCrop.season}</p>
                <p><strong>Type:</strong> ${results.topCrop.type}</p>
                <p><strong>Description:</strong> ${results.topCrop.desc}</p>
            </div>
            
            <div class="section">
                <h2>Top Recommendations</h2>
                <table>
                    <tr><th>Rank</th><th>Crop</th><th>Score</th><th>Season</th><th>Type</th></tr>
                    ${results.recommendations.slice(0, 5).map((crop, index) => `
                        <tr>
                            <td>${index + 1}</td>
                            <td>${crop.name}</td>
                            <td>${crop.score}%</td>
                            <td>${crop.season}</td>
                            <td>${crop.type}</td>
                        </tr>
                    `).join('')}
                </table>
            </div>
            
            <div class="section">
                <h2>Key Insights</h2>
                <ul>
                    ${results.insights.map(insight => `<li>${insight}</li>`).join('')}
                </ul>
            </div>
            
            <div class="section">
                <h2>Soil Health Score: ${results.soilScore}%</h2>
                <p><strong>Nitrogen:</strong> ${results.formData.N}</p>
                <p><strong>Phosphorus:</strong> ${results.formData.P}</p>
                <p><strong>Potassium:</strong> ${results.formData.K}</p>
                <p><strong>pH:</strong> ${results.formData.ph}</p>
            </div>
            
            <script>
                window.onload = function() {
                    window.print();
                };
            </script>
        </body>
        </html>
    `;
}

function generateCSVContent(results) {
    const csvRows = [];
    
    // Header
    csvRows.push(['CROP ANALYSIS REPORT']);
    csvRows.push(['Generated', new Date().toLocaleString()]);
    csvRows.push([]);
    
    // Recommended crop
    csvRows.push(['RECOMMENDED CROP']);
    csvRows.push(['Crop', 'Confidence', 'Season', 'Type', 'Description']);
    csvRows.push([results.topCrop.name, `${results.confidence}%`, results.topCrop.season, results.topCrop.type, results.topCrop.desc]);
    csvRows.push([]);
    
    // Top recommendations
    csvRows.push(['TOP RECOMMENDATIONS']);
    csvRows.push(['Rank', 'Crop', 'Score', 'Season', 'Type']);
    results.recommendations.slice(0, 8).forEach((crop, index) => {
        csvRows.push([index + 1, crop.name, `${crop.score}%`, crop.season, crop.type]);
    });
    csvRows.push([]);
    
    // Insights
    csvRows.push(['KEY INSIGHTS']);
    results.insights.forEach(insight => {
        csvRows.push([insight]);
    });
    csvRows.push([]);
    
    // Soil data
    csvRows.push(['SOIL PARAMETERS']);
    csvRows.push(['Nitrogen (N)', results.formData.N]);
    csvRows.push(['Phosphorus (P)', results.formData.P]);
    csvRows.push(['Potassium (K)', results.formData.K]);
    csvRows.push(['pH', results.formData.ph]);
    csvRows.push(['Temperature', results.formData.temperature]);
    csvRows.push(['Rainfall', results.formData.rainfall]);
    csvRows.push(['Humidity', results.formData.humidity]);
    
    // Convert to CSV string
    return csvRows.map(row => 
        row.map(cell => {
            if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))) {
                return '"' + cell.replace(/"/g, '""') + '"';
            }
            return cell;
        }).join(',')
    ).join('\n');
}

// Share modal functions
function openShareModal() {
    console.log("Open share modal clicked");
    const shareModal = new bootstrap.Modal(document.getElementById('shareModal'));
    shareModal.show();
    
    // Generate share link
    const analysisId = generateAnalysisId();
    const shareLink = `${window.location.origin}/analysis/${analysisId}`;
    const shareLinkInput = document.getElementById('shareableLink');
    if (shareLinkInput) {
        shareLinkInput.value = shareLink;
    }
}

function copyShareLink() {
    const shareLinkInput = document.getElementById('shareableLink');
    if (!shareLinkInput) return;
    
    const shareLink = shareLinkInput.value;
    
    navigator.clipboard.writeText(shareLink).then(() => {
        showToast('Link copied to clipboard!', 'success');
        
        // Close modal after copy
        setTimeout(() => {
            const modal = bootstrap.Modal.getInstance(document.getElementById('shareModal'));
            if (modal) {
                modal.hide();
            }
        }, 1500);
    }).catch(err => {
        console.error('Copy failed:', err);
        showToast('Failed to copy link. Please try again.', 'error');
    });
}

function shareViaEmail() {
    const results = window.currentAnalysisResults || getCurrentResults();
    if (!results) {
        showToast('No results to share. Please run an analysis first.', 'error');
        return;
    }
    
    const subject = encodeURIComponent(`Crop Analysis Results - ${results.topCrop.name}`);
    const body = encodeURIComponent(
        `Check out my crop analysis results:\n\n` +
        `Recommended Crop: ${results.topCrop.name}\n` +
        `Confidence Score: ${results.confidence}%\n` +
        `Best Season: ${results.topCrop.season}\n\n` +
        `View full results: ${document.getElementById('shareableLink')?.value || window.location.href}`
    );
    
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

function shareViaWhatsApp() {
    const results = window.currentAnalysisResults || getCurrentResults();
    if (!results) {
        showToast('No results to share. Please run an analysis first.', 'error');
        return;
    }
    
    const text = encodeURIComponent(
        `🌱 My Crop Analysis Results 🌱\n\n` +
        `🏆 Recommended: ${results.topCrop.name}\n` +
        `📊 Confidence: ${results.confidence}%\n` +
        `📅 Best Season: ${results.topCrop.season}\n\n` +
        `Generated by Smart Crop Recommendation System`
    );
    
    window.open(`https://wa.me/?text=${text}`, '_blank');
}

function shareViaFacebook() {
    const url = encodeURIComponent(document.getElementById('shareableLink')?.value || window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
}

function shareViaTwitter() {
    const results = window.currentAnalysisResults || getCurrentResults();
    if (!results) {
        showToast('No results to share. Please run an analysis first.', 'error');
        return;
    }
    
    const text = encodeURIComponent(
        `Just got my crop analysis results! 🚜\n` +
        `Recommended: ${results.topCrop.name} with ${results.confidence}% confidence\n`
    );
    const url = encodeURIComponent(document.getElementById('shareableLink')?.value || window.location.href);
    
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
}

// Save to History
async function saveToHistory() {
    console.log("Save to history clicked");
    const saveBtn = document.getElementById('saveHistory');
    const originalHTML = saveBtn.innerHTML;
    
    try {
        // Show loading state
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving...';
        
        // Get current results data
        const results = window.currentAnalysisResults;
        
        if (!results) {
            showToast('No analysis results to save. Please run an analysis first.', 'error');
            return;
        }
        
        // Create analysis record
        const analysisRecord = {
            id: generateAnalysisId(),
            date: new Date().toISOString(),
            results: results,
            timestamp: Date.now()
        };
        
        // Save to localStorage
        const saved = saveAnalysisToStorage(analysisRecord);
        
        if (saved) {
            showToast('Analysis saved to history!', 'success');
        } else {
            showToast('Failed to save to history.', 'error');
        }
        
    } catch (error) {
        console.error('Save Error:', error);
        showToast('Failed to save to history. Please try again.', 'error');
    } finally {
        // Reset button state
        setTimeout(() => {
            saveBtn.disabled = false;
            saveBtn.innerHTML = originalHTML;
        }, 1000);
    }
}

function saveAnalysisToStorage(analysis) {
    try {
        // Get existing history
        let history = JSON.parse(localStorage.getItem('cropAnalysisHistory')) || [];
        
        // Add new analysis
        history.unshift(analysis);
        
        // Keep only last 50 records
        if (history.length > 50) {
            history = history.slice(0, 50);
        }
        
        // Save back to localStorage
        localStorage.setItem('cropAnalysisHistory', JSON.stringify(history));
        
        return true;
    } catch (error) {
        console.error('Storage Error:', error);
        return false;
    }
}

// Helper function to get current results (fallback)
function getCurrentResults() {
    if (window.currentAnalysisResults) {
        return window.currentAnalysisResults;
    }
    
    // Return mock data if no results exist
    return {
        topCrop: { name: 'Rice', score: 92, season: 'Kharif', type: 'cereals', desc: 'Ideal for high rainfall' },
        recommendations: [
            { name: 'Rice', score: 92, season: 'Kharif', type: 'cereals', desc: 'Ideal for high rainfall areas with clay soil' },
            { name: 'Wheat', score: 85, season: 'Rabi', type: 'cereals', desc: 'Suitable for cool temperatures and well-drained soil' },
            { name: 'Maize', score: 78, season: 'Kharif', type: 'cereals', desc: 'Requires warm weather and moderate rainfall' }
        ],
        insights: [
            'Low nitrogen levels detected',
            'Acidic soil detected',
            'Regular soil testing recommended'
        ],
        confidence: 92,
        soilScore: 85,
        formData: {}
    };
}

// Generate unique analysis ID
function generateAnalysisId() {
    return 'analysis_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast container if it doesn't exist
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    // Create toast
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast align-items-center text-bg-${type === 'error' ? 'danger' : type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Initialize and show toast
    const bsToast = new bootstrap.Toast(toast, {
        autohide: true,
        delay: 3000
    });
    
    bsToast.show();
    
    // Remove toast after hiding
    toast.addEventListener('hidden.bs.toast', function() {
        toast.remove();
    });
}

// Add CSS for input visual states
const inputVisualStyle = document.createElement('style');
inputVisualStyle.textContent = `
    .good-value {
        border-color: #28a745 !important;
        background-color: rgba(40, 167, 69, 0.05);
    }
    
    .medium-value {
        border-color: #ffc107 !important;
        background-color: rgba(255, 193, 7, 0.05);
    }
    
    .poor-value {
        border-color: #dc3545 !important;
        background-color: rgba(220, 53, 69, 0.05);
    }
    
    .error {
        border-color: #dc3545 !important;
        background-color: rgba(220, 53, 69, 0.05);
        animation: shake 0.5s ease-in-out;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(inputVisualStyle);

console.log("Crop Analysis initialization complete");