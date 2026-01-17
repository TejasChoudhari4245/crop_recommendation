// history.js
document.addEventListener('DOMContentLoaded', function() {
    // Filter functionality
    const searchInput = document.getElementById('searchInput');
    const dateFilter = document.getElementById('dateFilter');
    const cropFilter = document.getElementById('cropFilter');
    const applyFiltersBtn = document.getElementById('applyFilters');
    const resetFiltersBtn = document.getElementById('resetFilters');
    const customDateRange = document.getElementById('customDateRange');
    
    // Show/hide custom date range
    if (dateFilter) {
        dateFilter.addEventListener('change', function() {
            if (this.value === 'custom') {
                customDateRange.style.display = 'block';
            } else {
                customDateRange.style.display = 'none';
            }
        });
    }
    
    // Apply filters
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', function() {
            const filters = {
                search: searchInput.value,
                date: dateFilter.value,
                crop: cropFilter.value,
                fromDate: document.getElementById('fromDate')?.value,
                toDate: document.getElementById('toDate')?.value
            };
            
            // Show loading
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Filtering...';
            this.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                alert(`Filters applied:\nSearch: ${filters.search}\nDate: ${filters.date}\nCrop: ${filters.crop}`);
                this.innerHTML = '<i class="fas fa-filter me-2"></i>Filter';
                this.disabled = false;
            }, 1000);
        });
    }
    
    // Reset filters
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', function() {
            searchInput.value = '';
            dateFilter.value = 'all';
            cropFilter.value = 'all';
            customDateRange.style.display = 'none';
            document.querySelectorAll('.prediction-check').forEach(cb => cb.checked = false);
            updateBulkActions();
            alert('Filters reset to default');
        });
    }
    
    // Selection functionality
    const selectAllCheckbox = document.getElementById('selectAll');
    const selectAllTableCheckbox = document.getElementById('selectAllTable');
    const predictionCheckboxes = document.querySelectorAll('.prediction-check');
    const deleteSelectedBtn = document.getElementById('deleteSelected');
    const exportSelectedBtn = document.getElementById('exportSelected');
    const compareSelectedBtn = document.getElementById('compareSelected');
    
    // Select all checkboxes
    function updateSelectAll() {
        const allChecked = Array.from(predictionCheckboxes).every(cb => cb.checked);
        const anyChecked = Array.from(predictionCheckboxes).some(cb => cb.checked);
        
        if (selectAllCheckbox) selectAllCheckbox.checked = allChecked;
        if (selectAllTableCheckbox) selectAllTableCheckbox.checked = allChecked;
        
        // Update bulk action buttons
        const checkedCount = Array.from(predictionCheckboxes).filter(cb => cb.checked).length;
        deleteSelectedBtn.disabled = !anyChecked;
        exportSelectedBtn.disabled = !anyChecked;
        compareSelectedBtn.disabled = !(checkedCount >= 2 && checkedCount <= 5);
        
        if (compareSelectedBtn) {
            compareSelectedBtn.innerHTML = `<i class="fas fa-chart-bar me-2"></i>Compare (${checkedCount})`;
        }
    }
    
    // Select all functionality
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function() {
            predictionCheckboxes.forEach(cb => cb.checked = this.checked);
            updateSelectAll();
        });
    }
    
    if (selectAllTableCheckbox) {
        selectAllTableCheckbox.addEventListener('change', function() {
            predictionCheckboxes.forEach(cb => cb.checked = this.checked);
            updateSelectAll();
        });
    }
    
    // Individual checkbox changes
    predictionCheckboxes.forEach(cb => {
        cb.addEventListener('change', updateSelectAll);
    });
    
    // Update bulk actions
    function updateBulkActions() {
        const anyChecked = Array.from(predictionCheckboxes).some(cb => cb.checked);
        const checkedCount = Array.from(predictionCheckboxes).filter(cb => cb.checked).length;
        
        deleteSelectedBtn.disabled = !anyChecked;
        exportSelectedBtn.disabled = !anyChecked;
        compareSelectedBtn.disabled = !(checkedCount >= 2 && checkedCount <= 5);
        
        if (compareSelectedBtn) {
            compareSelectedBtn.innerHTML = `<i class="fas fa-chart-bar me-2"></i>Compare (${checkedCount})`;
        }
    }
    
    // Delete selected
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', function() {
            const selectedIds = Array.from(predictionCheckboxes)
                .filter(cb => cb.checked)
                .map(cb => cb.value);
            
            if (selectedIds.length === 0) {
                alert('Please select predictions to delete');
                return;
            }
            
            if (confirm(`Are you sure you want to delete ${selectedIds.length} selected predictions?`)) {
                // Show loading
                this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Deleting...';
                this.disabled = true;
                
                // Simulate deletion
                setTimeout(() => {
                    alert(`${selectedIds.length} predictions deleted successfully!`);
                    this.innerHTML = '<i class="fas fa-trash me-2"></i>Delete Selected';
                    this.disabled = false;
                    
                    // In real app, reload or remove rows
                    selectedIds.forEach(id => {
                        const row = document.querySelector(`.prediction-row[data-id="${id}"]`);
                        if (row) row.remove();
                    });
                    
                    updateSelectAll();
                }, 1500);
            }
        });
    }
    
    // Export selected
    if (exportSelectedBtn) {
        exportSelectedBtn.addEventListener('click', function() {
            const selectedIds = Array.from(predictionCheckboxes)
                .filter(cb => cb.checked)
                .map(cb => cb.value);
            
            if (selectedIds.length === 0) {
                alert('Please select predictions to export');
                return;
            }
            
            // Show loading
            this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Exporting...';
            this.disabled = true;
            
            // Simulate export
            setTimeout(() => {
                alert(`Exported ${selectedIds.length} predictions as CSV file`);
                this.innerHTML = '<i class="fas fa-download me-2"></i>Export Selected';
                this.disabled = false;
            }, 1500);
        });
    }
    
    // Compare selected
    if (compareSelectedBtn) {
        compareSelectedBtn.addEventListener('click', function() {
            const selectedIds = Array.from(predictionCheckboxes)
                .filter(cb => cb.checked)
                .map(cb => cb.value);
            
            if (selectedIds.length < 2 || selectedIds.length > 5) {
                alert('Please select between 2 and 5 predictions to compare');
                return;
            }
            
            // Show loading in modal
            const compareModal = new bootstrap.Modal(document.getElementById('compareModal'));
            const compareContent = document.getElementById('compareContent');
            
            compareContent.innerHTML = `
                <div class="text-center py-5">
                    <div class="spinner-border text-primary mb-3"></div>
                    <p>Loading comparison for ${selectedIds.length} predictions...</p>
                </div>
            `;
            
            compareModal.show();
            
            // Simulate loading comparison
            setTimeout(() => {
                compareContent.innerHTML = `
                    <h6>Comparing ${selectedIds.length} Predictions</h6>
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>Crop</th>
                                    <th>N</th>
                                    <th>P</th>
                                    <th>K</th>
                                    <th>Temperature</th>
                                    <th>Humidity</th>
                                    <th>pH</th>
                                    <th>Rainfall</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${selectedIds.map(id => `
                                    <tr>
                                        <td>Crop ${id}</td>
                                        <td>${Math.floor(Math.random() * 100)}</td>
                                        <td>${Math.floor(Math.random() * 50)}</td>
                                        <td>${Math.floor(Math.random() * 150)}</td>
                                        <td>${(Math.random() * 20 + 15).toFixed(1)}°C</td>
                                        <td>${Math.floor(Math.random() * 50 + 50)}%</td>
                                        <td>${(Math.random() * 3 + 6).toFixed(1)}</td>
                                        <td>${Math.floor(Math.random() * 300 + 100)} mm</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="alert alert-info mt-3">
                        <i class="fas fa-info-circle me-2"></i>
                        This is a sample comparison. In the full version, this would show actual data with charts.
                    </div>
                `;
            }, 1500);
        });
    }
    
    // Individual prediction actions
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const predictionId = this.dataset.id;
            const modal = new bootstrap.Modal(document.getElementById('viewDetailsModal'));
            const detailsContent = document.getElementById('predictionDetails');
            
            // Show loading
            detailsContent.innerHTML = `
                <div class="text-center py-5">
                    <div class="spinner-border text-primary mb-3"></div>
                    <p>Loading prediction details...</p>
                </div>
            `;
            
            modal.show();
            
            // Simulate loading details
            setTimeout(() => {
                detailsContent.innerHTML = `
                    <div class="prediction-detail-view">
                        <div class="detail-header">
                            <div class="crop-badge">
                                <i class="fas fa-seedling me-2"></i>
                                <strong>Prediction ID:</strong> ${predictionId}
                            </div>
                            <span class="badge bg-success">Confidence: 85%</span>
                        </div>
                        
                        <div class="row mt-4">
                            <div class="col-md-6">
                                <h6>Soil Parameters</h6>
                                <div class="parameter-grid">
                                    <div class="parameter-card">
                                        <div class="parameter-label">Nitrogen (N)</div>
                                        <div class="parameter-value">90 mg/kg</div>
                                    </div>
                                    <div class="parameter-card">
                                        <div class="parameter-label">Phosphorus (P)</div>
                                        <div class="parameter-value">42 mg/kg</div>
                                    </div>
                                    <div class="parameter-card">
                                        <div class="parameter-label">Potassium (K)</div>
                                        <div class="parameter-value">43 mg/kg</div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <h6>Environmental Data</h6>
                                <div class="parameter-grid">
                                    <div class="parameter-card">
                                        <div class="parameter-label">Temperature</div>
                                        <div class="parameter-value">20.9°C</div>
                                    </div>
                                    <div class="parameter-card">
                                        <div class="parameter-label">Humidity</div>
                                        <div class="parameter-value">82%</div>
                                    </div>
                                    <div class="parameter-card">
                                        <div class="parameter-label">pH Level</div>
                                        <div class="parameter-value">6.5</div>
                                    </div>
                                    <div class="parameter-card">
                                        <div class="parameter-label">Rainfall</div>
                                        <div class="parameter-value">202.9 mm</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="recommendation mt-4">
                            <h6>Recommendation</h6>
                            <div class="alert alert-success">
                                <h5><i class="fas fa-check-circle me-2"></i>Recommended Crop: Rice</h5>
                                <p class="mb-0">Based on the input parameters, rice is the most suitable crop with 85% confidence.</p>
                            </div>
                        </div>
                        
                        <div class="detail-footer mt-4 pt-3 border-top">
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>
                                Predicted on: January 13, 2024 at 14:30 PM
                            </small>
                        </div>
                    </div>
                `;
            }, 1000);
        });
    });
    
    // Repeat prediction
    document.querySelectorAll('.repeat-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const predictionId = this.dataset.id;
            if (confirm('Repeat this prediction with the same parameters?')) {
                // Redirect to predict page with parameters
                window.location.href = `/predict/?repeat=${predictionId}`;
            }
        });
    });
    
    // Delete single prediction
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const predictionId = this.dataset.id;
            const row = this.closest('.prediction-row');
            const cropName = row.querySelector('strong').textContent;
            
            const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
            const confirmBtn = document.getElementById('confirmDelete');
            
            // Set up confirmation
            confirmBtn.onclick = function() {
                // Show loading
                row.style.opacity = '0.5';
                row.style.pointerEvents = 'none';
                
                // Simulate deletion
                setTimeout(() => {
                    row.remove();
                    modal.hide();
                    alert(`Prediction for ${cropName} deleted successfully!`);
                }, 1000);
            };
            
            modal.show();
        });
    });
    
    // Quick actions
    document.getElementById('exportAll')?.addEventListener('click', function() {
        this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Exporting...';
        setTimeout(() => {
            alert('All prediction history exported successfully!');
            this.innerHTML = '<i class="fas fa-download me-2"></i>Export All Data';
        }, 1500);
    });
    
    document.getElementById('compareMultiple')?.addEventListener('click', function() {
        alert('Select 2-5 predictions from the table and click "Compare" to start comparison.');
    });
    
    document.getElementById('analyzePatterns')?.addEventListener('click', function() {
        this.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Analyzing...';
        setTimeout(() => {
            alert('AI Analysis Complete!\n\nInsights:\n1. Your most successful crop is Rice (85% success rate)\n2. Best planting time: March-April\n3. Recommended soil improvement: Increase Potassium levels');
            this.innerHTML = '<i class="fas fa-magic me-2"></i>Analyze Patterns';
        }, 2000);
    });
    
    // Search functionality
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                const searchTerm = this.value.toLowerCase();
                document.querySelectorAll('.prediction-row').forEach(row => {
                    const cropName = row.querySelector('strong').textContent.toLowerCase();
                    if (cropName.includes(searchTerm) || searchTerm === '') {
                        row.style.display = '';
                    } else {
                        row.style.display = 'none';
                    }
                });
            }, 300);
        });
    }
});