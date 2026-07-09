import json
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

# SQLAlchemy Models
class UserModel(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    role = Column(String, default="planner")  # planner, analyst, manager, admin

class ProjectModel(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    region = Column(String, nullable=True)
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("UserModel")
    sites = relationship("SiteModel", back_populates="project", cascade="all, delete-orphan")

class SiteModel(Base):
    __tablename__ = "sites"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    region = Column(String, nullable=True)
    land_area = Column(Float, nullable=True)  # in hectares
    elevation = Column(Float, nullable=True)  # in meters
    existing_infrastructure = Column(String, nullable=True)  # JSON list
    land_ownership = Column(String, nullable=True)  # Public, Private, Lease
    
    # Suitability results
    suitability_score = Column(Float, nullable=True)
    suitability_category = Column(String, nullable=True)  # Excellent, Highly Suitable, etc.
    
    # Document storage fallback (MongoDB representation)
    details_json = Column(String, nullable=True)  # Stored as JSON string
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    project = relationship("ProjectModel", back_populates="sites")

class NotificationModel(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    type = Column(String, nullable=False)  # weather, risk, suitability, system
    message = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_read = Column(Boolean, default=False)

class ReportModel(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    site_id = Column(Integer, ForeignKey("sites.id"))
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    report_type = Column(String, nullable=False)  # solar, wind, suitability, investment
    content_json = Column(String, nullable=False)


# Pydantic Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    role: str = "planner"

class UserCreate(UserBase):
    password: str

    @field_validator('password')
    @classmethod
    def password_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        return v

    @field_validator('username')
    @classmethod
    def username_validation(cls, v: str) -> str:
        if len(v) < 3:
            raise ValueError('Username must be at least 3 characters long')
        if not v.isalnum():
            raise ValueError('Username must be alphanumeric')
        return v

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class ProjectBase(BaseModel):
    name: str
    region: Optional[str] = None
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    region: Optional[str] = None
    description: Optional[str] = None

class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime
    owner_id: int

    class Config:
        from_attributes = True

class SiteBase(BaseModel):
    name: str
    latitude: float
    longitude: float
    region: Optional[str] = None
    land_area: Optional[float] = None
    elevation: Optional[float] = None
    existing_infrastructure: Optional[List[str]] = None
    land_ownership: Optional[str] = None

class SiteCreate(SiteBase):
    project_id: int

class SiteUpdate(BaseModel):
    name: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    region: Optional[str] = None
    land_area: Optional[float] = None
    elevation: Optional[float] = None
    existing_infrastructure: Optional[List[str]] = None
    land_ownership: Optional[str] = None

class SiteResponse(SiteBase):
    id: int
    project_id: int
    suitability_score: Optional[float] = None
    suitability_category: Optional[str] = None
    details_json: Optional[str] = None
    created_at: datetime
    existing_infrastructure: Optional[List[str]] = None

    @field_validator('existing_infrastructure', mode='before')
    @classmethod
    def parse_infrastructure(cls, v):
        if isinstance(v, str):
            try:
                return json.loads(v)
            except Exception:
                return [v]
        return v

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    project_id: Optional[int] = None
    type: str
    message: str
    created_at: datetime
    is_read: bool

    class Config:
        from_attributes = True

class ReportResponse(BaseModel):
    id: int
    site_id: int
    name: str
    created_at: datetime
    report_type: str
    content_json: str

    class Config:
        from_attributes = True
