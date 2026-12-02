// ========================================
// PULMONOLOGY DASHBOARD - FRONTEND API CLIENT
// ========================================
// Handles all communication with the backend API

class DashboardAPI {
    constructor(baseURL = 'http://localhost:3000') {
        this.baseURL = baseURL;
        this.token = localStorage.getItem('authToken');
    }

    // ========================================
    // AUTHENTICATION METHODS
    // ========================================

    async login(username, password) {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.token = data.token;
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                return { success: true, user: data.user };
            } else {
                return { success: false, error: data.error };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Network error during login' };
        }
    }

    async verifyToken() {
        try {
            const response = await fetch(`${this.baseURL}/api/auth/verify`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            return response.ok;
        } catch (error) {
            console.error('Token verification error:', error);
            return false;
        }
    }

    logout() {
        this.token = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/';
    }

    getAuthHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`
        };
    }

    // ========================================
    // FILE UPLOAD METHODS
    // ========================================

    async uploadMedications(file) {
        return this.uploadFile('/api/upload/medications', file);
    }

    async uploadPatients(file) {
        return this.uploadFile('/api/upload/patients', file);
    }

    async uploadConditions(file) {
        return this.uploadFile('/api/upload/conditions', file);
    }

    async uploadFile(endpoint, file) {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                return { success: true, data };
            } else {
                return { success: false, error: data.error };
            }
        } catch (error) {
            console.error('Upload error:', error);
            return { success: false, error: 'Network error during upload' };
        }
    }

    // ========================================
    // DASHBOARD DATA METHODS
    // ========================================

    async getOverview() {
        try {
            const response = await fetch(`${this.baseURL}/api/dashboard/overview`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch overview data');
            }
        } catch (error) {
            console.error('Error fetching overview:', error);
            return null;
        }
    }

    async getReadmissionRisk() {
        try {
            const response = await fetch(`${this.baseURL}/api/dashboard/readmission`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch readmission risk data');
            }
        } catch (error) {
            console.error('Error fetching readmission risk:', error);
            return null;
        }
    }

    async getDrugForecast() {
        try {
            const response = await fetch(`${this.baseURL}/api/dashboard/forecast`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch drug forecast data');
            }
        } catch (error) {
            console.error('Error fetching drug forecast:', error);
            return null;
        }
    }

    async getEffectiveness() {
        try {
            const response = await fetch(`${this.baseURL}/api/dashboard/effectiveness`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch effectiveness data');
            }
        } catch (error) {
            console.error('Error fetching effectiveness:', error);
            return null;
        }
    }

    async getFilteredData(filters) {
        try {
            const response = await fetch(`${this.baseURL}/api/dashboard/filter`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                body: JSON.stringify(filters)
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch filtered data');
            }
        } catch (error) {
            console.error('Error fetching filtered data:', error);
            return null;
        }
    }

    // ========================================
    // ANALYTICS METHODS
    // ========================================

    async getTopMedications() {
        try {
            const response = await fetch(`${this.baseURL}/api/analytics/top-medications`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch top medications');
            }
        } catch (error) {
            console.error('Error fetching top medications:', error);
            return null;
        }
    }

    async getDemographics() {
        try {
            const response = await fetch(`${this.baseURL}/api/analytics/demographics`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Failed to fetch demographics');
            }
        } catch (error) {
            console.error('Error fetching demographics:', error);
            return null;
        }
    }
}

// ========================================
// DASHBOARD CONTROLLER
// ========================================

class DashboardController {
    constructor() {
        this.api = new DashboardAPI();
        this.currentFilters = {
            condition: 'all',
            riskLevel: 'all',
            dateRange: 'all'
        };
        this.charts = {};
    }

    // ========================================
    // INITIALIZATION
    // ========================================

    async init() {
        // Check authentication
        const isAuthenticated = await this.api.verifyToken();
        
        if (!isAuthenticated) {
            this.showLoginPage();
            return;
        }

        this.showDashboard();
        this.setupEventListeners();
    }

    showLoginPage() {
        document.getElementById('loginPage').style.display = 'flex';
        document.getElementById('uploadPage').style.display = 'none';
        document.getElementById('dashboard').classList.remove('active');
    }

    showDashboard() {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('uploadPage').style.display = 'none';
        document.getElementById('dashboard').classList.add('active');
    }

    // ========================================
    // EVENT LISTENERS
    // ========================================

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            this.api.logout();
        });

        // Filter changes
        document.querySelectorAll('.filter-select').forEach(select => {
            select.addEventListener('change', () => this.applyFilters());
        });

        // File uploads
        document.getElementById('medicationsFile')?.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files[0], 'medications');
        });

        document.getElementById('patientsFile')?.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files[0], 'patients');
        });

        document.getElementById('conditionsFile')?.addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files[0], 'conditions');
        });

        // Tab navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const screenId = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.showScreen(screenId);
            });
        });
    }

    // ========================================
    // AUTHENTICATION
    // ========================================

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');

        const result = await this.api.login(username, password);

        if (result.success) {
            this.showUploadPage();
        } else {
            errorDiv.textContent = result.error || 'Login failed';
            errorDiv.classList.add('show');
        }
    }

    showUploadPage() {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('uploadPage').classList.add('active');
    }

    // ========================================
    // FILE UPLOAD
    // ========================================

    async handleFileUpload(file, type) {
        if (!file) return;

        this.showLoading('Uploading file...');

        let result;
        switch (type) {
            case 'medications':
                result = await this.api.uploadMedications(file);
                break;
            case 'patients':
                result = await this.api.uploadPatients(file);
                break;
            case 'conditions':
                result = await this.api.uploadConditions(file);
                break;
        }

        this.hideLoading();

        if (result.success) {
            this.showNotification(`${type} uploaded successfully!`, 'success');
            // Check if all files are uploaded
            this.checkUploadStatus();
        } else {
            this.showNotification(result.error || 'Upload failed', 'error');
        }
    }

    checkUploadStatus() {
        // Logic to check if all required files are uploaded
        // If yes, show "Continue to Dashboard" button
    }

    // ========================================
    // DASHBOARD UPDATES
    // ========================================

    async loadDashboardData() {
        this.showLoading('Loading dashboard data...');

        await Promise.all([
            this.updateOverview(),
            this.updateReadmission(),
            this.updateForecast(),
            this.updateEffectiveness()
        ]);

        this.hideLoading();
    }

    async updateOverview() {
        const data = await this.api.getOverview();
        if (!data) return;

        // Update KPIs
        document.getElementById('overviewKPIs').innerHTML = `
            <div class="kpi-card danger">
                <div class="kpi-label">30-day Readmission Rate</div>
                <div class="kpi-value">${data.readmissionRate}%</div>
            </div>
            <div class="kpi-card warning">
                <div class="kpi-label">High-Risk Patients</div>
                <div class="kpi-value">${data.highRiskCount}</div>
            </div>
            <div class="kpi-card success">
                <div class="kpi-label">Medication Adherence</div>
                <div class="kpi-value">${data.adherenceRate}%</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">Total Patients</div>
                <div class="kpi-value">${data.totalPatients}</div>
            </div>
        `;

        // Update charts
        this.updateOverviewCharts(data);
    }

    async updateReadmission() {
        const data = await this.api.getReadmissionRisk();
        if (!data) return;

        // Update readmission risk visualization
        this.updateReadmissionCharts(data);
    }

    async updateForecast() {
        const data = await this.api.getDrugForecast();
        if (!data) return;

        // Update forecast charts
        this.updateForecastCharts(data);
    }

    async updateEffectiveness() {
        const data = await this.api.getEffectiveness();
        if (!data) return;

        // Update effectiveness charts
        this.updateEffectivenessCharts(data);
    }

    // ========================================
    // FILTERS
    // ========================================

    async applyFilters() {
        this.currentFilters = {
            condition: document.getElementById('conditionFilter')?.value || 'all',
            riskLevel: document.getElementById('riskFilter')?.value || 'all',
            dateRange: document.getElementById('dateFilter')?.value || 'all'
        };

        const filteredData = await this.api.getFilteredData(this.currentFilters);
        
        if (filteredData) {
            this.updateAllDashboards(filteredData.data);
        }
    }

    updateAllDashboards(data) {
        // Update all dashboard sections with filtered data
        // Implementation depends on your specific charts and displays
    }

    // ========================================
    // SCREEN NAVIGATION
    // ========================================

    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.page-content').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show selected screen
        document.getElementById(screenId)?.classList.add('active');

        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        event.target.classList.add('active');
    }

    // ========================================
    // UTILITY METHODS
    // ========================================

    showLoading(message = 'Loading...') {
        const loading = document.getElementById('loading');
        const loadingText = document.getElementById('loadingText');
        if (loading) {
            loadingText.textContent = message;
            loading.classList.add('show');
        }
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.classList.remove('show');
        }
    }

    showNotification(message, type = 'info') {
        // Create and show notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    updateOverviewCharts(data) {
        // Implementation for Chart.js charts
        // Use data to create/update charts
    }

    updateReadmissionCharts(data) {
        // Implementation for readmission risk charts
    }

    updateForecastCharts(data) {
        // Implementation for forecast charts
    }

    updateEffectivenessCharts(data) {
        // Implementation for effectiveness charts
    }
}

// ========================================
// INITIALIZE APPLICATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new DashboardController();
    dashboard.init();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DashboardAPI, DashboardController };
}
