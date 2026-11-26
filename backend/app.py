
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from backend.duplicate_detection import find_possible_duplicate
from backend.intelligence import analyze_incident
from backend.database import Base, engine, get_db
from backend.models import Incident
from backend.schemas import IncidentCreate, IncidentResponse, IncidentStatusUpdate

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sentinel AI",
    description="AI-Powered Early-Warning & Incident Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Sentinel AI is running!",
        "status": "active"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/incidents", response_model=IncidentResponse)

@app.post("/incidents", response_model=IncidentResponse)
def create_incident(incident: IncidentCreate, db: Session = Depends(get_db)):

    # 1. Analyze the incident
    analysis = analyze_incident(incident.description)

    # 2. Check for possible duplicates BEFORE saving
    existing_incidents = db.query(Incident).all()

    duplicate_result = find_possible_duplicate(
        incident.title,
        incident.description,
        existing_incidents
    )

    # 3. Prepare incident information
    incident_data = incident.model_dump()
    incident_data["category"] = analysis["category"]

    new_incident = Incident(
        **incident_data,
        severity=analysis["severity"],
        priority_score=analysis["priority_score"]
    )

    # 4. Save incident in database
    db.add(new_incident)
    db.commit()
    db.refresh(new_incident)

    # 5. Prepare API response with analysis and duplicate results
    response = IncidentResponse.model_validate(new_incident).model_dump()

    response.update(duplicate_result)

    return response

@app.patch("/incidents/{incident_id}/status", response_model=IncidentResponse)
def update_incident_status(
    incident_id: int,
    update: IncidentStatusUpdate,
    db: Session = Depends(get_db)
):
    allowed_statuses = [
        "Pending Review",
        "Verified",
        "In Progress",
        "Resolved"
    ]

    if update.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Choose a valid incident status."
        )

    incident = db.query(Incident).filter(
        Incident.id == incident_id
    ).first()

    if not incident:
        raise HTTPException(
            status_code=404,
            detail="Incident not found"
        )

    incident.status = update.status

    db.commit()
    db.refresh(incident)

    return incident

@app.get("/incidents")
def get_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).order_by(
        Incident.created_at.desc()
    ).all()

    return incidents

