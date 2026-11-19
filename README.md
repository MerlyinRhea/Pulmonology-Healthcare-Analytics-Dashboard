# Pulmonology Healthcare Analytics Dashboard

A healthcare analytics **prototype** exploring medication utilization, refill-based risk indicators, and respiratory-condition reporting through an interactive dashboard.

> **Portfolio / research demonstration only.** This is not a clinically validated system, and no risk indicator or forecast should be used to make patient-care decisions.

## Project objective

Explore how healthcare teams could use data visualization and simple analytical rules to review medication records, respiratory conditions, adherence proxies, and utilization patterns.

## Technologies

- Frontend: HTML, CSS, JavaScript, Chart.js
- Backend: Node.js, Express, REST API
- Data ingestion: CSV uploads using Multer and csv-parser
- Demonstration authentication: JWT and bcryptjs
- Reporting libraries referenced in the frontend: jsPDF and SheetJS

## Repository contents

```text
backend/                      Express API, dependencies, backend Dockerfile
frontend/                     Modular web UI (work in progress)
  css/styles.css
  js/app.js
  index.html
standalone/                   Original single-file HTML dashboard
  Pulmonology_Dashboard_CLEAN_RISK.html
docs/                         Original architecture, setup, package notes,
                              and Docker Compose reference
README.md                     This GitHub overview
.gitignore                    Excludes dependencies, environment secrets, uploads
```

## What the prototype explores

- **Patient / medication overview:** summarizes uploaded medication records and distinct patient identifiers.
- **Refill-based indicators:** assigns High/Medium/Low categories based on estimated missed refills; these are *heuristics*, not validated readmission probabilities.
- **Medication utilization:** groups dispensing counts by medication. The backend function labeled `calculateDrugForecast` currently aggregates historical dispenses; it does **not** implement a statistical forecast.
- **Medication adherence proxy:** estimates adherence from dispensing history, not verified patient behavior.
- **Interactive interface:** designed for charts, filtering and CSV upload.

## How to explore

### Standalone UI

Open `standalone/Pulmonology_Dashboard_CLEAN_RISK.html` in a browser to inspect the original dashboard implementation. Some features require suitable example CSV data; no patient dataset is included in this repository.

### Backend API (local)

Install Node.js and run:

```bash
cd backend
npm install
# For local testing, set a unique JWT_SECRET in your environment.
npm start
```

The backend listens on `http://localhost:3000` by default. The source includes a hardcoded `demo`/`demo123` sample account for local demonstrations **only**. Do not expose the demo authentication setup to the public internet.

### Modular frontend — incomplete

The `frontend/index.html` references `js/charts.js` and `js/ai-chat.js`, which were not included in the provided files. Some methods in `frontend/js/app.js` are placeholders. Accordingly, this modular version is **not yet a fully runnable end-to-end application**. The uploaded Docker Compose file is retained in `docs/` for reference only; it needs additional frontend deployment configuration and testing before use.

## Data and safety

- Use **synthetic** or appropriately licensed de-identified sample data only.
- Do not upload real patient records, credentials, access tokens, `.env`, or private datasets to GitHub.
- The reported readmission rate in the backend is a **hardcoded demonstration value**, not derived from patient admissions.
- No model accuracy, medical validation, or real-world clinical impact is claimed.

## Next improvements

1. Complete chart rendering and AI chat modules, or remove unused script references.
2. Correct frontend event binding and test end-to-end CSV uploads.
3. Add clearly labeled synthetic CSV examples and dashboard screenshots.
4. Implement and evaluate a real forecasting method with train/test evaluation.
5. Replace demo credentials and in-memory storage before any deployment.
6. Add reproducible tests, CI, and working container configuration.

## Additional documentation

The `docs/` folder contains original development notes. Some statements in those documents describe **planned or unverified features**; this README is the current, more conservative feature status.
