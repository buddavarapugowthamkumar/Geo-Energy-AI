from typing import Dict, Any, List

def optimize_deployment(env_data: Dict[str, Any], solar_data: Dict[str, Any], wind_data: Dict[str, Any], land_area: float) -> Dict[str, Any]:
    """
    Deployment Optimization Engine.
    Provides optimal sizing, technology selection, and phasing suggestions based on constraints.
    """
    env = env_data["environmental"]
    infra = env_data["infrastructure"]
    
    # 1. Capacity Sizing (in MW)
    # Solar: ~2 hectares per 1 MW of solar arrays
    # Wind: ~7 hectares per 1 MW of turbine spacing to avoid wake losses
    max_solar_mw = round(land_area / 2.0, 1)
    max_wind_mw = round(land_area / 7.0, 1)
    
    # 2. Technology Selection
    solar_cf = solar_data["capacity_factor"]
    wind_cf = wind_data["capacity_factor"]
    
    recommended_tech = "Solar PV"
    reasoning = ""
    target_capacity_mw = max_solar_mw
    
    if solar_cf > 22.0 and wind_cf > 30.0:
        recommended_tech = "Hybrid Solar-Wind"
        reasoning = (
            "This site exhibits high potential for both solar and wind resources. "
            "A hybrid deployment utilizes the shared grid infrastructure efficiently: solar peaks during "
            "the day and in summer, while wind peaks at night and during winter, stabilizing the export profile."
        )
        # Optimal ratio: e.g. 70% solar, 30% wind based on land limits
        solar_capacity = round(max_solar_mw * 0.6, 1)
        wind_capacity = round(max_wind_mw * 0.4, 1)
        target_capacity_mw = solar_capacity + wind_capacity
        tech_split = f"{solar_capacity} MW Solar PV + {wind_capacity} MW Wind Turbines"
    elif wind_cf >= 25.0 and wind_cf > solar_cf:
        recommended_tech = "Wind Turbines"
        reasoning = (
            f"Strong wind resource profiles (hub wind speed {wind_data['average_wind_speed']} m/s) "
            "make a dedicated wind farm the most economically viable option. High capacity factor outperforms solar."
        )
        target_capacity_mw = max_wind_mw
        tech_split = f"{target_capacity_mw} MW Wind Power"
    else:
        recommended_tech = "Solar PV"
        reasoning = (
            "Moderate slopes, high solar irradiance, and lower wind speed profiles favor a dedicated solar PV installation. "
            "Solar arrays can be deployed rapidly and have a highly predictable generation profile."
        )
        target_capacity_mw = max_solar_mw
        tech_split = f"{target_capacity_mw} MW Solar PV"

    # 3. Capital Expenditure (CAPEX) & Operating Expenditure (OPEX) Estimations
    # Solar: ~$1.0 million per MW, OPEX ~$15,000/MW/year
    # Wind: ~$1.4 million per MW, OPEX ~$35,000/MW/year
    if recommended_tech == "Solar PV":
        capex = target_capacity_mw * 1.0 # Million USD
        opex = target_capacity_mw * 15000 / 1000000 # Million USD/year
    elif recommended_tech == "Wind Turbines":
        capex = target_capacity_mw * 1.4
        opex = target_capacity_mw * 35000 / 1000000
    else: # Hybrid
        solar_cap = max_solar_mw * 0.6
        wind_cap = max_wind_mw * 0.4
        capex = (solar_cap * 1.0) + (wind_cap * 1.4)
        opex = ((solar_cap * 15000) + (wind_cap * 35000)) / 1000000

    capex = round(capex, 2)
    opex = round(opex, 3)

    # 4. Grid Connection Feasibility
    grid_dist = infra["distance_to_transmission"]
    if grid_dist < 1.0:
        grid_status = "Excellent - Immediate connection possible"
        grid_cost_est = "Low (< $100k)"
    elif grid_dist < 5.0:
        grid_status = "Good - Requires short extension line"
        grid_cost_est = f"Moderate (~${round(grid_dist * 120, 0)}k)"
    else:
        grid_status = "Challenging - Remote site requiring major transmission buildout"
        grid_cost_est = f"High (~${round(grid_dist * 150, 0)}k)"

    # 5. Phased Expansion Plan
    phases = [
        {
            "phase": "Phase 1: Civil Works & Interconnection (Months 1-12)",
            "details": f"Construct access roads, lay down substation components, build extension line of {grid_dist} km."
        },
        {
            "phase": "Phase 2: Initial Capacity Deployment (Months 13-18)",
            "details": f"Install 50% of target capacity ({round(target_capacity_mw * 0.5, 1)} MW) to start generating revenue and test grid integration."
        },
        {
            "phase": "Phase 3: Full Buildout & Battery Storage (Months 19-30)",
            "details": f"Deploy final capacity. Integrate a {round(target_capacity_mw * 0.25, 1)} MW / 4h battery storage system to mitigate solar/wind curtailment."
        }
    ]

    return {
        "recommended_technology": recommended_tech,
        "technology_split": tech_split,
        "recommended_capacity_mw": target_capacity_mw,
        "reasoning": reasoning,
        "economic_estimates": {
            "estimated_capex_million_usd": capex,
            "estimated_opex_million_usd_year": opex,
            "grid_connection_status": grid_status,
            "grid_connection_cost": grid_cost_est
        },
        "expansion_plan": phases
    }
