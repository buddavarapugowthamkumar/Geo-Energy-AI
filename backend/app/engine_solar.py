from typing import Dict, Any, List

def calculate_solar_potential(env_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Solar Potential Prediction Engine.
    Estimates solar generation capacity and efficiency based on environmental factors.
    """
    env = env_data["environmental"]
    infra = env_data["infrastructure"]
    
    # Extract factors
    ghi = env["solar_irradiance"]  # kWh/m2/day
    temp = env["temperature"]
    slope = env["land_slope"]
    cloud_cover = env["cloud_cover"]
    
    # 1. Shading Loss: derived from land slope and surrounding terrain roughness
    shading_loss = round(1.2 + (slope * 0.45) + (cloud_cover * 0.05), 2)
    
    # 2. Panel Efficiency: standard silicon panel is 20% at 25C. 
    # Temperature coefficient of -0.4% / °C above 25C.
    base_eff = 20.5 # %
    if temp > 25.0:
        temp_coeff = -0.38 # %/C
        temp_loss = (temp - 25.0) * temp_coeff
        panel_efficiency = round(max(15.0, base_eff + temp_loss), 2)
    else:
        panel_efficiency = base_eff
        
    # 3. Performance Ratio (PR): ratio of actual to theoretical energy output
    # Impacted by temperature, shading, dust (rainfall cleans, no rainfall increases dust)
    dust_loss = max(1.0, 5.0 - (env["rainfall"] / 200.0))
    performance_ratio = round(84.0 - shading_loss - dust_loss - (max(0.0, temp - 20) * 0.15), 1)
    
    # 4. Annual Irradiance on tilted surface
    # Assuming optimal tilt: tilt irradiance is approx GHI * 1.18 in mid latitudes
    annual_irradiance_flat = ghi * 365.0
    optimal_tilt_factor = 1.15 if ghi > 4.5 else 1.10
    annual_irradiance = round(annual_irradiance_flat * optimal_tilt_factor, 1)
    
    # 5. Expected Annual Energy Output (kWh per 1 MW of DC installed capacity)
    # 1 MW standard system needs ~1000 kW. Under STC (1000 W/m2), 1 MW system produces 1000 kWh per Peak Sun Hour.
    # Annual Energy (kWh) = Installed Capacity (kW) * Peak Sun Hours * 365 * Performance Ratio
    peak_sun_hours = ghi # Equivalent hours/day at 1000 W/m2
    expected_energy_output = round(1000.0 * peak_sun_hours * 365.0 * (performance_ratio / 100.0), 0)
    
    # 6. Capacity Factor (%)
    # Capacity Factor = Actual Output / (Max Potential Output if running 24/7 at full nameplate capacity)
    max_theoretical_output = 1000.0 * 24.0 * 365.0 # 8,760,000 kWh
    capacity_factor = round((expected_energy_output / max_theoretical_output) * 100.0, 2)
    
    # 7. Seasonal Energy Forecast (Monthly distribution in kWh for 1 MW capacity)
    # Northern Hemisphere bell curve: peaking in June/July (months 5,6), lowest in Dec/Jan (months 11,0)
    # Using a sinusoidal month index shift
    monthly_fractions = [
        0.055, 0.065, 0.085, 0.095, 0.110, 0.115,  # Jan - Jun
        0.112, 0.100, 0.088, 0.075, 0.055, 0.045   # Jul - Dec
    ]
    
    # Adjust fractions slightly for low-latitude desert sites (more uniform) or high-latitude sites
    # Total of list should sum to 1.0
    monthly_forecasts = []
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    
    for i, frac in enumerate(monthly_fractions):
        monthly_forecasts.append({
            "month": months[i],
            "energy": round(expected_energy_output * frac, 0)
        })
        
    return {
        "annual_irradiance": annual_irradiance,
        "peak_sun_hours": round(peak_sun_hours, 2),
        "panel_efficiency": panel_efficiency,
        "shading_loss": shading_loss,
        "performance_ratio": performance_ratio,
        "expected_energy_output": expected_energy_output,
        "capacity_factor": capacity_factor,
        "seasonal_forecast": monthly_forecasts
    }
