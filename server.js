// ========================================
// PULMONOLOGY DASHBOARD - BACKEND API
// ========================================
// Node.js + Express Backend Server
// Handles data processing, authentication, and API endpoints

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ========================================
// MIDDLEWARE
// ========================================
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = './uploads';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv') {
            cb(null, true);
        } else {
            cb(new Error('Only CSV files are allowed'));
        }
    }
});

// ========================================
// AUTHENTICATION MIDDLEWARE
// ========================================
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// ========================================
// IN-MEMORY DATA STORE (Use Database in Production)
// ========================================
const users = [
    {
        id: 1,
        username: 'demo',
        password: bcrypt.hashSync('demo123', 10), // Hashed password
        email: 'demo@pulmonology.com'
    }
];

let dashboardData = {
    medications: [],
    patients: [],
    conditions: []
};

// ========================================
// AUTHENTICATION ENDPOINTS
// ========================================

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const user = users.find(u => u.username === username);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during login' });
    }
});

// Verify token endpoint
app.get('/api/auth/verify', authenticateToken, (req, res) => {
    res.json({ valid: true, user: req.user });
});

// ========================================
// FILE UPLOAD ENDPOINTS
// ========================================

// Upload medications CSV
app.post('/api/upload/medications', authenticateToken, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const medications = [];
        
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (row) => {
                medications.push(row);
            })
            .on('end', () => {
                // Process and enrich medication data
                dashboardData.medications = medications.map((med, index) => ({
                    ...med,
                    id: index + 1,
                    refillsMissed: calculateRefillsMissed(med),
                    riskScore: calculateRiskScore(med),
                    adherenceRate: calculateAdherence(med)
                }));

                // Clean up uploaded file
                fs.unlinkSync(req.file.path);

                res.json({
                    success: true,
                    message: 'Medications data uploaded successfully',
                    count: medications.length
                });
            })
            .on('error', (error) => {
                res.status(500).json({ error: 'Error processing CSV file' });
            });
    } catch (error) {
        res.status(500).json({ error: 'Server error during upload' });
    }
});

// Upload patients CSV
app.post('/api/upload/patients', authenticateToken, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const patients = [];
        
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (row) => {
                patients.push(row);
            })
            .on('end', () => {
                dashboardData.patients = patients;

                fs.unlinkSync(req.file.path);

                res.json({
                    success: true,
                    message: 'Patients data uploaded successfully',
                    count: patients.length
                });
            })
            .on('error', (error) => {
                res.status(500).json({ error: 'Error processing CSV file' });
            });
    } catch (error) {
        res.status(500).json({ error: 'Server error during upload' });
    }
});

// Upload conditions CSV
app.post('/api/upload/conditions', authenticateToken, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const conditions = [];
        
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (row) => {
                conditions.push(row);
            })
            .on('end', () => {
                dashboardData.conditions = conditions;

                fs.unlinkSync(req.file.path);

                res.json({
                    success: true,
                    message: 'Conditions data uploaded successfully',
                    count: conditions.length
                });
            })
            .on('error', (error) => {
                res.status(500).json({ error: 'Error processing CSV file' });
            });
    } catch (error) {
        res.status(500).json({ error: 'Server error during upload' });
    }
});

// ========================================
// DASHBOARD DATA ENDPOINTS
// ========================================

// Get overview statistics
app.get('/api/dashboard/overview', authenticateToken, (req, res) => {
    try {
        const stats = calculateOverviewStats(dashboardData.medications);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating overview statistics' });
    }
});

// Get readmission risk data
app.get('/api/dashboard/readmission', authenticateToken, (req, res) => {
    try {
        const riskData = calculateReadmissionRisk(dashboardData.medications);
        res.json(riskData);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating readmission risk' });
    }
});

// Get drug forecast data
app.get('/api/dashboard/forecast', authenticateToken, (req, res) => {
    try {
        const forecastData = calculateDrugForecast(dashboardData.medications);
        res.json(forecastData);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating drug forecast' });
    }
});

// Get effectiveness data
app.get('/api/dashboard/effectiveness', authenticateToken, (req, res) => {
    try {
        const effectivenessData = calculateEffectiveness(dashboardData.medications);
        res.json(effectivenessData);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating effectiveness' });
    }
});

// Get filtered data
app.post('/api/dashboard/filter', authenticateToken, (req, res) => {
    try {
        const { condition, riskLevel, dateRange } = req.body;
        const filtered = filterData(dashboardData.medications, { condition, riskLevel, dateRange });
        res.json({ data: filtered, count: filtered.length });
    } catch (error) {
        res.status(500).json({ error: 'Error filtering data' });
    }
});

// ========================================
// ANALYTICS ENDPOINTS
// ========================================

// Get top medications
app.get('/api/analytics/top-medications', authenticateToken, (req, res) => {
    try {
        const topMeds = getTopMedications(dashboardData.medications);
        res.json(topMeds);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating top medications' });
    }
});

// Get patient demographics
app.get('/api/analytics/demographics', authenticateToken, (req, res) => {
    try {
        const demographics = calculateDemographics(dashboardData.patients);
        res.json(demographics);
    } catch (error) {
        res.status(500).json({ error: 'Error calculating demographics' });
    }
});

// ========================================
// HELPER FUNCTIONS
// ========================================

function calculateRefillsMissed(medication) {
    const start = new Date(medication.START);
    const stop = medication.STOP ? new Date(medication.STOP) : new Date();
    const daysDiff = Math.floor((stop - start) / (1000 * 60 * 60 * 24));
    const expectedRefills = Math.floor(daysDiff / 30);
    const actualDispenses = parseInt(medication.DISPENSES) || 0;
    return Math.max(0, expectedRefills - actualDispenses);
}

function calculateRiskScore(medication) {
    const missed = calculateRefillsMissed(medication);
    if (missed >= 3) return 'High';
    if (missed >= 1) return 'Medium';
    return 'Low';
}

function calculateAdherence(medication) {
    const missed = calculateRefillsMissed(medication);
    const total = parseInt(medication.DISPENSES) || 1;
    const adherence = ((total - missed) / total) * 100;
    return Math.max(0, Math.min(100, adherence));
}

function calculateOverviewStats(medications) {
    const totalPatients = new Set(medications.map(m => m.PATIENT)).size;
    const highRiskCount = medications.filter(m => calculateRiskScore(m) === 'High').length;
    const adherentCount = medications.filter(m => calculateRefillsMissed(m) === 0).length;
    const adherenceRate = medications.length > 0 ? 
        ((adherentCount / medications.length) * 100).toFixed(1) : 0;

    return {
        totalPatients,
        highRiskCount,
        adherenceRate: parseFloat(adherenceRate),
        readmissionRate: 12.5, // Mock data - would be calculated from actual readmission records
        totalMedications: medications.length
    };
}

function calculateReadmissionRisk(medications) {
    const riskByCondition = {};
    
    medications.forEach(med => {
        const condition = med.REASONDESCRIPTION || 'Unknown';
        const risk = calculateRiskScore(med);
        
        if (!riskByCondition[condition]) {
            riskByCondition[condition] = { High: 0, Medium: 0, Low: 0 };
        }
        riskByCondition[condition][risk]++;
    });

    return riskByCondition;
}

function calculateDrugForecast(medications) {
    const forecastByDrug = {};
    
    medications.forEach(med => {
        const drug = med.DESCRIPTION;
        if (!forecastByDrug[drug]) {
            forecastByDrug[drug] = {
                totalDispenses: 0,
                avgRefills: 0,
                demand: 0
            };
        }
        
        forecastByDrug[drug].totalDispenses += parseInt(med.DISPENSES) || 0;
    });

    return forecastByDrug;
}

function calculateEffectiveness(medications) {
    const effectivenessByDrug = {};
    
    medications.forEach(med => {
        const drug = med.DESCRIPTION;
        const adherence = calculateAdherence(med);
        
        if (!effectivenessByDrug[drug]) {
            effectivenessByDrug[drug] = {
                count: 0,
                totalAdherence: 0,
                avgAdherence: 0
            };
        }
        
        effectivenessByDrug[drug].count++;
        effectivenessByDrug[drug].totalAdherence += adherence;
        effectivenessByDrug[drug].avgAdherence = 
            effectivenessByDrug[drug].totalAdherence / effectivenessByDrug[drug].count;
    });

    return effectivenessByDrug;
}

function filterData(medications, filters) {
    return medications.filter(med => {
        if (filters.condition && filters.condition !== 'all') {
            if (med.REASONDESCRIPTION !== filters.condition) return false;
        }
        
        if (filters.riskLevel && filters.riskLevel !== 'all') {
            if (calculateRiskScore(med) !== filters.riskLevel) return false;
        }
        
        return true;
    });
}

function getTopMedications(medications) {
    const counts = {};
    
    medications.forEach(med => {
        const name = med.DESCRIPTION;
        if (name && name.trim() !== '') {
            counts[name] = (counts[name] || 0) + (parseInt(med.DISPENSES) || 1);
        }
    });
    
    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([name, count]) => ({ name, count }));
}

function calculateDemographics(patients) {
    const ageGroups = { '0-18': 0, '19-35': 0, '36-50': 0, '51-65': 0, '65+': 0 };
    const genderCount = { Male: 0, Female: 0, Other: 0 };
    
    patients.forEach(patient => {
        if (patient.BIRTHDATE) {
            const age = new Date().getFullYear() - new Date(patient.BIRTHDATE).getFullYear();
            if (age <= 18) ageGroups['0-18']++;
            else if (age <= 35) ageGroups['19-35']++;
            else if (age <= 50) ageGroups['36-50']++;
            else if (age <= 65) ageGroups['51-65']++;
            else ageGroups['65+']++;
        }
        
        if (patient.GENDER) {
            genderCount[patient.GENDER] = (genderCount[patient.GENDER] || 0) + 1;
        }
    });
    
    return { ageGroups, genderCount };
}

// ========================================
// ERROR HANDLING
// ========================================
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ========================================
// START SERVER
// ========================================
app.listen(PORT, () => {
    console.log(`🚀 Pulmonology Dashboard Backend running on port ${PORT}`);
    console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

module.exports = app;
