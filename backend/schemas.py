
from pydantic import BaseModel, ConfigDict
from typing import Optional

class IncidentCreate(BaseModel):
    title: str
    description: str
    category: str = "Unknown"
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class IncidentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: str
    location: str
    latitude: Optional[float]
    longitude: Optional[float]
    severity: str
    priority_score: int
    status: str
    image_path: Optional[str]

    # Duplicate detection fields
    is_possible_duplicate: bool = False
    similarity_score: float = 0.0
    duplicate_incident_id: Optional[int] = None

class IncidentStatusUpdate(BaseModel):
    status: str
