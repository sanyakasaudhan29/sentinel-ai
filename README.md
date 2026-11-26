# Sentinel AI
### AI-Powered Early-Warning & Incident Intelligence Platform

## 1. Project Overview

Sentinel AI is an incident intelligence platform designed to help identify, classify, prioritize, and monitor reported incidents through a centralized dashboard.

It provides an interface for submitting incident reports, analyzing their severity, identifying potentially similar reports, and tracking incident status.

## 2. Problem Statement

During emergencies and unexpected incidents, information can arrive from different sources and may be incomplete, duplicated, or difficult to prioritize.

Without a centralized monitoring system, identifying urgent incidents and tracking their progress can become challenging.

## 3. Proposed Solution

Sentinel AI provides a centralized platform where incident reports can be submitted and processed.

The backend analyzes incident descriptions using a rule-based intelligence engine, assigns categories and severity levels, calculates priority scores, and checks for potentially similar reports.

The frontend presents this information through a dashboard, incident queue, filters, status management, and geographical map.

## 4. Key Features

- Incident reporting with descriptions and location coordinates.
- Automatic incident category classification.
- Severity classification: Critical, High, Medium, and Low.
- Priority scoring from 0–100.
- Potential duplicate detection using text similarity.
- Centralized incident dashboard.
- Incident filtering and priority-based sorting.
- Incident status management.
- Interactive map with geographical incident markers.
- Color-coded incident severity indicators.
- Backend REST API with FastAPI.

## 5. Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS
- React Leaflet
- Leaflet

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic

**Database**
- SQLite

**Development Tools**
- Visual Studio Code
- Git
- GitHub

## 6. Project Structure

```text
sentinel-ai/
│
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── intelligence.py
│   └── duplicate_detection.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 7. Installation and Setup

### Prerequisites
- Python 3.10 or later
- Node.js and npm
- Git

### Backend Setup

Clone the repository:

```bash
git clone https://github.com/sanyakasaudhan29/sentinel-ai.git
cd sentinel-ai
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install fastapi uvicorn sqlalchemy python-multipart pydantic
```

Start the backend:

```bash
uvicorn backend.app:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend:

```text
http://localhost:5173
```

## 8. System Workflow

1. A user submits an incident report.
2. The backend receives and processes the report.
3. The intelligence engine analyzes the description and assigns a category, severity, and priority score.
4. Duplicate detection checks for potentially similar existing reports.
5. The incident is stored in the SQLite database.
6. The dashboard displays the incident and its details.
7. Authorized dashboard users can update incident statuses and monitor reports on the map.

## 9. Intelligence Engine

The current prototype uses rule-based keyword classification and text-similarity comparison.

It is designed to assist incident prioritization and monitoring. Potential duplicate matches are indicators for human review, not proof that two reports describe the same event.

## 10. Limitations

- Classification depends on predefined keywords and rules.
- Duplicate detection uses textual similarity and may produce false matches.
- Map markers require geographical coordinates.
- Incident verification and response decisions require human oversight.
- The current prototype does not perform autonomous emergency dispatch or guarantee incident prediction.

## 11. Team and Contribution

**Project Name:** Sentinel AI  
**Developer:** Sanya Kasaudhan  
**Team Size:** 1 (Solo Developer)

Responsible for project conceptualization, backend development, frontend development, database integration, incident intelligence logic, and dashboard implementation.

## 12. Repository

GitHub: https://github.com/sanyakasaudhan29/sentinel-ai

---

*Sentinel AI — Turning incident reports into actionable intelligence.*