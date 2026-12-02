# 🚀 Quick Start Guide
## Pulmonology Healthcare Analytics Dashboard

This guide will help you get the dashboard up and running in 10 minutes.

## 📦 What You Get

- **Backend API** - Node.js + Express server with JWT authentication
- **Frontend** - Responsive dashboard with Chart.js visualizations
- **Docker Support** - Containerized deployment ready
- **CSV Upload** - Easy data import functionality
- **Real-time Analytics** - Patient risk, medication adherence, forecasting

## ⚡ Quick Start (3 Options)

### Option 1: Docker (Recommended)

```bash
# 1. Ensure Docker and Docker Compose are installed
docker --version
docker-compose --version

# 2. Navigate to project directory
cd pulmonology-dashboard

# 3. Start everything with one command
docker-compose up -d

# 4. Access the application
# Frontend: http://localhost:8080
# Backend API: http://localhost:3000

# Login credentials:
# Username: demo
# Password: demo123
```

### Option 2: Manual Setup

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set JWT_SECRET
npm start
```

**Frontend:**
```bash
cd frontend
# Serve with any static file server:
python -m http.server 8080
# OR
npx http-server -p 8080
# OR use VS Code Live Server
```

### Option 3: Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npx http-server -p 8080
```

## 📊 Testing the Dashboard

1. **Login** with credentials: `demo` / `demo123`

2. **Upload CSV Files:**
   - medications.csv
   - patients.csv
   - conditions.csv

3. **Explore Dashboards:**
   - Overview - Key metrics and trends
   - Readmission Risk - Patient risk analysis
   - Drug Forecast - Medication demand prediction
   - Effectiveness - Treatment outcome analysis

## 🔧 Configuration

### Environment Variables (Backend)

Create `.env` file in `backend/` directory:

```env
PORT=3000
JWT_SECRET=your-secret-key-minimum-32-characters
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:8080
```

### API Endpoint (Frontend)

Update in `frontend/js/app.js`:

```javascript
class DashboardAPI {
    constructor(baseURL = 'http://localhost:3000') {
        // Change to your production API URL
    }
}
```

## 📁 Project Structure

```
pulmonology-dashboard/
├── backend/
│   ├── server.js              # Main API server
│   ├── package.json           # Dependencies
│   ├── Dockerfile             # Docker config
│   └── .env.example          # Environment template
│
├── frontend/
│   ├── index.html            # Main page
│   ├── css/
│   │   └── styles.css        # Styling
│   ├── js/
│   │   └── app.js           # Main application logic
│   ├── Dockerfile            # Docker config
│   └── nginx.conf           # Nginx config
│
├── docker-compose.yml         # Docker orchestration
└── README.md                 # Full documentation
```

## 🔐 Default Credentials

```
Username: demo
Password: demo123
```

**⚠️ Change these in production!**

## 📝 CSV File Requirements

### medications.csv
```csv
PATIENT,DESCRIPTION,START,STOP,DISPENSES,REASONDESCRIPTION
patient-001,Albuterol,2024-01-01,2024-06-01,6,Asthma
```

### patients.csv
```csv
Id,BIRTHDATE,GENDER,RACE,ETHNICITY
patient-001,1980-05-15,Male,White,Non-Hispanic
```

### conditions.csv
```csv
PATIENT,DESCRIPTION,START,STOP
patient-001,Asthma,2024-01-01,
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify token

### Data Upload
- `POST /api/upload/medications` - Upload medications CSV
- `POST /api/upload/patients` - Upload patients CSV
- `POST /api/upload/conditions` - Upload conditions CSV

### Analytics
- `GET /api/dashboard/overview` - Overview statistics
- `GET /api/dashboard/readmission` - Readmission risk data
- `GET /api/dashboard/forecast` - Drug forecast
- `GET /api/dashboard/effectiveness` - Effectiveness metrics
- `POST /api/dashboard/filter` - Get filtered data

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in backend/.env
PORT=3001

# Or kill process using port
lsof -ti:3000 | xargs kill -9
```

### CORS Errors
- Ensure backend is running
- Check `ALLOWED_ORIGINS` in `.env`
- Verify API URL in `frontend/js/app.js`

### Docker Issues
```bash
# Stop and remove containers
docker-compose down

# Rebuild images
docker-compose build --no-cache

# Start fresh
docker-compose up -d
```

### Authentication Fails
- Clear browser localStorage
- Verify JWT_SECRET is set in `.env`
- Check browser console for errors

## 📊 Sample Data

Need test data? Use the Synthea™ Patient Generator:

1. Visit: https://synthetichealth.github.io/synthea/
2. Generate synthetic patient data
3. Export as CSV format
4. Upload to dashboard

## 🚢 Deployment

### Heroku (Backend)
```bash
heroku create your-app-name
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

### Netlify (Frontend)
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### AWS / GCP / Azure
See main README.md for detailed cloud deployment guides.

## 📞 Support

- 📧 Email: support@pulmonologydashboard.com
- 🐛 Issues: GitHub Issues
- 📖 Docs: See README.md

## 🎯 Next Steps

1. ✅ Set up environment variables
2. ✅ Change default credentials
3. ✅ Upload real data
4. ✅ Customize visualizations
5. ✅ Deploy to production
6. ✅ Set up monitoring
7. ✅ Configure backups

## 💡 Tips

- Use Chrome DevTools for debugging
- Check browser console for errors
- Monitor backend logs: `docker-compose logs -f backend`
- Enable HTTPS in production
- Set up database for production use
- Implement rate limiting
- Add user management

---

**Ready to start?** Run `docker-compose up -d` and visit http://localhost:8080

Need help? Check the full README.md or contact support.
