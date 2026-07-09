import json
from sqlalchemy.orm import Session
from .models import ReportModel, SiteModel

def generate_site_report(db: Session, site_id: int, report_type: str) -> ReportModel:
    """
    Generates and saves a detailed assessment report for a site.
    Types: site_assessment, solar_potential, wind_potential, investment
    """
    site = db.query(SiteModel).filter(SiteModel.id == site_id).first()
    if not site:
        raise ValueError("Site not found")
        
    details = json.loads(site.details_json) if site.details_json else {}
    
    report_title = f"{site.name} - {report_type.replace('_', ' ').title()} Report"
    
    # Structure report contents based on type
    content = {
        "site_name": site.name,
        "coordinates": {"latitude": site.latitude, "longitude": site.longitude},
        "region": site.region,
        "land_area": site.land_area,
        "land_ownership": site.land_ownership,
        "suitability_score": site.suitability_score,
        "suitability_category": site.suitability_category
    }
    
    if report_type == "site_assessment":
        content.update({
            "environmental_factors": details.get("environmental", {}),
            "infrastructure_proximity": details.get("infrastructure", {})
        })
    elif report_type == "solar_potential":
        content.update({
            "solar_metrics": details.get("solar_prediction", {}),
            "environmental_factors": {
                "solar_irradiance": details.get("environmental", {}).get("solar_irradiance"),
                "cloud_cover": details.get("environmental", {}).get("cloud_cover"),
                "temperature": details.get("environmental", {}).get("temperature")
            }
        })
    elif report_type == "wind_potential":
        content.update({
            "wind_metrics": details.get("wind_prediction", {}),
            "environmental_factors": {
                "wind_speed": details.get("environmental", {}).get("wind_speed"),
                "wind_direction": details.get("environmental", {}).get("wind_direction"),
                "elevation": details.get("environmental", {}).get("elevation")
            }
        })
    elif report_type == "investment":
        # Formulate investment report with economics and optimization suggestions in INR Crores
        opt = details.get("optimization", {})
        capex_usd = opt.get("economic_estimates", {}).get("estimated_capex_million_usd") or 0.0
        opex_usd_year = opt.get("economic_estimates", {}).get("estimated_opex_million_usd_year") or 0.0
        
        # Convert Millions USD to Crores INR (1 M$ approx 8.3 Crores INR)
        capex_crore_inr = round(capex_usd * 8.3, 2)
        opex_crore_inr_year = round(opex_usd_year * 8.3, 2)
        
        content.update({
            "recommended_technology": opt.get("recommended_technology"),
            "recommended_capacity_mw": opt.get("recommended_capacity_mw"),
            "capex_million_usd": capex_usd,
            "opex_million_usd_year": opex_usd_year,
            "capex_crore_inr": capex_crore_inr,
            "opex_crore_inr_year": opex_crore_inr_year,
            "grid_status": opt.get("economic_estimates", {}).get("grid_connection_status"),
            "grid_cost_crore_inr": round((opt.get("economic_estimates", {}).get("grid_connection_cost") or 0.0) * 8.3, 2),
            "phased_plan": opt.get("expansion_plan", [])
        })
        
    new_report = ReportModel(
        site_id=site_id,
        name=report_title,
        report_type=report_type,
        content_json=json.dumps(content)
    )
    
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    return new_report
