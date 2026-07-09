import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import bcrypt
from .models import Base, UserModel, ProjectModel, SiteModel
from .config import DATABASE_URL

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if users already exist
        if db.query(UserModel).first() is not None:
            return
            
        print("Seeding database with default users and Indian renewable sample data...")
        
        # Create users
        users = [
            UserModel(
                username="planner",
                email="planner@solarwind.io",
                hashed_password=hash_password("planner123"),
                full_name="Alex Reed (Renewable Planner)",
                role="planner"
            ),
            UserModel(
                username="analyst",
                email="analyst@solarwind.io",
                hashed_password=hash_password("analyst123"),
                full_name="Sarah Chen (GIS Analyst)",
                role="analyst"
            ),
            UserModel(
                username="manager",
                email="manager@solarwind.io",
                hashed_password=hash_password("manager123"),
                full_name="Elena Rostova (Project Manager)",
                role="manager"
            ),
            UserModel(
                username="admin",
                email="admin@solarwind.io",
                hashed_password=hash_password("admin123"),
                full_name="System Administrator",
                role="admin"
            )
        ]
        
        for u in users:
            db.add(u)
        db.commit()
        
        # Reload users to get IDs
        planner = db.query(UserModel).filter(UserModel.username == "planner").first()
        
        # Seed Projects (Indian focus)
        project1 = ProjectModel(
            name="Rajasthan Desert Solar Initiative",
            region="Rajasthan",
            description="Utility-scale PV solar expansion program in the Bhadla Solar Park region.",
            owner_id=planner.id
        )
        project2 = ProjectModel(
            name="Tamil Nadu Coastal Wind Grid",
            region="Tamil Nadu",
            description="Wind farm network assessment centered around high wind-velocity gaps near Tirunelveli and Muppandal.",
            owner_id=planner.id
        )
        db.add(project1)
        db.add(project2)
        db.commit()
        
        # Seed Sites
        import json
        
        # Indian Bhadla Solar Site details
        solar_details = {
            "environmental": {
                "solar_irradiance": 6.2, # kWh/m2/day (High desert irradiance)
                "wind_speed": 3.8,       # m/s
                "wind_direction": 240,   # degrees
                "temperature": 34.5,     # °C
                "rainfall": 150,         # mm/year
                "cloud_cover": 8,        # % (Very clear skies)
                "elevation": 220.0,      # meters
                "land_slope": 0.8,       # degrees (Extremely flat)
                "vegetation_index": 0.08 # NDVI (Arid desert)
            },
            "infrastructure": {
                "distance_to_road": 0.2,       # km
                "distance_to_transmission": 0.8, # km
                "distance_to_substation": 2.5,   # km
                "nearest_urban_area": 45.0,      # km (Jodhpur district)
                "in_protected_zone": False,
                "on_agricultural_land": False,
                "near_water_bodies": False
            },
            "solar_prediction": {
                "annual_irradiance": 2263.0,   # kWh/m2/year
                "peak_sun_hours": 6.2,
                "expected_energy_output": 1680000.0, # kWh/MW/year
                "capacity_factor": 25.8,       # %
                "performance_ratio": 80.2,     # %
                "shading_loss": 0.8            # %
            },
            "wind_prediction": {
                "average_wind_speed": 3.8,
                "wind_power_density": 95.0,    # W/m2
                "turbulence_intensity": 8.5,   # %
                "capacity_factor": 9.5,
                "expected_annual_energy": 832200.0
            },
            "suitability": {
                "scores": {
                    "resource_availability": 98.0,
                    "geographic_suitability": 97.0,
                    "infrastructure_accessibility": 92.0,
                    "environmental_impact": 95.0,
                    "economic_feasibility": 94.0,
                    "overall": 95.2
                },
                "category": "Excellent"
            },
            "project_type": "solar"
        }
        
        # Indian Muppandal Wind Site details
        wind_details = {
            "environmental": {
                "solar_irradiance": 4.8,
                "wind_speed": 8.5,       # m/s (High monsoon pass speeds)
                "wind_direction": 190,
                "temperature": 28.2,
                "rainfall": 920,
                "cloud_cover": 35,
                "elevation": 45.0,
                "land_slope": 1.2,
                "vegetation_index": 0.35
            },
            "infrastructure": {
                "distance_to_road": 0.5,
                "distance_to_transmission": 2.1,
                "distance_to_substation": 5.0,
                "nearest_urban_area": 18.0,      # km (Kanyakumari/Tirunelveli border)
                "in_protected_zone": False,
                "on_agricultural_land": True,
                "near_water_bodies": False
            },
            "solar_prediction": {
                "annual_irradiance": 1752.0,
                "peak_sun_hours": 4.8,
                "expected_energy_output": 1280000.0,
                "capacity_factor": 18.5,
                "performance_ratio": 76.5,
                "shading_loss": 2.2
            },
            "wind_prediction": {
                "average_wind_speed": 8.5,
                "wind_power_density": 512.0,   # W/m2
                "turbulence_intensity": 11.2,
                "capacity_factor": 39.5,       # % (Excellent wind tunnel)
                "expected_annual_energy": 3459800.0
            },
            "suitability": {
                "scores": {
                    "resource_availability": 94.0,
                    "geographic_suitability": 90.0,
                    "infrastructure_accessibility": 85.0,
                    "environmental_impact": 82.0,
                    "economic_feasibility": 88.0,
                    "overall": 87.8
                },
                "category": "Excellent"
            },
            "project_type": "wind"
        }
        
        site1 = SiteModel(
            project_id=project1.id,
            name="Bhadla Solar Phase IV",
            latitude=27.539,
            longitude=71.918,
            region="Rajasthan",
            land_area=1200.0,
            elevation=220.0,
            existing_infrastructure=json.dumps(["Grid Substation Corridor", "Gravel Access Roads"]),
            land_ownership="State Government Lease",
            suitability_score=95.2,
            suitability_category="Excellent",
            details_json=json.dumps(solar_details)
        )
        
        site2 = SiteModel(
            project_id=project2.id,
            name="Muppandal Wind Sector C",
            latitude=8.261,
            longitude=77.551,
            region="Tamil Nadu",
            land_area=750.0,
            elevation=45.0,
            existing_infrastructure=json.dumps(["Access Highways", "High-Voltage Power lines"]),
            land_ownership="Private Agricultural Lease",
            suitability_score=87.8,
            suitability_category="Excellent",
            details_json=json.dumps(wind_details)
        )
        
        db.add(site1)
        db.add(site2)
        db.commit()
        print("Database seeded with Indian renewable data successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()
