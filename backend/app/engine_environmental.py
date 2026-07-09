import math
import random
from typing import Dict, Any

def get_environmental_and_gis_data(lat: float, lon: float) -> Dict[str, Any]:
    """
    Simulates high-fidelity geospatial and environmental analytics specifically tailored
    to Indian renewable energy hotspots (Rajasthan, Gujarat, Tamil Nadu, Ladakh, Karnataka, etc.)
    by generating deterministic physical and GIS factors based on latitude/longitude.
    """
    
    # 1. Deterministic pseudo-random seed based on coordinate hash to ensure consistency
    coord_hash = int(abs(lat * 10000) + abs(lon * 10000))
    random.seed(coord_hash)
    
    # Identify Region/State based on coordinates mapping
    region_name = "India Coordinates"
    terrain_type = "Rolling Plains"
    nearest_highway = "National Highway 44 (NH44)"
    
    # 2. Check region profiles
    # Ladakh (Leh) region (~32°N to 36°N, 75°E to 79°E)
    if 32.0 <= lat <= 36.0 and 75.0 <= lon <= 79.0:
        region_name = "Ladakh Cold Desert"
        elevation = 3500.0 + random.uniform(-100.0, 100.0)
        land_slope = 18.5 + random.uniform(-5.0, 5.0)
        vegetation_index = 0.05
        solar_irradiance = 5.8 # Thin atmosphere, high solar potential
        wind_speed = 5.2 + random.uniform(-1.0, 1.0)
        temperature = 8.5 # Cold temperatures
        rainfall = 110.0 # Cold desert, low rainfall
        cloud_cover = 10.0
        terrain_type = "High Mountain Desert"
        nearest_highway = "Leh-Manali Highway (NH3)"
        
    # Rajasthan desert region (~24°N to 30°N, 69°E to 76°E)
    elif 24.0 <= lat <= 30.0 and 69.0 <= lon <= 76.0:
        region_name = "Rajasthan Desert Zone"
        elevation = 210.0 + random.uniform(-50.0, 50.0)
        land_slope = 0.7 + random.uniform(-0.3, 0.5)
        vegetation_index = 0.09
        solar_irradiance = 6.3 # Extremely high desert GHI
        wind_speed = 4.1 + random.uniform(-0.8, 0.8)
        temperature = 35.2
        rainfall = 140.0 # Extremely dry
        cloud_cover = 7.0
        terrain_type = "Sandy Desert"
        nearest_highway = "National Highway 15 (NH15)"
        
    # Gujarat coastal/salt flat region (~20°N to 24.5°N, 68°E to 74°E)
    elif 20.0 <= lat <= 24.5 and 68.0 <= lon <= 74.0:
        region_name = "Gujarat Kutch Plains"
        elevation = 35.0 + random.uniform(-15.0, 20.0)
        land_slope = 0.4 + random.uniform(-0.2, 0.3)
        vegetation_index = 0.12
        solar_irradiance = 5.9
        wind_speed = 7.2 + random.uniform(-1.2, 1.2) # High coastal winds
        temperature = 31.5
        rainfall = 420.0
        cloud_cover = 15.0
        terrain_type = "Salt Flats / Saline Clay"
        nearest_highway = "National Highway 8A (NH8A)"
        
    # Tamil Nadu windy region (~8°N to 12.5°N, 76.5°E to 79.5°E)
    elif 8.0 <= lat <= 12.5 and 76.5 <= lon <= 79.5:
        region_name = "Tamil Nadu Coastal Pass"
        elevation = 55.0 + random.uniform(-20.0, 40.0)
        land_slope = 1.1 + random.uniform(-0.4, 0.6)
        vegetation_index = 0.38
        solar_irradiance = 5.1
        wind_speed = 8.4 + random.uniform(-1.5, 1.5) # Exceptional pass/monsoon wind speed
        temperature = 28.5
        rainfall = 910.0
        cloud_cover = 32.0
        terrain_type = "Savanna Scrubland"
        nearest_highway = "National Highway 7 (NH7)"
        
    # Default South/Central India (Karnataka, Andhra Pradesh, Maharashtra, MP, Telangana)
    else:
        region_name = "Deccan Plateau Hub"
        elevation = 550.0 + random.uniform(-150.0, 150.0)
        land_slope = 2.5 + random.uniform(-1.0, 1.5)
        vegetation_index = 0.28
        solar_irradiance = 5.6
        wind_speed = 6.2 + random.uniform(-1.0, 1.0) # High-altitude plateau wind
        temperature = 27.0
        rainfall = 760.0
        cloud_cover = 28.0
        terrain_type = "Rocky Clay Plains"
        nearest_highway = "National Highway 4 (NH4)"

    # --- Infrastructure Grid Calculations ---
    # Simulate infrastructure networks relative to coordinates
    lat_road_dist = abs(lat - round(lat / 0.15) * 0.15) * 111.0
    lon_road_dist = abs(lon - round(lon / 0.15) * 0.15) * 111.0 * math.cos(math.radians(lat))
    distance_to_road = max(0.04, min(lat_road_dist, lon_road_dist) + random.uniform(-0.02, 0.02))
    
    lat_grid_dist = abs(lat - round(lat / 0.25) * 0.25) * 111.0
    lon_grid_dist = abs(lon - round(lon / 0.25) * 0.25) * 111.0 * math.cos(math.radians(lat))
    distance_to_transmission = max(0.08, min(lat_grid_dist, lon_grid_dist) + random.uniform(-0.04, 0.04))
    
    distance_to_substation = distance_to_transmission * 1.4 + distance_to_road * 0.9 + random.uniform(0.3, 1.5)
    nearest_urban_area = max(1.8, 25.0 * abs(math.sin(lat * 0.6) * math.cos(lon * 0.6)) + random.uniform(0.0, 8.0))

    # --- Constraint check against Indian national protected reserves ---
    protected_centers = [
        (26.8, 70.9, "Desert National Park (Rajasthan)"),
        (21.1, 70.8, "Gir Forest National Park (Gujarat)"),
        (11.5, 76.6, "Mudumalai Biosphere Reserve (Tamil Nadu)"),
        (33.9, 77.3, "Hemis National Park (Ladakh)")
    ]
    in_protected_zone = False
    for p_lat, p_lon, park_name in protected_centers:
        dist = math.sqrt((lat - p_lat)**2 + (lon - p_lon)**2) * 111.0
        if dist < 35.0: # within 35km radius
            in_protected_zone = True
            break

    # Water proximity check (simulating major rivers/coastline in India)
    near_water_bodies = False
    if region_name == "Gujarat Kutch Plains" and lat < 22.5: # Gulf of Kutch proximity
        near_water_bodies = True
    elif region_name == "Tamil Nadu Coastal Pass" and lon > 78.5: # Bay of Bengal proximity
        near_water_bodies = True
        
    on_agricultural_land = False
    if land_slope < 3.0 and elevation < 400.0 and vegetation_index > 0.35 and not in_protected_zone:
        on_agricultural_land = True

    # Assemble simulated metrics
    return {
        "environmental": {
            "solar_irradiance": round(solar_irradiance, 2),
            "wind_speed": round(wind_speed, 2),
            "wind_direction": int((180 + 45 * math.sin(lat * 4.0)) % 360),
            "temperature": round(temperature, 1),
            "rainfall": round(rainfall, 0),
            "cloud_cover": round(cloud_cover, 1),
            "elevation": round(elevation, 1),
            "land_slope": round(land_slope, 2),
            "vegetation_index": round(vegetation_index, 2),
            "region": region_name,
            "terrain_type": terrain_type
        },
        "infrastructure": {
            "distance_to_road": round(distance_to_road, 2),
            "distance_to_transmission": round(distance_to_transmission, 2),
            "distance_to_substation": round(distance_to_substation, 2),
            "nearest_urban_area": round(nearest_urban_area, 1),
            "in_protected_zone": in_protected_zone,
            "on_agricultural_land": on_agricultural_land,
            "near_water_bodies": near_water_bodies,
            "nearest_substation": f"{round(distance_to_substation, 1)} km from State Grid Substation",
            "nearest_highway": f"{nearest_highway} ({round(distance_to_road, 1)} km)"
        }
    }
