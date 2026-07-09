import json
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .models import (
    ProjectModel, SiteModel, NotificationModel, ReportModel, UserModel,
    ProjectCreate, ProjectUpdate, ProjectResponse, SiteCreate, SiteUpdate, SiteResponse, NotificationResponse, ReportResponse, UserResponse
)
from .database import get_db, init_db
from .auth import router as auth_router, get_current_user, RoleChecker
from .engine_environmental import get_environmental_and_gis_data
from .engine_solar import calculate_solar_potential
from .engine_wind import calculate_wind_potential
from .engine_suitability import run_suitability_analysis
from .engine_optimization import optimize_deployment
from .notifications import evaluate_site_hazards_and_trigger_alerts
from .reports import generate_site_report

app = FastAPI(
    title="Solar & Wind Deployment Intelligence Platform API",
    description="Backend API for environmental analysis, ML predictions, and site suitability ranking.",
    version="1.0.0"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Authentication Router
app.include_router(auth_router, prefix="/api")

# Startup Event to seed database
@app.on_event("startup")
def startup_event():
    init_db()

# Root test endpoint
@app.get("/")
def read_root():
    return {"status": "operational", "service": "Solar & Wind Deployment Intelligence Platform API"}

# --- Global Dashboard Stats & Activities Endpoint (Requirement 10) ---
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

# --- User Management Endpoint (Requirement 5 / Admin) ---
@app.get("/api/users", response_model=List[UserResponse])
def get_users_list(db: Session = Depends(get_db), current_user: UserModel = Depends(RoleChecker(["admin"]))):
    return db.query(UserModel).all()

# --- Project Management Endpoints ---
@app.get("/api/projects", response_model=List[ProjectResponse])
def get_projects(db: Session = Depends(get_db), current_user: UserModel = Depends(get_current_user)):
    # Planners/Analysts/Managers can see projects
    if current_user.role in ["admin", "manager"]:
        return db.query(ProjectModel).all()
    return db.query(ProjectModel).filter(ProjectModel.owner_id == current_user.id).all()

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
        owner_id=current_user.id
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
        
    if project_in.name is not None:
        project.name = project_in.name
    if project_in.region is not None:
        project.region = project_in.region
    if project_in.description is not None:
        project.description = project_in.description
        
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
    if project_id is not None:
        query = query.filter(SiteModel.project_id == project_id)
    return query.all()

@app.post("/api/sites", response_model=SiteResponse, status_code=status.HTTP_201_CREATED)
def create_site(
    site_in: SiteCreate, 
    project_type: str = "solar", # solar, wind, hybrid
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "analyst", "admin"]))
):
    # Verify project exists
    project = db.query(ProjectModel).filter(ProjectModel.id == site_in.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    # 1. Run Environmental & GIS Collection Engine (Mocked OSM & Weather)
    env_data = get_environmental_and_gis_data(site_in.latitude, site_in.longitude)
    
    # Enrich environmental data with manually provided variables if exists
    if site_in.elevation:
        env_data["environmental"]["elevation"] = site_in.elevation
        
    env_data["land_ownership"] = site_in.land_ownership or "Lease"
    
    # 2. Run Solar Prediction Engine
    solar_results = calculate_solar_potential(env_data)
    
    # 3. Run Wind Prediction Engine
    wind_results = calculate_wind_potential(env_data)
    
    # 4. Run Site Suitability Scoring Engine
    suitability_results = run_suitability_analysis(env_data, solar_results, wind_results, project_type)
    
    # 5. Run Deployment Optimization Engine (sizing, cost, expansion)
    opt_results = optimize_deployment(env_data, solar_results, wind_results, site_in.land_area or 10.0)
    
    # Assemble comprehensive detail document (MongoDB model representation)
    site_details = {
        "environmental": env_data["environmental"],
        "infrastructure": env_data["infrastructure"],
        "solar_prediction": solar_results,
        "wind_prediction": wind_results,
        "suitability": suitability_results,
        "optimization": opt_results,
        "project_type": project_type
    }
    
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
        details_json=json.dumps(site_details)
    )
    
    db.add(new_site)
    db.commit()
    db.refresh(new_site)
    
    # 6. Evaluate Hazards and generate notifications
    evaluate_site_hazards_and_trigger_alerts(
        db, new_site.id, project.id, env_data, suitability_results["scores"]["overall"]
    )
    
    return new_site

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
        
    # If coordinates, area, or ownership are updated, we should re-run calculations to keep data consistent!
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
        # Get project type from details
        details = json.loads(site.details_json) if site.details_json else {}
        project_type = details.get("project_type", "solar")
        
        # Re-run GIS & predictions engines
        env_data = get_environmental_and_gis_data(site.latitude, site.longitude)
        if site_in.elevation:
            env_data["environmental"]["elevation"] = site.elevation
        env_data["land_ownership"] = site.land_ownership
        
        solar_results = calculate_solar_potential(env_data)
        wind_results = calculate_wind_potential(env_data)
        suitability_results = run_suitability_analysis(env_data, solar_results, wind_results, project_type)
        opt_results = optimize_deployment(env_data, solar_results, wind_results, site.land_area or 10.0)
        
        site_details = {
            "environmental": env_data["environmental"],
            "infrastructure": env_data["infrastructure"],
            "solar_prediction": solar_results,
            "wind_prediction": wind_results,
            "suitability": suitability_results,
            "optimization": opt_results,
            "project_type": project_type
        }
        site.details_json = json.dumps(site_details)
        site.suitability_score = suitability_results["scores"]["overall"]
        site.suitability_category = suitability_results["category"]
        site.elevation = env_data["environmental"]["elevation"]
        
        # Re-evaluate alerts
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
    return db.query(ReportModel).filter(ReportModel.site_id == site_id).all()

@app.post("/api/sites/{site_id}/reports", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def generate_report(
    site_id: int, 
    report_type: str, # site_assessment, solar_potential, wind_potential, investment
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(RoleChecker(["planner", "manager", "admin"]))
):
    try:
        report = generate_site_report(db, site_id, report_type)
        return report
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
