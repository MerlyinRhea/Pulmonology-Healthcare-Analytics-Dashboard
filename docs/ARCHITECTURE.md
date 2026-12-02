# 🏗️ System Architecture
## Pulmonology Healthcare Analytics Dashboard

## Overview

The Pulmonology Dashboard is built using a modern, scalable architecture separating concerns between frontend and backend systems.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT BROWSER                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Frontend (index.html)                    │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  JavaScript Application (app.js)               │  │   │
│  │  │  • Authentication Manager                      │  │   │
│  │  │  • Dashboard Controller                        │  │   │
│  │  │  • Chart Rendering Engine                      │  │   │
│  │  │  • API Client (DashboardAPI)                   │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  CSS Styling (styles.css)                      │  │   │
│  │  │  • Responsive Design                           │  │   │
│  │  │  • Component Styles                            │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ HTTP/HTTPS
                      │ REST API Calls
                      │ JWT Token
                      │
┌─────────────────────▼───────────────────────────────────────┐
│                     BACKEND SERVER                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            Express.js API Server                      │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Authentication Layer                          │  │   │
│  │  │  • JWT Generation & Verification              │  │   │
│  │  │  • Password Hashing (bcrypt)                  │  │   │
│  │  │  • Token Middleware                           │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  API Routes                                    │  │   │
│  │  │  • /api/auth/*        - Authentication        │  │   │
│  │  │  • /api/upload/*      - File Upload           │  │   │
│  │  │  • /api/dashboard/*   - Dashboard Data        │  │   │
│  │  │  • /api/analytics/*   - Analytics             │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Business Logic Layer                          │  │   │
│  │  │  • Risk Score Calculation                     │  │   │
│  │  │  • Adherence Analysis                         │  │   │
│  │  │  • Forecast Generation                        │  │   │
│  │  │  • Data Aggregation                          │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  File Processing Layer                         │  │   │
│  │  │  • CSV Parser (csv-parser)                    │  │   │
│  │  │  • Multer File Upload                         │  │   │
│  │  │  • Data Validation                            │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            Data Storage (In-Memory)                   │   │
│  │  • Users Array                                        │   │
│  │  • Medications Data                                   │   │
│  │  • Patients Data                                      │   │
│  │  • Conditions Data                                    │   │
│  │  (Replace with Database in Production)                │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### Frontend Components

#### 1. **Authentication Module**
- Login page with credential validation
- JWT token storage in localStorage
- Session management
- Automatic token verification

#### 2. **File Upload Module**
- Multi-file CSV upload interface
- File validation
- Progress tracking
- Success/error notifications

#### 3. **Dashboard Views**
- **Overview**: KPI cards, summary charts
- **Readmission Risk**: Risk analysis, patient tables
- **Drug Forecast**: Demand prediction, trends
- **Effectiveness**: Medication outcomes, adherence

#### 4. **Visualization Engine**
- Chart.js integration
- Dynamic data binding
- Interactive charts
- Export capabilities (PDF, Excel)

#### 5. **API Client (DashboardAPI)**
```javascript
class DashboardAPI {
    - login()
    - verifyToken()
    - uploadMedications()
    - uploadPatients()
    - uploadConditions()
    - getOverview()
    - getReadmissionRisk()
    - getDrugForecast()
    - getEffectiveness()
    - getFilteredData()
}
```

### Backend Components

#### 1. **API Server (server.js)**
- Express.js framework
- CORS middleware
- JSON body parser
- Error handling middleware

#### 2. **Authentication System**
```javascript
- JWT token generation
- Password hashing (bcrypt)
- Token verification middleware
- Session management
```

#### 3. **File Upload System**
```javascript
- Multer configuration
- CSV parsing (csv-parser)
- File type validation
- Temporary file cleanup
```

#### 4. **Business Logic**
```javascript
Functions:
- calculateRefillsMissed()
- calculateRiskScore()
- calculateAdherence()
- calculateOverviewStats()
- calculateReadmissionRisk()
- calculateDrugForecast()
- calculateEffectiveness()
- filterData()
```

## Data Flow

### 1. Authentication Flow
```
User Login Request
    ↓
Frontend: POST /api/auth/login
    ↓
Backend: Validate credentials
    ↓
Backend: Generate JWT token
    ↓
Frontend: Store token in localStorage
    ↓
Frontend: Redirect to upload page
```

### 2. File Upload Flow
```
User selects CSV file
    ↓
Frontend: POST /api/upload/{type}
    ↓
Backend: Receive file via multer
    ↓
Backend: Parse CSV with csv-parser
    ↓
Backend: Process & enrich data
    ↓
Backend: Store in memory
    ↓
Frontend: Show success notification
```

### 3. Dashboard Data Flow
```
User navigates to dashboard
    ↓
Frontend: GET /api/dashboard/{endpoint}
    ↓
Backend: Verify JWT token
    ↓
Backend: Calculate statistics
    ↓
Backend: Return JSON data
    ↓
Frontend: Render charts & tables
```

### 4. Filter Flow
```
User applies filters
    ↓
Frontend: POST /api/dashboard/filter
    ↓
Backend: Filter data by criteria
    ↓
Backend: Recalculate statistics
    ↓
Frontend: Update all visualizations
```

## Security Architecture

### Authentication & Authorization
```
┌──────────────────────────────────────┐
│  Client sends credentials            │
│  username: "demo"                    │
│  password: "demo123"                 │
└──────────────┬───────────────────────┘
               ↓
┌──────────────▼───────────────────────┐
│  Server validates credentials        │
│  bcrypt.compare(password, hash)      │
└──────────────┬───────────────────────┘
               ↓
┌──────────────▼───────────────────────┐
│  Server generates JWT token          │
│  jwt.sign({ id, username }, secret)  │
└──────────────┬───────────────────────┘
               ↓
┌──────────────▼───────────────────────┐
│  Client stores token                 │
│  localStorage.setItem('token')       │
└──────────────┬───────────────────────┘
               ↓
┌──────────────▼───────────────────────┐
│  All API requests include token      │
│  Authorization: Bearer <token>       │
└──────────────┬───────────────────────┘
               ↓
┌──────────────▼───────────────────────┐
│  Server verifies token               │
│  jwt.verify(token, secret)           │
└──────────────────────────────────────┘
```

## Technology Stack

### Frontend
| Component | Technology | Purpose |
|-----------|-----------|---------|
| Core | HTML5, CSS3, ES6+ JavaScript | UI structure |
| Charts | Chart.js | Data visualization |
| Export | jsPDF, SheetJS | Report generation |
| HTTP Client | Fetch API | API communication |

### Backend
| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | Node.js 16+ | Server environment |
| Framework | Express.js | REST API |
| Authentication | JWT, bcryptjs | Security |
| File Processing | Multer, csv-parser | CSV handling |
| Data Storage | In-memory (Arrays/Maps) | Temporary storage |

### DevOps
| Component | Technology | Purpose |
|-----------|-----------|---------|
| Containerization | Docker | Deployment |
| Orchestration | Docker Compose | Multi-container |
| Web Server | Nginx | Static file serving |
| Process Manager | PM2 (optional) | Production |

## Scalability Considerations

### Current Architecture (MVP)
- In-memory data storage
- Single server instance
- Suitable for: <1000 patients, <10 concurrent users

### Production Architecture (Recommended)
```
┌────────────┐
│  Load      │
│  Balancer  │
└─────┬──────┘
      │
      ├──────────┬──────────┬──────────┐
      ↓          ↓          ↓          ↓
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Backend  │ │ Backend  │ │ Backend  │
│ Instance │ │ Instance │ │ Instance │
└────┬─────┘ └────┬─────┘ └────┬─────┘
     └────────────┴────────────┬┘
                               ↓
                    ┌──────────────────┐
                    │   PostgreSQL     │
                    │   Database       │
                    └──────────────────┘
                               ↓
                    ┌──────────────────┐
                    │   Redis Cache    │
                    └──────────────────┘
```

### Recommended Upgrades for Production

1. **Database**: PostgreSQL or MongoDB
2. **Caching**: Redis for session/data caching
3. **File Storage**: AWS S3 or similar
4. **Load Balancing**: Nginx or AWS ALB
5. **Monitoring**: Prometheus + Grafana
6. **Logging**: ELK Stack
7. **API Gateway**: Kong or AWS API Gateway

## Performance Optimization

### Frontend
- Code splitting
- Lazy loading charts
- Image optimization
- Browser caching
- Minification/compression

### Backend
- Database indexing
- Query optimization
- Caching strategies
- Connection pooling
- Rate limiting

## Monitoring & Logging

### Metrics to Track
- API response times
- Error rates
- User sessions
- File upload success rate
- Database query performance

### Logging Strategy
```
Request → API Endpoint → Log Entry
                         ↓
              [timestamp][level][user][action][result]
```

## Deployment Architecture

### Docker Deployment
```
docker-compose.yml
    ├── backend service (Node.js)
    ├── frontend service (Nginx)
    ├── database service (PostgreSQL) [optional]
    └── redis service (Redis) [optional]
```

### Cloud Deployment Options

1. **AWS**
   - EC2 for backend
   - S3 + CloudFront for frontend
   - RDS for database
   - ElastiCache for Redis

2. **Google Cloud**
   - Cloud Run for backend
   - Cloud Storage for frontend
   - Cloud SQL for database

3. **Azure**
   - App Service for backend
   - Static Web Apps for frontend
   - Azure Database for PostgreSQL

## Future Enhancements

1. **Real-time Updates**: WebSocket integration
2. **Advanced Analytics**: Machine learning predictions
3. **Mobile App**: React Native companion app
4. **Multi-tenancy**: Hospital/clinic isolation
5. **FHIR Integration**: Healthcare data standards
6. **Audit Logging**: Compliance tracking
7. **Advanced Security**: 2FA, SSO integration

---

**Last Updated**: November 2025  
**Version**: 1.0.0
