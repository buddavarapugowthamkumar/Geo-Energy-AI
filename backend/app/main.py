import json
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

from .models import (
    ProjectModel, SiteModel, NotificationModel, ReportModel, UserModel,
    ProjectCreate, ProjectUpdate, ProjectResponse, SiteCreate, SiteUpdate, SiteResponse, NotificationResponse, ReportResponse, UserResponse, UserCreate, UserUpdate
)
from .database import get_db, init_db, hash_password
from .auth import router as auth_router, get_current_user, RoleChecker
from .engine_environmental import get_environmental_and_gis_data
from .engine_solar import calculate_solar_potential
from .engine_wind import calculate_wind_potential
from .engine_suitability import run_suitability_analysis
from .engine_optimization import optimize_deployment
from .engine_ml import train_ml_models, get_ml_predictions
from .notifications import evaluate_site_hazards_and_trigger_alerts
from .reports import generate_site_report, generate_csv_export, generate_html_print_report

app = FastAPI(
    title="Solar & Wind Deployment Intelligence Platform API",
    description="Backend API for environmental analysis, ML predictions, and site suitability ranking.",
    version="1.0.0"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Authentication Router
app.include_router(auth_router, prefix="/api")

# Pydantic request models for the new workflow
class LocationAnalysisRequest(BaseModel):
    latitude: float
    longitude: float
    project_type: str = "solar"
    land_area: float = 10.0
    land_ownership: str = "Lease"

class SiteSaveRequest(BaseModel):
    name: str
    latitude: float
    longitude: float
    land_area: float
    land_ownership: str
    project_type: str = "solar"

# Startup Event to seed database
@app.on_event("startup")
def startup_event():
    init_db()

# Root test endpoint
@app.get("/")
def read_root():
    return {"status": "operational", "service": "Solar & Wind Deployment Intelligence Platform API"}

# --- Global Dashboard Stats & Activities Endpoint ---
@app.get("/api/stats")
def get_dashboard_stats(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    total_projects = db.query(ProjectModel).count()
    total_sites = db.query(SiteModel).count()
    total_users = db.query(UserModel).count()
    
    # Retrieve recent activities
    recent_activities = []
    latest_projects = db.query(ProjectModel).order_by(ProjectModel.created_at.desc()).limit(3).all()
    for p in latest_projects:
        recent_activities.append({
            "id": f"proj-{p.id}",
            "type": "project",
            "message": f"Project '{p.name}' was created in {p.region or 'Global'}.",
            "timestamp": p.created_at.isoformat() + "Z"
        })
        
    latest_sites = db.query(SiteModel).order_by(SiteModel.created_at.desc()).limit(3).all()
    for s in latest_sites:
        recent_activities.append({
            "id": f"site-{s.id}",
            "type": "site",
            "message": f"Site '{s.name}' registered (Score: {s.suitability_score}%).",
            "timestamp": s.created_at.isoformat() + "Z"
        })
        
    recent_activities.sort(key=lambda x: x["timestamp"], reverse=True)
    recent_activities = recent_activities[:6]
    
    return {
        "total_projects": total_projects,
        "total_sites": total_sites,
        "total_users": total_users,
        "recent_activities": recent_activities
    }

# --- User Management Endpoint (Admin) ---
@app.get("/api/users", response_model=List[UserResponse])
def get_users_list(db: Session = Depends(get_db), current_user: UserModel = Depends(RoleChecker(["admin"]))):
    return db.query(UserModel).all()

@app.post("/api/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user_by_admin(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["admin"]))
):
    db_user = db.query(UserModel).filter(UserModel.username == user_in.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    db_email = db.query(UserModel).filter(UserModel.email == user_in.email).first()
    if db_email:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_pass = hash_password(user_in.password)
    new_user = UserModel(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        role=user_in.role,
        is_active=user_in.is_active,
        hashed_password=hashed_pass
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.put("/api/users/{user_id}", response_model=UserResponse)
def update_user_by_admin(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["admin"]))
):
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user_in.email is not None:
        dup_email = db.query(UserModel).filter(UserModel.email == user_in.email, UserModel.id != user_id).first()
        if dup_email:
            raise HTTPException(status_code=400, detail="Email already registered by another user")
        user.email = user_in.email
        
    if user_in.full_name is not None:
        user.full_name = user_in.full_name
    if user_in.role is not None:
        user.role = user_in.role
    if user_in.is_active is not None:
        user.is_active = user_in.is_active
    if user_in.organization is not None:
        user.organization = user_in.organization
    if user_in.department is not None:
        user.department = user_in.department
    if user_in.designation is not None:
        user.designation = user_in.designation
    if user_in.experience is not None:
        user.experience = user_in.experience
    if user_in.phone_number is not None:
        user.phone_number = user_in.phone_number
    if user_in.country is not None:
        user.country = user_in.country
    if user_in.state is not None:
        user.state = user_in.state
    if user_in.city is not None:
        user.city = user_in.city
    if user_in.profile_picture is not None:
        user.profile_picture = user_in.profile_picture
        
    if user_in.password is not None and user_in.password != "":
        user.hashed_password = hash_password(user_in.password)
        
    db.commit()
    db.refresh(user)
    return user

@app.put("/api/users/profile", response_model=UserResponse)
def update_own_profile(
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    user = current_user
    
    if user_in.role is not None and user_in.role != user.role:
        raise HTTPException(status_code=403, detail="Forbidden: You cannot change your own role")
    if user_in.is_active is not None and user_in.is_active != user.is_active:
        raise HTTPException(status_code=403, detail="Forbidden: You cannot change your own active status")
        
    if user_in.email is not None:
        dup_email = db.query(UserModel).filter(UserModel.email == user_in.email, UserModel.id != user.id).first()
        if dup_email:
            raise HTTPException(status_code=400, detail="Email already registered by another user")
        user.email = user_in.email
        
    if user_in.full_name is not None:
        user.full_name = user_in.full_name
    if user_in.organization is not None:
        user.organization = user_in.organization
    if user_in.department is not None:
        user.department = user_in.department
    if user_in.designation is not None:
        user.designation = user_in.designation
    if user_in.experience is not None:
        user.experience = user_in.experience
    if user_in.phone_number is not None:
        user.phone_number = user_in.phone_number
    if user_in.country is not None:
        user.country = user_in.country
    if user_in.state is not None:
        user.state = user_in.state
    if user_in.city is not None:
        user.city = user_in.city
    if user_in.profile_picture is not None:
        user.profile_picture = user_in.profile_picture
        
    if user_in.password is not None and user_in.password != "":
        try:
            UserCreate.password_validation(user_in.password)
        except ValueError as ve:
            raise HTTPException(status_code=400, detail=str(ve))
        user.hashed_password = hash_password(user_in.password)
        
    db.commit()
    db.refresh(user)
    return user

@app.get("/api/users/profile/stats")
def get_own_profile_stats(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    total_projects = db.query(ProjectModel).filter(ProjectModel.owner_id == current_user.id).count()
    total_sites = db.query(SiteModel).join(ProjectModel).filter(ProjectModel.owner_id == current_user.id).count()
    reports_generated = db.query(ReportModel).join(SiteModel).join(ProjectModel).filter(ProjectModel.owner_id == current_user.id).count()
    
    return {
        "total_projects": total_projects,
        "predictions_completed": total_sites,
        "reports_generated": reports_generated
    }

@app.delete("/api/users/{user_id}")
def delete_user_by_admin(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["admin"]))
):
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Admins cannot delete their own account")
        
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

# --- Project Management Endpoints ---
@app.get("/api/projects", response_model=List[ProjectResponse])
def get_projects(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    if current_user.role == "admin":
        return db.query(ProjectModel).filter(ProjectModel.is_archived == False).all()
    return db.query(ProjectModel).filter(ProjectModel.owner_id == current_user.id, ProjectModel.is_archived == False).all()

@app.post("/api/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_in: ProjectCreate, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(RoleChecker(["planner", "admin", "manager"]))
):
    project = ProjectModel(
        name=project_in.name,
        region=project_in.region,
        description=project_in.description,
        country=project_in.country,
        renewable_type=project_in.renewable_type,
        owner_id=current_user.id,
        status="Draft",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project

@app.put("/api/projects/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_in: ProjectUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "admin", "manager"]))
):
    project = db.query(ProjectModel).filter(ProjectModel.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if current_user.role != "admin" and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this project")
        
    # Planner restrictions
    if current_user.role == "planner":
        if project.status != "Draft" and project_in.status != "Submitted":
            raise HTTPException(status_code=403, detail="Forbidden: Planners can only edit Draft projects")
        if project_in.status is not None:
            if project_in.status == "Submitted":
                if project.status != "Draft":
                    raise HTTPException(status_code=403, detail="Forbidden: You can only submit Draft projects")
                project.status = "Submitted"
                project.submitted_at = datetime.utcnow()
            elif project_in.status != project.status:
                raise HTTPException(status_code=403, detail="Forbidden: Planners cannot change project status to " + project_in.status)
                
    # Admin modifications
    if current_user.role == "admin":
        if project_in.status is not None:
            if project_in.status in ["Approved", "Rejected"]:
                project.reviewed_at = datetime.utcnow()
                project.reviewer_name = current_user.full_name or current_user.username
            project.status = project_in.status
        if project_in.review_comments is not None:
            project.review_comments = project_in.review_comments
        if project_in.is_archived is not None:
            project.is_archived = project_in.is_archived

    # Apply details updates if Admin or Draft
    if project.status == "Draft" or current_user.role == "admin":
        if project_in.name is not None:
            project.name = project_in.name
        if project_in.region is not None:
            project.region = project_in.region
        if project_in.description is not None:
            project.description = project_in.description
        if project_in.country is not None:
            project.country = project_in.country
        if project_in.renewable_type is not None:
            project.renewable_type = project_in.renewable_type
            
    project.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(project)
    return project

@app.delete("/api/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(RoleChecker(["planner", "admin", "manager"]))
):
    project = db.query(ProjectModel).filter(ProjectModel.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if current_user.role != "admin" and project.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this project")
        
    if current_user.role == "planner" and project.status in ["Approved", "Completed"]:
        raise HTTPException(status_code=403, detail="Forbidden: Planners cannot delete Approved or Completed projects")
        
    db.delete(project)
    db.commit()
    return

# --- Site Management & Intelligence Endpoints ---
@app.get("/api/sites", response_model=List[SiteResponse])
def get_sites(
    project_id: Optional[int] = None, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(get_current_user)
):
    query = db.query(SiteModel)
    if current_user.role != "admin":
        query = query.join(ProjectModel).filter(ProjectModel.owner_id == current_user.id)
    if project_id is not None:
        query = query.filter(SiteModel.project_id == project_id)
    return query.all()

def run_full_site_assessment(env_data: dict, project_type: str, land_area: float) -> dict:
    solar_results = calculate_solar_potential(env_data, land_area=land_area)
    wind_results = calculate_wind_potential(env_data, land_area=land_area)
    suitability_results = run_suitability_analysis(env_data, solar_results, wind_results, project_type)
    opt_results = optimize_deployment(env_data, solar_results, wind_results, land_area)
    
    # Run ML Predictions
    ml_input = {
        "solar_irradiance": env_data["environmental"]["solar_irradiance"],
        "wind_speed": env_data["environmental"]["wind_speed"],
        "temperature": env_data["environmental"]["temperature"],
        "cloud_cover": env_data["environmental"]["cloud_cover"],
        "rainfall": env_data["environmental"]["rainfall"],
        "land_slope": env_data["environmental"]["land_slope"],
        "elevation": env_data["environmental"]["elevation"],
        "distance_to_transmission": env_data["infrastructure"]["distance_to_transmission"],
        "distance_to_road": env_data["infrastructure"]["distance_to_road"]
    }
    try:
        ml_results = get_ml_predictions(ml_input)
    except Exception as e:
        print(f"ML prediction error: {e}")
        ml_results = {}
        
    return {
        "environmental": env_data["environmental"],
        "infrastructure": env_data["infrastructure"],
        "solar_prediction": solar_results,
        "wind_prediction": wind_results,
        "suitability": suitability_results,
        "optimization": opt_results,
        "ml_predictions": ml_results,
        "project_type": project_type
    }

@app.post("/api/sites", response_model=SiteResponse, status_code=status.HTTP_201_CREATED)
def create_site(
    site_in: SiteCreate, 
    project_type: str = "solar", 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "analyst", "admin"]))
):
    # Verify project exists
    project = db.query(ProjectModel).filter(ProjectModel.id == site_in.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    env_data = get_environmental_and_gis_data(site_in.latitude, site_in.longitude)
    if site_in.elevation:
        env_data["environmental"]["elevation"] = site_in.elevation
    env_data["land_ownership"] = site_in.land_ownership or "Lease"
    
    site_details = run_full_site_assessment(env_data, project_type, site_in.land_area or 10.0)
    suitability_results = site_details["suitability"]
    opt_results = site_details["optimization"]
    
    infra_list = site_in.existing_infrastructure or []
    if env_data["infrastructure"]["distance_to_transmission"] < 2.0:
        infra_list.append("Near Grid line")
    if env_data["infrastructure"]["distance_to_road"] < 0.5:
        infra_list.append("Access Road Proximity")
        
    new_site = SiteModel(
        project_id=site_in.project_id,
        name=site_in.name,
        latitude=site_in.latitude,
        longitude=site_in.longitude,
        region=site_in.region or env_data["environmental"].get("region", "Global Coordinates"),
        land_area=site_in.land_area,
        elevation=env_data["environmental"]["elevation"],
        existing_infrastructure=json.dumps(infra_list),
        land_ownership=site_in.land_ownership,
        suitability_score=suitability_results["scores"]["overall"],
        suitability_category=suitability_results["category"],
        
        # New columns
        country=env_data["location"].get("country"),
        state=env_data["location"].get("state"),
        district=env_data["location"].get("district"),
        solar_score=suitability_results["scores"].get("solar"),
        wind_score=suitability_results["scores"].get("wind"),
        recommended_plant=opt_results.get("recommended_technology"),
        analysis_date=datetime.utcnow(),
        
        details_json=json.dumps(site_details)
    )
    
    db.add(new_site)
    db.commit()
    db.refresh(new_site)
    
    evaluate_site_hazards_and_trigger_alerts(
        db, new_site.id, project.id, env_data, suitability_results["scores"]["overall"]
    )
    
    return new_site

# --- NEW WORKFLOW ENDPOINTS (Analyze only, and save confirmed site under project) ---
# Supports both prefixed (/api/...) and non-prefixed paths for client compatibility
@app.post("/analyze-location")
@app.post("/api/analyze-location")
def analyze_location_only(
    req: LocationAnalysisRequest,
    current_user: UserModel = Depends(get_current_user)
):
    """
    Performs full topographic and weather resource analysis for coordinates
    WITHOUT creating any records in the SQLite database.
    """
    env_data = get_environmental_and_gis_data(req.latitude, req.longitude)
    env_data["land_ownership"] = req.land_ownership
    
    site_details = run_full_site_assessment(env_data, req.project_type, req.land_area)
    suitability_results = site_details["suitability"]
    
    return {
        "latitude": req.latitude,
        "longitude": req.longitude,
        "land_area": req.land_area,
        "land_ownership": req.land_ownership,
        "suitability_score": suitability_results["scores"]["overall"],
        "suitability_category": suitability_results["category"],
        "details_json": json.dumps(site_details)
    }

@app.post("/projects/{project_id}/sites", response_model=SiteResponse, status_code=status.HTTP_201_CREATED)
@app.post("/api/projects/{project_id}/sites", response_model=SiteResponse, status_code=status.HTTP_201_CREATED)
def save_analyzed_site(
    project_id: int,
    site_in: SiteSaveRequest,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "analyst", "admin"]))
):
    """
    Actually persists the analyzed site into the database under the selected project.
    """
    project = db.query(ProjectModel).filter(ProjectModel.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    env_data = get_environmental_and_gis_data(site_in.latitude, site_in.longitude)
    env_data["land_ownership"] = site_in.land_ownership
    
    site_details = run_full_site_assessment(env_data, site_in.project_type, site_in.land_area)
    suitability_results = site_details["suitability"]
    opt_results = site_details["optimization"]
    
    infra_list = []
    if env_data["infrastructure"]["distance_to_transmission"] < 2.0:
        infra_list.append("Near Grid line")
    if env_data["infrastructure"]["distance_to_road"] < 0.5:
        infra_list.append("Access Road Proximity")
        
    new_site = SiteModel(
        project_id=project_id,
        name=site_in.name,
        latitude=site_in.latitude,
        longitude=site_in.longitude,
        region=env_data["environmental"].get("region", "Global Coordinates"),
        land_area=site_in.land_area,
        elevation=env_data["environmental"]["elevation"],
        existing_infrastructure=json.dumps(infra_list),
        land_ownership=site_in.land_ownership,
        suitability_score=suitability_results["scores"]["overall"],
        suitability_category=suitability_results["category"],
        
        # New columns
        country=env_data["location"].get("country"),
        state=env_data["location"].get("state"),
        district=env_data["location"].get("district"),
        solar_score=suitability_results["scores"].get("solar"),
        wind_score=suitability_results["scores"].get("wind"),
        recommended_plant=opt_results.get("recommended_technology"),
        analysis_date=datetime.utcnow(),
        
        details_json=json.dumps(site_details)
    )
    
    db.add(new_site)
    db.commit()
    db.refresh(new_site)
    
    evaluate_site_hazards_and_trigger_alerts(
        db, new_site.id, project.id, env_data, suitability_results["scores"]["overall"]
    )
    
    return new_site

# --- GET, PUT, DELETE Site endpoints ---
@app.get("/api/sites/{site_id}", response_model=SiteResponse)
def get_site_detail(site_id: int, db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return site

@app.put("/api/sites/{site_id}", response_model=SiteResponse)
def update_site(
    site_id: int,
    site_in: SiteUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "analyst", "admin"]))
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    recalculate = False
    if site_in.name is not None:
        site.name = site_in.name
    if site_in.latitude is not None:
        site.latitude = site_in.latitude
        recalculate = True
    if site_in.longitude is not None:
        site.longitude = site_in.longitude
        recalculate = True
    if site_in.region is not None:
        site.region = site_in.region
    if site_in.land_area is not None:
        site.land_area = site_in.land_area
        recalculate = True
    if site_in.elevation is not None:
        site.elevation = site_in.elevation
        recalculate = True
    if site_in.existing_infrastructure is not None:
        site.existing_infrastructure = json.dumps(site_in.existing_infrastructure)
    if site_in.land_ownership is not None:
        site.land_ownership = site_in.land_ownership
        recalculate = True
        
    if recalculate:
        details = json.loads(site.details_json) if site.details_json else {}
        project_type = details.get("project_type", "solar")
        
        env_data = get_environmental_and_gis_data(site.latitude, site.longitude)
        if site_in.elevation:
            env_data["environmental"]["elevation"] = site.elevation
        env_data["land_ownership"] = site.land_ownership
        
        site_details = run_full_site_assessment(env_data, project_type, site.land_area or 10.0)
        suitability_results = site_details["suitability"]
        opt_results = site_details["optimization"]
        site.details_json = json.dumps(site_details)
        site.suitability_score = suitability_results["scores"]["overall"]
        site.suitability_category = suitability_results["category"]
        site.elevation = env_data["environmental"]["elevation"]
        
        evaluate_site_hazards_and_trigger_alerts(
            db, site.id, site.project_id, env_data, suitability_results["scores"]["overall"]
        )
        
    db.commit()
    db.refresh(site)
    return site

@app.delete("/api/sites/{site_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_site(
    site_id: int, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(RoleChecker(["planner", "analyst", "admin"]))
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    db.delete(site)
    db.commit()
    return

# --- Notification System Endpoints ---
@app.get("/api/notifications", response_model=List[NotificationResponse])
def get_notifications(
    project_id: Optional[int] = None, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(get_current_user)
):
    query = db.query(NotificationModel)
    if current_user.role != "admin":
        query = query.join(ProjectModel, NotificationModel.project_id == ProjectModel.id).filter(ProjectModel.owner_id == current_user.id)
    if project_id is not None:
        query = query.filter(NotificationModel.project_id == project_id)
    return query.order_by(NotificationModel.created_at.desc()).all()

@app.post("/api/notifications/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(get_current_user)
):
    notif = db.query(NotificationModel).filter(NotificationModel.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    db.refresh(notif)
    return notif

# --- Reports & Export Endpoints ---
@app.get("/api/sites/{site_id}/reports", response_model=List[ReportResponse])
def get_site_reports(
    site_id: int, 
    db: Session = Depends(get_db), 
    current_user: UserModel = Depends(get_current_user)
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    project = db.query(ProjectModel).filter(ProjectModel.id == site.project_id).first()
    if current_user.role != "admin" and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this site")
        
    return db.query(ReportModel).filter(ReportModel.site_id == site_id).all()

@app.post("/api/sites/{site_id}/reports", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def generate_report(
    site_id: int, 
    report_type: str, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "manager", "admin"]))
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    project = db.query(ProjectModel).filter(ProjectModel.id == site.project_id).first()
    if current_user.role != "admin" and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this site")
        
    try:
        report = generate_site_report(db, site_id, report_type)
        return report
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@app.get("/api/sites/{site_id}/download/excel")
def download_excel_report(
    site_id: int, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    project = db.query(ProjectModel).filter(ProjectModel.id == site.project_id).first()
    if current_user.role != "admin" and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this site")
        
    csv_bytes = generate_csv_export(site)
    headers = {
        "Content-Disposition": f"attachment; filename=feasibility_report_{site_id}.csv"
    }
    return Response(content=csv_bytes, media_type="text/csv", headers=headers)

@app.get("/api/sites/{site_id}/download/pdf")
def download_pdf_report(
    site_id: int, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    project = db.query(ProjectModel).filter(ProjectModel.id == site.project_id).first()
    if current_user.role != "admin" and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this site")
        
    html_content = generate_html_print_report(site)
    return Response(content=html_content, media_type="text/html")

# --- ML Model Administration Endpoints ---
@app.get("/api/ml/models")
def get_ml_models_comparison(
    current_user: UserModel = Depends(RoleChecker(["admin", "manager", "planner"]))
):
    try:
        # Import engine_ml directly
        from .engine_ml import train_ml_models, _model_metrics, _best_model_name
        # Train if not already done
        if not _model_metrics:
            train_ml_models()
        return {
            "metrics": _model_metrics,
            "best_model": _best_model_name
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch ML metrics: {e}")

@app.post("/api/ml/train")
def trigger_ml_models_retraining(
    current_user: UserModel = Depends(RoleChecker(["admin"]))
):
    try:
        from .engine_ml import train_ml_models
        res = train_ml_models()
        return {
            "message": "Models trained successfully",
            "metrics": res["metrics"],
            "best_model": res["best_model"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model training failed: {e}")

# --- Module 10 Endpoints ---

class PredictEnvironmentRequest(BaseModel):
    latitude: float
    longitude: float

class PredictSolarRequest(BaseModel):
    solar_irradiance: Optional[float] = None
    temperature: Optional[float] = None
    cloud_cover: Optional[float] = None
    land_slope: Optional[float] = None
    land_area: Optional[float] = 10.0
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class PredictWindRequest(BaseModel):
    wind_speed: Optional[float] = None
    temperature: Optional[float] = None
    elevation: Optional[float] = None
    land_slope: Optional[float] = None
    land_area: Optional[float] = 10.0
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class PredictHybridRequest(BaseModel):
    solar_irradiance: Optional[float] = None
    wind_speed: Optional[float] = None
    temperature: Optional[float] = None
    cloud_cover: Optional[float] = None
    rainfall: Optional[float] = None
    land_slope: Optional[float] = None
    elevation: Optional[float] = None
    distance_to_transmission: Optional[float] = None
    distance_to_road: Optional[float] = None
    land_area: Optional[float] = 10.0
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class GenerateReportRequest(BaseModel):
    site_id: int

@app.get("/environment")
@app.get("/api/environment")
def get_environment_params(latitude: float, longitude: float):
    from .services.dataset_service import fetch_environmental_data
    return fetch_environmental_data(latitude, longitude)

@app.get("/weather")
@app.get("/api/weather")
def get_weather_params(latitude: float, longitude: float):
    from .services.dataset_service import fetch_environmental_data
    env = fetch_environmental_data(latitude, longitude)
    return {
        "temperature": env["temperature"],
        "humidity": env["humidity"],
        "wind_speed": env["wind_speed"],
        "wind_direction": env["wind_direction"],
        "pressure": env["pressure"],
        "rainfall": env["rainfall"],
        "cloud_cover": env["cloud_cover"]
    }

@app.get("/solar")
@app.get("/api/solar")
def get_solar_prediction(latitude: float, longitude: float, land_area: float = 10.0):
    from .services.dataset_service import fetch_environmental_data
    from .prediction.solar_prediction import calculate_solar_potential as calc_solar_pot
    env = fetch_environmental_data(latitude, longitude)
    env_data = {"environmental": env, "latitude": latitude, "longitude": longitude}
    return calc_solar_pot(env_data, land_area)

@app.get("/wind")
@app.get("/api/wind")
def get_wind_prediction(latitude: float, longitude: float, land_area: float = 10.0):
    from .services.dataset_service import fetch_environmental_data
    from .prediction.wind_prediction import calculate_wind_potential as calc_wind_pot
    env = fetch_environmental_data(latitude, longitude)
    env_data = {"environmental": env, "latitude": latitude, "longitude": longitude}
    return calc_wind_pot(env_data, land_area)

@app.post("/predict/site")
@app.post("/api/predict/site")
def predict_site_suitability(req: LocationAnalysisRequest):
    from .engine_environmental import get_environmental_and_gis_data
    from .prediction.solar_prediction import calculate_solar_potential as calc_solar_pot
    from .prediction.wind_prediction import calculate_wind_potential as calc_wind_pot
    from .prediction.hybrid_prediction import run_hybrid_recommendation
    from .ml.predict import predict_suitability
    
    env_data = get_environmental_and_gis_data(req.latitude, req.longitude)
    env = env_data["environmental"]
    loc = env_data["location"]
    
    solar_res = calc_solar_pot(env_data, req.land_area)
    wind_res = calc_wind_pot(env_data, req.land_area)
    hybrid_res = run_hybrid_recommendation(solar_res, wind_res, env_data)
    
    ml_features = {
        "solar_irradiance": env["solar_irradiance"],
        "wind_speed": env["wind_speed"],
        "temperature": env["temperature"],
        "cloud_cover": env["cloud_cover"],
        "rainfall": env["rainfall"],
        "land_slope": env["land_slope"],
        "elevation": env["elevation"],
        "distance_to_transmission": env_data["infrastructure"]["distance_to_transmission"],
        "distance_to_road": env_data["infrastructure"]["distance_to_road"]
    }
    rf_pred = predict_suitability(ml_features)
    
    site_details = {
        "environmental": env,
        "infrastructure": env_data["infrastructure"],
        "location": loc,
        "solar": solar_res,
        "wind": wind_res,
        "hybrid": hybrid_res
    }
    
    return {
        "latitude": req.latitude,
        "longitude": req.longitude,
        "environmental_data": env,
        "location": loc,
        "solar_prediction": solar_res,
        "wind_prediction": wind_res,
        "hybrid_recommendation": hybrid_res,
        "ml_suitability_score": rf_pred,
        "details_json": json.dumps(site_details)
    }

@app.post("/predict/environment")
@app.post("/api/predict/environment")
def predict_custom_environment(req: PredictEnvironmentRequest):
    from .services.dataset_service import fetch_environmental_data
    return fetch_environmental_data(req.latitude, req.longitude)

@app.post("/predict/solar")
@app.post("/api/predict/solar")
def predict_custom_solar(req: PredictSolarRequest):
    from .services.dataset_service import fetch_environmental_data
    from .prediction.solar_prediction import calculate_solar_potential as calc_solar_pot
    
    if req.latitude is not None and req.longitude is not None:
        env = fetch_environmental_data(req.latitude, req.longitude)
        env_data = {"environmental": env, "latitude": req.latitude, "longitude": req.longitude}
        return calc_solar_pot(env_data, req.land_area)
        
    env_data = {
        "environmental": {
            "solar_irradiance": req.solar_irradiance,
            "temperature": req.temperature,
            "cloud_cover": req.cloud_cover,
            "land_slope": req.land_slope
        }
    }
    return calc_solar_pot(env_data, req.land_area)

@app.post("/predict/wind")
@app.post("/api/predict/wind")
def predict_custom_wind(req: PredictWindRequest):
    from .services.dataset_service import fetch_environmental_data
    from .prediction.wind_prediction import calculate_wind_potential as calc_wind_pot
    
    if req.latitude is not None and req.longitude is not None:
        env = fetch_environmental_data(req.latitude, req.longitude)
        env_data = {"environmental": env, "latitude": req.latitude, "longitude": req.longitude}
        return calc_wind_pot(env_data, req.land_area)
        
    env_data = {
        "environmental": {
            "wind_speed": req.wind_speed,
            "temperature": req.temperature,
            "elevation": req.elevation,
            "land_slope": req.land_slope
        }
    }
    return calc_wind_pot(env_data, req.land_area)

@app.post("/predict/hybrid")
@app.post("/api/predict/hybrid")
def predict_custom_hybrid(req: PredictHybridRequest):
    from .prediction.solar_prediction import calculate_solar_potential as calc_solar_pot
    from .prediction.wind_prediction import calculate_wind_potential as calc_wind_pot
    from .prediction.hybrid_prediction import run_hybrid_recommendation
    from .services.dataset_service import fetch_environmental_data
    from .engine_environmental import get_environmental_and_gis_data
    
    if req.latitude is not None and req.longitude is not None:
        env_data = get_environmental_and_gis_data(req.latitude, req.longitude)
        solar_res = calc_solar_pot(env_data, req.land_area)
        wind_res = calc_wind_pot(env_data, req.land_area)
        return run_hybrid_recommendation(solar_res, wind_res, env_data)
        
    env_data = {
        "environmental": {
            "solar_irradiance": req.solar_irradiance,
            "wind_speed": req.wind_speed,
            "temperature": req.temperature,
            "cloud_cover": req.cloud_cover,
            "rainfall": req.rainfall,
            "land_slope": req.land_slope,
            "elevation": req.elevation
        },
        "infrastructure": {
            "distance_to_transmission": req.distance_to_transmission,
            "distance_to_road": req.distance_to_road
        }
    }
    solar_res = calc_solar_pot(env_data, req.land_area)
    wind_res = calc_wind_pot(env_data, req.land_area)
    return run_hybrid_recommendation(solar_res, wind_res, env_data)

@app.get("/reports")
@app.get("/api/reports")
def list_reports(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    if current_user.role == "admin":
        reports = db.query(ReportModel).all()
    else:
        reports = db.query(ReportModel).join(SiteModel).join(ProjectModel).filter(
            ProjectModel.owner_id == current_user.id
        ).all()
    return reports

@app.post("/generate-report")
@app.post("/api/generate-report")
def generate_custom_report(
    req: GenerateReportRequest, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    site = db.query(SiteModel).filter(SiteModel.id == req.site_id).first()
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
        
    project = db.query(ProjectModel).filter(ProjectModel.id == site.project_id).first()
    if current_user.role != "admin" and (not project or project.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden: You do not own this site")
    
    from .reports import generate_html_print_report
    html_content = generate_html_print_report(site)
    return Response(content=html_content, media_type="text/html")
