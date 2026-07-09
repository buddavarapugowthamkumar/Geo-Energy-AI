import math
from typing import Dict, Any, List

def calculate_wind_potential(env_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Wind Potential Prediction Engine.
    Estimates wind energy metrics and turbine suitability based on environmental factors.
    """
    env = env_data["environmental"]
    
    # Extract factors
    wind_10m = env["wind_speed"]  # m/s measured at 10m
    elevation = env["elevation"]  # meters
    slope = env["land_slope"]
    
    # 1. Wind Shear: scale wind speed from 10m to standard turbine hub height (100m)
    # Power law: U = U0 * (z / z0) ^ alpha
    # alpha (shear exponent) is higher in rough terrain, lower in smooth terrain
    alpha = 0.14 if slope < 5.0 else 0.20
    hub_height = 100.0 # meters
    wind_speed_hub = round(wind_10m * ((hub_height / 10.0) ** alpha), 2)
    
    # 2. Air Density (kg/m3): decreases with elevation
    # P = P0 * e^(-M * g * h / R * T) -> simplified as 1.225 * exp(-0.00012 * elevation)
    air_density = round(1.225 * math.exp(-0.000115 * elevation), 3)
    
    # 3. Wind Power Density (WPD) in W/m2 at hub height
    # WPD = 0.5 * rho * V^3
    wpd = round(0.5 * air_density * (wind_speed_hub ** 3), 1)
    
    # 4. Turbulence Intensity (TI): higher in complex terrains (slope, rough surface)
    turbulence_intensity = round(9.0 + (slope * 0.7) + (elevation / 800.0), 2)
    
    # 5. Turbine Suitability Class (IEC standard)
    if wind_speed_hub >= 8.5:
        suitability_class = "IEC Class I (High Wind)"
    elif wind_speed_hub >= 7.5:
        suitability_class = "IEC Class II (Medium Wind)"
    elif wind_speed_hub >= 6.0:
        suitability_class = "IEC Class III (Low Wind)"
    else:
        suitability_class = "IEC Unsuitable (Low Speed)"
        
    # 6. Capacity Factor & Expected Energy Output (for 1 MW / 1000 kW turbine)
    # Cut-in: 3.0 m/s, Rated: 11.5 m/s, Cut-out: 25.0 m/s
    if wind_speed_hub < 3.0 or wind_speed_hub >= 25.0:
        cf = 0.0
    elif wind_speed_hub >= 11.5:
        cf = 42.0 # Rated capacity factor (approx 42% max for typical modern turbines)
    else:
        # Interpolate between cut-in and rated (quadratic wind power behavior)
        cf = round(((wind_speed_hub - 3.0) / (11.5 - 3.0)) ** 2 * 42.0, 2)
        
    # Apply minor penalty for high turbulence or high slopes
    if turbulence_intensity > 15.0:
        cf = round(cf * 0.95, 2)
    if slope > 15.0:
        cf = round(cf * 0.90, 2)
        
    capacity_factor = cf
    expected_annual_energy = round(1000.0 * 8760.0 * (capacity_factor / 100.0), 0)
    
    # 7. Seasonal Wind Forecast (kWh distribution for 1 MW capacity)
    # Typically higher in Winter/Spring (months 11,0,1,2,3) and lower in Summer (months 5,6,7)
    # Let's model a standard seasonal wind distribution
    seasonal_wind_factors = [
        0.105, 0.100, 0.095, 0.080, 0.070, 0.060,  # Jan - Jun
        0.055, 0.065, 0.075, 0.090, 0.100, 0.105   # Jul - Dec
    ]
    
    monthly_forecasts = []
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    
    for i, frac in enumerate(seasonal_wind_factors):
        monthly_forecasts.append({
            "month": months[i],
            "energy": round(expected_annual_energy * frac, 0)
        })
        
    return {
        "average_wind_speed": wind_speed_hub,
        "wind_power_density": wpd,
        "turbulence_intensity": turbulence_intensity,
        "turbine_class": suitability_class,
        "capacity_factor": capacity_factor,
        "expected_annual_energy": expected_annual_energy,
        "seasonal_forecast": monthly_forecasts
    }
