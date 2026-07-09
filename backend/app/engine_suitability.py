from typing import Dict, Any

def run_suitability_analysis(env_data: Dict[str, Any], solar_data: Dict[str, Any], wind_data: Dict[str, Any], project_type: str = "solar") -> Dict[str, Any]:
    """
    Site Suitability & Scoring Engine.
    Executes the multi-factor weighted scoring model and classifies the site.
    """
    env = env_data["environmental"]
    infra = env_data["infrastructure"]
    
    # 1. Renewable Resource Availability (35%)
    # Evaluate resource availability based on project type
    if project_type == "solar":
        # Base on Solar Irradiance (GHI) in kWh/m2/day. 6.5+ is perfect.
        resource_score = min(100.0, max(20.0, (env["solar_irradiance"] / 6.2) * 100.0))
    elif project_type == "wind":
        # Base on Wind Speed at hub height. 9.0+ m/s is perfect.
        resource_score = min(100.0, max(15.0, (wind_data["average_wind_speed"] / 8.5) * 100.0))
    else: # hybrid
        solar_score = min(100.0, max(20.0, (env["solar_irradiance"] / 6.2) * 100.0))
        wind_score = min(100.0, max(15.0, (wind_data["average_wind_speed"] / 8.5) * 100.0))
        resource_score = (solar_score + wind_score) / 2.0
        
    # 2. Geographic Suitability (25%)
    # Steep slopes are bad, especially for solar (requires slope < 3% for optimal arrays).
    slope = env["land_slope"]
    if project_type == "solar":
        slope_score = max(0.0, 100.0 - (slope * 7.5)) # Steep slope drops score fast
    else:
        slope_score = max(0.0, 100.0 - (slope * 3.5)) # Turbines are a bit more slope-tolerant
        
    # Elevation correction: extreme elevations are penalized (air density drops, access is hard)
    elev = env["elevation"]
    elev_score = 100.0 if elev < 800.0 else max(40.0, 100.0 - ((elev - 800.0) * 0.08))
    
    # Vegetation index: high vegetation requires forest clearing (costly & bad environmental footprint)
    ndvi = env["vegetation_index"]
    veg_score = max(30.0, 100.0 - (ndvi * 80.0))
    
    geo_score = (slope_score * 0.5) + (elev_score * 0.3) + (veg_score * 0.2)
    
    # 3. Infrastructure Accessibility (15%)
    # Distance to access road
    road_dist = infra["distance_to_road"]
    road_score = max(0.0, 100.0 - (road_dist * 25.0)) # Needs to be under 4km
    
    # Distance to transmission lines
    grid_dist = infra["distance_to_transmission"]
    grid_score = max(0.0, 100.0 - (grid_dist * 12.0)) # Needs to be under 8km
    
    # Distance to substation
    sub_dist = infra["distance_to_substation"]
    sub_score = max(0.0, 100.0 - (sub_dist * 8.0))   # Needs to be under 12km
    
    infra_score = (road_score * 0.3) + (grid_score * 0.4) + (sub_score * 0.3)
    
    # 4. Environmental Impact (15%)
    # Absolute veto: Protected zone = score 0 (Critical constraint check)
    if infra["in_protected_zone"]:
        env_impact_score = 0.0
    else:
        env_impact_score = 100.0
        # Deduct if on agricultural land (conflict with farming)
        if infra["on_agricultural_land"]:
            env_impact_score -= 30.0
        # Deduct if near water bodies (flooding risk or coastal wetland constraints)
        if infra["near_water_bodies"]:
            env_impact_score -= 15.0
            
    # 5. Economic Feasibility (10%)
    # Combines grid connection costs (substation distance) and land acquisition costs
    grid_cost_penalty = (sub_dist * 3.0) + (road_dist * 1.5)
    
    # Simulate land lease factor
    land_ownership = env_data.get("land_ownership", "Lease").lower()
    if "public" in land_ownership or "blm" in land_ownership:
        land_cost_score = 95.0
    elif "agricultural" in land_ownership or "lease" in land_ownership:
        land_cost_score = 75.0
    else:
        land_cost_score = 55.0
        
    econ_score = max(10.0, land_cost_score - grid_cost_penalty)
    
    # Compute Weighted Suitability Score
    # Weights: resource (35%), geographic (25%), infra (15%), env (15%), econ (10%)
    overall_score = (
        (resource_score * 0.35) +
        (geo_score * 0.25) +
        (infra_score * 0.15) +
        (env_impact_score * 0.15) +
        (econ_score * 0.10)
    )
    
    # Override: if environmental impact is 0 (protected area), overall score drops to 0
    if env_impact_score == 0.0:
        overall_score = 0.0
        
    overall_score = round(overall_score, 1)
    
    # Categorization
    if overall_score >= 85.0:
        category = "Excellent"
    elif overall_score >= 70.0:
        category = "Highly Suitable"
    elif overall_score >= 55.0:
        category = "Moderately Suitable"
    elif overall_score >= 40.0:
        category = "Low Suitability"
    else:
        category = "Unsuitable"
        
    return {
        "scores": {
            "resource_availability": round(resource_score, 1),
            "geographic_suitability": round(geo_score, 1),
            "infrastructure_accessibility": round(infra_score, 1),
            "environmental_impact": round(env_impact_score, 1),
            "economic_feasibility": round(econ_score, 1),
            "overall": overall_score
        },
        "category": category
    }
