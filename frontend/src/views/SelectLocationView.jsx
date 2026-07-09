import React, { useEffect, useRef, useState } from 'react';
import { 
  Map, 
  Search, 
  MapPin, 
  Sun, 
  Wind, 
  TrendingUp, 
  Cpu, 
  AlertCircle, 
  Check, 
  FileText, 
  Layers, 
  Compass, 
  Activity, 
  Download, 
  Database,
  ArrowRight
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

// Preset locations mapping
const INDIAN_LOCATIONS = [
  {
    name: "Bhadla Solar Park",
    district: "Jodhpur",
    state: "Rajasthan",
    lat: 27.539,
    lon: 71.918,
    climateZone: "Hot Arid Desert",
    landType: "Desert Sand / Flat Wasteland",
    solarIrradiance: 6.35,
    sunshineHours: 9.6,
    sunnyDays: 325,
    temperature: 34.8,
    windSpeed: 3.9,
    windPowerDensity: 98.0,
    turbineHeight: 80,
    substation: "Bhadla 765kV Pooling Substation (1.2 km)",
    transmission: "PGCIL 765kV Inter-State Line (0.6 km)",
    highway: "National Highway 15 (2.5 km)",
    railway: "Phalodi Junction (42 km)",
    water: "Indira Gandhi Canal pipeline (12 km)",
    majorCity: "Jodhpur (175 km)"
  },
  {
    name: "Muppandal Wind Farm",
    district: "Kanyakumari",
    state: "Tamil Nadu",
    lat: 8.261,
    lon: 77.551,
    climateZone: "Tropical Wet-and-Dry",
    landType: "Scrubland / Mountain Gap Pass",
    solarIrradiance: 4.85,
    sunshineHours: 7.2,
    sunnyDays: 275,
    temperature: 28.5,
    windSpeed: 8.6,
    windPowerDensity: 524.0,
    turbineHeight: 120,
    substation: "Muppandal Wind Pooling Station (0.5 km)",
    transmission: "400kV Southern Grid Link (1.1 km)",
    highway: "National Highway 44 (0.2 km)",
    railway: "Nagercoil Junction (16 km)",
    water: "Groundwater borehole source (0.5 km)",
    majorCity: "Tirunelveli (68 km)"
  },
  {
    name: "Khavda Hybrid RE Park",
    district: "Kutch",
    state: "Gujarat",
    lat: 23.83,
    lon: 69.72,
    climateZone: "Hot Arid Salt Flat",
    landType: "Rann of Kutch Salt Flats",
    solarIrradiance: 6.10,
    sunshineHours: 8.9,
    sunnyDays: 315,
    temperature: 31.5,
    windSpeed: 7.3,
    windPowerDensity: 385.0,
    turbineHeight: 100,
    substation: "Khavda 765kV Pooling Grid Station (4.2 km)",
    transmission: "765kV Western Grid Corridor (3.0 km)",
    highway: "State Highway 45 (2.2 km)",
    railway: "Bhuj Railway Station (78 km)",
    water: "Narmada water canal terminal (14 km)",
    majorCity: "Bhuj (74 km)"
  },
  {
    name: "Leh Mountain Solar",
    district: "Leh",
    state: "Ladakh",
    lat: 34.152,
    lon: 77.577,
    climateZone: "High Altitude Cold Desert",
    landType: "Rocky Mountain Valley Plateau",
    solarIrradiance: 5.85,
    sunshineHours: 8.6,
    sunnyDays: 300,
    temperature: 8.2,
    windSpeed: 5.6,
    windPowerDensity: 198.0,
    turbineHeight: 90,
    substation: "Choglamsar Grid Station (5.5 km)",
    transmission: "220kV Leh-Srinagar Valley Line (2.8 km)",
    highway: "Srinagar-Leh Highway (1.2 km)",
    railway: "Udhampur Railway Station (425 km)",
    water: "Indus river stream runoff channel (2.0 km)",
    majorCity: "Srinagar (415 km)"
  },
  {
    name: "Anantapur Solar Hub",
    district: "Anantapur",
    state: "Andhra Pradesh",
    lat: 14.68,
    lon: 77.60,
    climateZone: "Hot Semi-Arid",
    landType: "Stony Scrub Plateau",
    solarIrradiance: 5.65,
    sunshineHours: 8.1,
    sunnyDays: 290,
    temperature: 29.8,
    windSpeed: 6.1,
    windPowerDensity: 275.0,
    turbineHeight: 110,
    substation: "NP Kunta 400kV Grid Station (11 km)",
    transmission: "400kV Interconnect Corridor (4.8 km)",
    highway: "National Highway 44 (3.2 km)",
    railway: "Anantapur Railway station (18 km)",
    water: "Local reservoir connection (4.0 km)",
    majorCity: "Bangalore (195 km)"
  },
  {
    name: "Pavagada Solar Cluster",
    district: "Tumakuru",
    state: "Karnataka",
    lat: 14.10,
    lon: 77.27,
    climateZone: "Hot Semi-Arid",
    landType: "Clay Soil Plains",
    solarIrradiance: 5.75,
    sunshineHours: 8.4,
    sunnyDays: 300,
    temperature: 28.5,
    windSpeed: 5.7,
    windPowerDensity: 205.0,
    turbineHeight: 100,
    substation: "Pavagada 400kV Substation (1.8 km)",
    transmission: "PGCIL 765kV High-voltage Line (1.5 km)",
    highway: "State Highway 3 (1.0 km)",
    railway: "Madhugiri Railway (34 km)",
    water: "Local irrigation canal source (4.5 km)",
    majorCity: "Tumkur (82 km)"
  },
  {
    name: "Satara Wind Farm",
    district: "Satara",
    state: "Maharashtra",
    lat: 17.68,
    lon: 73.98,
    climateZone: "Subtropical Monsoon",
    landType: "Western Ghats Hilly Plateau",
    solarIrradiance: 5.15,
    sunshineHours: 7.4,
    sunnyDays: 265,
    temperature: 24.2,
    windSpeed: 7.9,
    windPowerDensity: 430.0,
    turbineHeight: 120,
    substation: "Chalkewadi Grid Substation (0.8 km)",
    transmission: "220kV State Transmission Corridor (1.8 km)",
    highway: "National Highway 48 (6.2 km)",
    railway: "Satara Station (12 km)",
    water: "Krishna River canal feed (5.8 km)",
    majorCity: "Pune (105 km)"
  },
  {
    name: "Rewa Solar Project",
    district: "Rewa",
    state: "Madhya Pradesh",
    lat: 24.53,
    lon: 81.30,
    climateZone: "Humid Subtropical",
    landType: "Undulating Rocky Wasteland",
    solarIrradiance: 5.80,
    sunshineHours: 8.5,
    sunnyDays: 305,
    temperature: 30.2,
    windSpeed: 3.4,
    windPowerDensity: 72.0,
    turbineHeight: 80,
    substation: "Gurr Grid Station (2.5 km)",
    transmission: "400kV PGCIL Interconnection (1.1 km)",
    highway: "National Highway 30 (1.5 km)",
    railway: "Rewa Railway Station (12 km)",
    water: "Bansagar canal supply pipeline (3.5 km)",
    majorCity: "Jabalpur (225 km)"
  },
  {
    name: "Nizamabad Solar Valley",
    district: "Nizamabad",
    state: "Telangana",
    lat: 18.67,
    lon: 78.10,
    climateZone: "Tropical Wet-and-Dry",
    landType: "Lateritic Plateau Plains",
    solarIrradiance: 5.45,
    sunshineHours: 7.9,
    sunnyDays: 285,
    temperature: 31.2,
    windSpeed: 4.1,
    windPowerDensity: 105.0,
    turbineHeight: 90,
    substation: "Dichpally 400kV Substation (5.8 km)",
    transmission: "132kV TSTRANSCO Grid line (3.0 km)",
    highway: "National Highway 44 (2.0 km)",
    railway: "Nizamabad Junction (10 km)",
    water: "Sriram Sagar project pipeline (15 km)",
    majorCity: "Hyderabad (180 km)"
  }
];

export default function SelectLocationView({ user, projects, onSiteCreated }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersGroup = useRef(null);

  // States
  const [selectedCoords, setSelectedCoords] = useState({ lat: 22.9734, lon: 78.6569 }); // Center of India
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('feasibility');
  
  // Comparison state locks
  const [locationA, setLocationA] = useState(null);
  const [locationB, setLocationB] = useState(null);
  const [isComparing, setIsComparing] = useState(false);

  // Simulated results state
  const [report, setReport] = useState(null);

  // Filter state for lists
  const filteredPresets = INDIAN_LOCATIONS.filter(loc => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Run site analysis math model
  const runAnalysis = (lat, lon, presetName = null) => {
    // 1. Check if near any preset
    let target = presetsMatch(lat, lon);
    
    if (!target) {
      // Dynamic Simulation Math Model
      const latDiff = Math.abs(lat - 24.0);
      const isSouthWindy = (lat < 13.0 && lon < 80.0);
      const isWestWindy = (lat > 20.0 && lat < 24.5 && lon < 72.0);
      
      const solarIrradiance = Math.max(3.8, 6.4 - latDiff * 0.08 + (lat > 32.0 ? 0.2 : 0));
      const temperature = Math.max(10.0, 34.0 - latDiff * 0.4 - (lat > 32.0 ? 20.0 : 0));
      const windSpeed = isSouthWindy ? 8.2 : isWestWindy ? 7.1 : Math.max(2.8, 4.0 + (lat > 32.0 ? 1.5 : 0));
      
      const windPowerDensity = 0.5 * 1.225 * Math.pow(windSpeed, 3);
      const sunshineHours = solarIrradiance * 1.5;
      const sunnyDays = Math.round(260 + (6.4 - solarIrradiance) * -40);

      let landType = "Rocky Plateau Plains";
      let climateZone = "Subtropical Monsoon";
      if (lat > 32.0) {
        landType = "High Mountain Valley";
        climateZone = "Cold Mountain Desert";
      } else if (lat > 24.0 && lat < 30.0 && lon < 76.0) {
        landType = "Desert Sand";
        climateZone = "Hot Arid Desert";
      } else if (isWestWindy) {
        landType = "Salt Flats / Coastal Plain";
        climateZone = "Hot Semi-Arid";
      } else if (isSouthWindy) {
        landType = "Scrubland / Gap Pass";
        climateZone = "Tropical Wet-and-Dry";
      }

      target = {
        name: presetName || `Analyzed Coordinate Node`,
        district: presetName ? "Sized Area" : `Grid Sector ${Math.round(lat)}x${Math.round(lon)}`,
        state: guessState(lat, lon),
        lat: parseFloat(lat.toFixed(4)),
        lon: parseFloat(lon.toFixed(4)),
        climateZone,
        landType,
        solarIrradiance: parseFloat(solarIrradiance.toFixed(2)),
        sunshineHours: parseFloat(sunshineHours.toFixed(1)),
        sunnyDays: Math.min(365, sunnyDays),
        temperature: parseFloat(temperature.toFixed(1)),
        windSpeed: parseFloat(windSpeed.toFixed(2)),
        windPowerDensity: parseFloat(windPowerDensity.toFixed(1)),
        turbineHeight: windSpeed > 7.0 ? 120 : windSpeed > 5.0 ? 100 : 80,
        substation: "Local Grid Substation (4.5 km)",
        transmission: "State Grid Line 220kV (1.8 km)",
        highway: "National Highway Access (3.0 km)",
        railway: "Nearest Junction Station (24 km)",
        water: "Groundwater borehole availability",
        majorCity: "District Center (35 km)"
      };
    }

    // Perform Sizing, Capex & Revenues
    // Solar 10 MW sizing
    const solarCapacity = 10; // MW
    const solarCapex = solarCapacity * 4.6; // ₹46 Crores capex
    const solarOpex = solarCapex * 0.018; // ₹0.8 Crore/yr opex
    const annualSolarEnergyGen = solarCapacity * 1650 * 1000 * (target.solarIrradiance / 6.0); // kWh/year
    const annualSolarRevenue = (annualSolarEnergyGen * 2.52) / 10000000; // in Crores INR (tariff ₹2.52)
    const solarCarbonReduced = (annualSolarEnergyGen * 0.82) / 1000; // tons CO2/year
    const solarSubsidies = solarCapex * 0.15; // 15% subsidies

    // Wind 10 MW (5 turbines of 2 MW)
    const windTurbines = 5;
    const windCapacity = windTurbines * 2.0; // 10 MW
    const windCapex = windCapacity * 6.2; // ₹62 Crores capex
    const windOpex = windCapex * 0.026; // ₹1.6 Crore/yr opex
    const annualWindEnergyGen = windCapacity * 2950 * 1000 * (target.windSpeed / 7.5);
    const annualWindRevenue = (annualWindEnergyGen * 2.95) / 10000000; // tariff ₹2.95
    const windCarbonReduced = (annualWindEnergyGen * 0.82) / 1000;

    // Scores
    const solarScore = Math.min(100, Math.max(30, Math.round((target.solarIrradiance / 6.4) * 98)));
    const windScore = Math.min(100, Math.max(20, Math.round((target.windSpeed / 8.8) * 98)));

    let recommendation = "Not Recommended for Large-Scale Renewable Energy Projects";
    let suitabilityScore = Math.max(solarScore, windScore);
    let reasons = [];

    if (solarScore >= 80 && windScore >= 78) {
      recommendation = "Suitable for Both Solar and Wind Plants";
      suitabilityScore = Math.round((solarScore + windScore) / 2);
      reasons = ["Exceptional co-located solar radiation and strong consistent wind profiles", "Ideal topography for hybrid structural integration", "Minimizes grid connection costs via shared substation corridors"];
    } else if (solarScore >= 80 && solarScore > windScore) {
      recommendation = "Highly Suitable for Solar Plant";
      suitabilityScore = solarScore;
      reasons = ["Extremely high GHI values and clear skies (low cloud index)", "Negligible terrain slope gradient ensures easy tracking installation", "Optimal peak sunlight hours with minimal shading loss factors"];
    } else if (windScore >= 75) {
      recommendation = "Highly Suitable for Wind Plant";
      suitabilityScore = windScore;
      reasons = ["Strong and consistent wind velocity gap passes", "Substantial wind power density (W/m²) supporting multi-megawatt turbines", "Optimal wind velocity distributions with minimal turbulence"];
    } else {
      reasons = ["Marginal resource capabilities restrict investment feasibility", "High local cloud index or steep slopes increase installation costs", "Limited grid infrastructure access nearby"];
    }

    let suitabilityCategory = "Poor";
    if (suitabilityScore >= 90) suitabilityCategory = "Excellent";
    else if (suitabilityScore >= 75) suitabilityCategory = "Very Good";
    else if (suitabilityScore >= 60) suitabilityCategory = "Good";

    // ROI / Payback estimates
    const solarROI = ((annualSolarRevenue - solarOpex) / (solarCapex - solarSubsidies)) * 100;
    const solarPayback = (solarCapex - solarSubsidies) / (annualSolarRevenue - solarOpex);

    const windROI = ((annualWindRevenue - windOpex) / windCapex) * 100;
    const windPayback = windCapex / (annualWindRevenue - windOpex);

    setReport({
      ...target,
      solar: {
        score: solarScore,
        capacity: solarCapacity,
        capex: solarCapex,
        opex: solarOpex,
        generation: annualSolarEnergyGen,
        revenue: annualSolarRevenue,
        carbon: solarCarbonReduced,
        subsidies: solarSubsidies,
        roi: solarROI,
        payback: solarPayback
      },
      wind: {
        score: windScore,
        turbines: windTurbines,
        capacity: windCapacity,
        capex: windCapex,
        opex: windOpex,
        generation: annualWindEnergyGen,
        revenue: annualWindRevenue,
        carbon: windCarbonReduced,
        roi: windROI,
        payback: windPayback
      },
      recommendation,
      suitabilityScore,
      suitabilityCategory,
      reasons
    });
  };

  const presetsMatch = (lat, lon) => {
    return INDIAN_LOCATIONS.find(loc => 
      Math.abs(loc.lat - lat) < 0.05 && Math.abs(loc.lon - lon) < 0.05
    );
  };

  const guessState = (lat, lon) => {
    if (lat > 32.0) return "Ladakh";
    if (lat > 24.5 && lon < 76.0) return "Rajasthan";
    if (lat > 20.0 && lat < 24.5 && lon < 73.0) return "Gujarat";
    if (lat < 11.5) return "Tamil Nadu";
    if (lat < 15.5 && lon < 78.0) return "Karnataka";
    if (lat < 16.5 && lon >= 78.0) return "Andhra Pradesh";
    if (lat > 16.5 && lat < 21.0 && lon < 76.0) return "Maharashtra";
    if (lat > 21.0 && lat < 26.0 && lon > 76.0 && lon < 83.0) return "Madhya Pradesh";
    return "Deccan Region";
  };

  // Jump to specific coordinate
  const jumpTo = (loc) => {
    setSelectedCoords({ lat: loc.lat, lon: loc.lon });
    runAnalysis(loc.lat, loc.lon, loc.name);
    if (mapInstance.current) {
      mapInstance.current.setView([loc.lat, loc.lon], 9);
    }
  };

  // Setup leaflet map
  useEffect(() => {
    if (!mapRef.current) return;
    const L = window.L;

    // Center map on India
    const map = L.map(mapRef.current).setView([22.9734, 78.6569], 5);
    mapInstance.current = map;

    // Dark Matter Tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    markersGroup.current = L.layerGroup().addTo(map);

    // Initial preset markers
    INDIAN_LOCATIONS.forEach(loc => {
      L.marker([loc.lat, loc.lon], {
        icon: L.divIcon({
          className: 'bg-emerald-500 w-3 h-3 rounded-full border border-white glow-green'
        })
      }).addTo(markersGroup.current)
        .bindTooltip(`<span class="font-bold text-xs">${loc.name}</span><br/><span class="text-[10px] text-slate-400">${loc.state}</span>`, { sticky: true });
    });

    // Map Click Listener
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      setSelectedCoords({ lat, lon: lng });
      runAnalysis(lat, lng);
    });

    // Run initial analysis on Bhadla Solar Park preset
    runAnalysis(27.539, 71.918, "Bhadla Solar Park");

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
      }
    };
  }, []);

  // Update marker on selection
  useEffect(() => {
    if (!mapInstance.current) return;
    const L = window.L;
    
    // Clear old active pin
    mapInstance.current.eachLayer(layer => {
      if (layer instanceof L.Marker && layer.options.icon.options.className.includes('bg-blue-500')) {
        mapInstance.current.removeLayer(layer);
      }
    });

    // Draw active pin marker
    L.marker([selectedCoords.lat, selectedCoords.lon], {
      icon: L.divIcon({
        className: 'bg-blue-500 w-4 h-4 rounded-full border-2 border-white glow-blue'
      })
    }).addTo(mapInstance.current);
  }, [selectedCoords]);

  // Handle locking location comparison
  const lockLocation = (slot) => {
    if (slot === 'A') {
      setLocationA({ ...report });
      alert(`Location A locked: ${report.name}`);
    } else {
      setLocationB({ ...report });
      alert(`Location B locked: ${report.name}`);
    }
  };

  // Generate charts datasets
  const getMonthlyChartsData = () => {
    if (!report) return [];
    
    // Generate factors peaking appropriately for India monsoon/winter cycle
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    return months.map((m, idx) => {
      // Solar GHI peaks March-May, drops during Southwest Monsoon (July-August)
      const solarFactors = [0.9, 0.95, 1.1, 1.15, 1.2, 0.85, 0.75, 0.8, 0.95, 1.0, 0.95, 0.9];
      // Wind speed peaks during monsoon season (June-August)
      const windFactors = [0.75, 0.8, 0.85, 0.95, 1.15, 1.35, 1.45, 1.38, 1.1, 0.8, 0.72, 0.75];

      const monthlyGHI = report.solarIrradiance * solarFactors[idx];
      const monthlyWind = report.windSpeed * windFactors[idx];
      
      const solarYield = (report.solar.generation / 12) * solarFactors[idx] / 1000; // in MWh
      const windYield = (report.wind.generation / 12) * windFactors[idx] / 1000; // in MWh

      return {
        month: m,
        SolarGHI: parseFloat(monthlyGHI.toFixed(2)),
        WindSpeed: parseFloat(monthlyWind.toFixed(2)),
        SolarYield: Math.round(solarYield),
        WindYield: Math.round(windYield),
        TotalYield: Math.round(solarYield + windYield)
      };
    });
  };

  const chartData = getMonthlyChartsData();

  return (
    <div className="space-y-6">
      {/* Search Header card */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-[#111827]/80 p-5 rounded-xl border border-slate-800/80 glass gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <Compass className="w-5 h-5 text-amber-500 mr-2 animate-spin-slow" />
            Select Plant Location
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Search cities/states or click coordinates on the map to evaluate Solar and Wind suitability side-by-side.
          </p>
        </div>

        {/* Search Preset List Selector */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search Indian parks (Bhadla, Muppandal)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-lg py-2 pl-10 pr-4 text-xs glass-input font-semibold placeholder-slate-600 w-64"
          />
          {searchQuery && (
            <div className="absolute right-0 top-10 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl w-64 max-h-48 overflow-y-auto z-50 divide-y divide-slate-800/60">
              {filteredPresets.map(loc => (
                <div 
                  key={loc.name}
                  onClick={() => {
                    jumpTo(loc);
                    setSearchQuery('');
                  }}
                  className="p-2.5 hover:bg-slate-800/40 text-xs cursor-pointer flex justify-between items-center text-slate-300"
                >
                  <div>
                    <span className="font-bold block">{loc.name}</span>
                    <span className="text-[10px] text-slate-500">{loc.district}, {loc.state}</span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                </div>
              ))}
              {filteredPresets.length === 0 && (
                <div className="p-3 text-center text-xs text-slate-500 italic">No locations matched.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Grid Layout: Map Left, Suitability Summary Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Wrapper Column */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          {/* Map canvas */}
          <div className="relative h-[380px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <div ref={mapRef} className="w-full h-full"></div>
            <div className="absolute top-4 left-4 z-[1000] bg-slate-950/80 border border-slate-800 rounded px-2.5 py-1 text-[10px] text-slate-400 font-mono">
              Lat: {selectedCoords.lat.toFixed(4)}°N | Lon: {selectedCoords.lon.toFixed(4)}°E
            </div>
          </div>
          
          {/* Presets badge list */}
          <div className="flex flex-wrap gap-2 py-1">
            {INDIAN_LOCATIONS.slice(0, 5).map((loc) => (
              <button
                key={loc.name}
                onClick={() => jumpTo(loc)}
                className="px-2.5 py-1 text-[10px] font-bold bg-slate-900/60 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-full transition-all"
              >
                📍 {loc.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Area Recommendation Report */}
        {report && (
          <div className="glass-card border border-slate-800/80 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest block">Renewable Potential Score</span>
                <div className="flex items-baseline mt-1 space-x-1">
                  <h3 className="text-3xl font-black text-slate-100">{report.suitabilityScore}</h3>
                  <span className="text-xs text-slate-500 font-bold">/ 100</span>
                  <span className={`ml-3 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    report.suitabilityCategory === 'Excellent' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                    report.suitabilityCategory === 'Very Good' ? 'bg-teal-500/15 text-teal-400 border border-teal-500/25' :
                    report.suitabilityCategory === 'Good' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                    'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                  }`}>
                    {report.suitabilityCategory} Classification
                  </span>
                </div>
              </div>

              {/* Recommendation classification card */}
              <div className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg space-y-1">
                <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Feasibility Classification</span>
                <span className={`text-xs font-black block ${
                  report.recommendation.includes('Both') ? 'text-purple-400' :
                  report.recommendation.includes('Solar') ? 'text-amber-500' :
                  report.recommendation.includes('Wind') ? 'text-sky-400' : 'text-rose-400'
                }`}>
                  {report.recommendation}
                </span>
              </div>

              {/* Suitability Reasons list */}
              <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1">Key Suitability Factors</span>
                {report.reasons.map((r, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-[11px] text-slate-400">
                    <span className="text-emerald-400 shrink-0">✓</span>
                    <span className="leading-snug">{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lock buttons for Comparison feature */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80">
              <button 
                onClick={() => lockLocation('A')}
                className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all"
              >
                Lock Location A
              </button>
              <button 
                onClick={() => lockLocation('B')}
                className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-bold transition-all"
              >
                Lock Location B
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs Menu Panel */}
      {report && (
        <div className="space-y-6">
          <div className="flex border-b border-slate-800/80 gap-6 text-xs font-bold text-slate-400">
            <button 
              onClick={() => { setActiveTab('feasibility'); setIsComparing(false); }}
              className={`pb-2.5 transition-colors relative ${activeTab === 'feasibility' && !isComparing ? 'text-blue-500' : 'hover:text-slate-200'}`}
            >
              {activeTab === 'feasibility' && !isComparing && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></span>}
              Detailed Plant Feasibility
            </button>
            <button 
              onClick={() => { setActiveTab('infrastructure'); setIsComparing(false); }}
              className={`pb-2.5 transition-colors relative ${activeTab === 'infrastructure' && !isComparing ? 'text-blue-500' : 'hover:text-slate-200'}`}
            >
              {activeTab === 'infrastructure' && !isComparing && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></span>}
              Infrastructure & Constraints
            </button>
            <button 
              onClick={() => { setActiveTab('charts'); setIsComparing(false); }}
              className={`pb-2.5 transition-colors relative ${activeTab === 'charts' && !isComparing ? 'text-blue-500' : 'hover:text-slate-200'}`}
            >
              {activeTab === 'charts' && !isComparing && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></span>}
              Monthly Yield Charts
            </button>
            <button 
              onClick={() => { setIsComparing(true); }}
              className={`pb-2.5 transition-colors relative ${isComparing ? 'text-purple-400' : 'hover:text-slate-200'}`}
            >
              {isComparing && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500"></span>}
              Location Comparison (A vs B)
            </button>
          </div>

          {/* Render Tab Contents */}
          {!isComparing && activeTab === 'feasibility' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Solar Plant analysis */}
              <div className="glass-card border border-slate-800 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center border-b border-slate-800 pb-2">
                  <Sun className="w-4.5 h-4.5 text-amber-500 mr-2" />
                  Solar Plant Assessment (10 MW Model)
                </h3>
                <div className="grid grid-cols-2 gap-3.5 text-xs">
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">GHI Irradiance</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.solarIrradiance} kWh/m²/day</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Avg Sunshine Hours</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.sunshineHours} Hrs/day</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Sunny Days</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.sunnyDays} Days/yr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Avg Temp</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.temperature} °C</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">CAPEX Cost</span>
                    <span className="font-extrabold text-emerald-400 mt-0.5 block">₹{report.solar.capex.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Annual OPEX</span>
                    <span className="font-extrabold text-rose-400 mt-0.5 block">₹{report.solar.opex.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Solar Generation</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{(report.solar.generation / 1000000).toFixed(2)} MU/yr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Annual Revenue</span>
                    <span className="font-extrabold text-emerald-400 mt-0.5 block">₹{report.solar.revenue.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Carbon Reduced</span>
                    <span className="font-extrabold text-teal-400 mt-0.5 block">{Math.round(report.solar.carbon)} tCO₂/yr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">SEC/MNRE Subsidies</span>
                    <span className="font-extrabold text-amber-500 mt-0.5 block">₹{report.solar.subsidies.toFixed(2)} Cr</span>
                  </div>
                </div>
              </div>

              {/* Wind Plant analysis */}
              <div className="glass-card border border-slate-800 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center border-b border-slate-800 pb-2">
                  <Wind className="w-4.5 h-4.5 text-sky-400 mr-2" />
                  Wind Plant Assessment (10 MW Model)
                </h3>
                <div className="grid grid-cols-2 gap-3.5 text-xs">
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Avg Wind Speed</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.windSpeed} m/s</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Wind Power Density</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.windPowerDensity} W/m²</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Suitable Turbine Height</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.turbineHeight} m</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Turbine Count (2MW each)</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{report.wind.turbines} Turbines</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">CAPEX Cost</span>
                    <span className="font-extrabold text-emerald-400 mt-0.5 block">₹{report.wind.capex.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Annual OPEX</span>
                    <span className="font-extrabold text-rose-400 mt-0.5 block">₹{report.wind.opex.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Wind Generation</span>
                    <span className="font-extrabold text-slate-200 mt-0.5 block">{(report.wind.generation / 1000000).toFixed(2)} MU/yr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Annual Revenue</span>
                    <span className="font-extrabold text-emerald-400 mt-0.5 block">₹{report.wind.revenue.toFixed(2)} Cr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Carbon Reduced</span>
                    <span className="font-extrabold text-teal-400 mt-0.5 block">{Math.round(report.wind.carbon)} tCO₂/yr</span>
                  </div>
                  <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Government Subsidies</span>
                    <span className="font-extrabold text-slate-500 mt-0.5 block">N/A (Generation Based)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isComparing && activeTab === 'infrastructure' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              {/* Proximity Vectors */}
              <div className="glass-card border border-slate-800 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
                  Infrastructure & Logistical Connectivity
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Nearest Power Substation:</span>
                    <span className="font-bold text-slate-200">{report.substation}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Grid Trunk Transmission:</span>
                    <span className="font-bold text-slate-200">{report.transmission}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Highway Logistics Access:</span>
                    <span className="font-bold text-slate-200">{report.highway}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Railway Logistics Access:</span>
                    <span className="font-bold text-slate-200">{report.railway}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Operational Water Availability:</span>
                    <span className="font-bold text-slate-200">{report.water}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                    <span className="text-slate-400 font-semibold">Distance to Major Cities:</span>
                    <span className="font-bold text-slate-200">{report.majorCity}</span>
                  </div>
                </div>
              </div>

              {/* Geographic Constraints */}
              <div className="glass-card border border-slate-800 p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
                  Environmental & Site Soil Profile
                </h3>
                <div className="space-y-3.5">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Land Cover Type:</span>
                    <span className="font-bold text-slate-200">{report.landType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Climatic Zoning Classification:</span>
                    <span className="font-bold text-slate-200">{report.climateZone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Terrain Contour Slope:</span>
                    <span className="font-bold text-slate-200">{report.lat > 32.0 ? 'Steep Mountains' : 'Highly Flat (<2.0°)'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Ecological Buffer Status:</span>
                    <span className={`font-bold ${report.lat > 33 && report.lon < 78 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {report.lat > 33 && report.lon < 78 ? 'Restricted Zone Boundary' : 'Safe Clear Corridor'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isComparing && activeTab === 'charts' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Monthly solar radiation */}
              <div className="glass-card border border-slate-800 p-5 space-y-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Monthly Solar Irradiance (GHI)</h4>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Area type="monotone" dataKey="SolarGHI" name="GHI (kWh/m²/d)" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Monthly wind speed */}
              <div className="glass-card border border-slate-800 p-5 space-y-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Monthly Wind Velocities (m/s)</h4>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Line type="monotone" dataKey="WindSpeed" name="Wind (m/s)" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Expected power generation */}
              <div className="glass-card border border-slate-800 p-5 space-y-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">Expected Power Generation (MWh)</h4>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                      <Legend wrapperStyle={{ fontSize: '9px' }} />
                      <Bar dataKey="SolarYield" name="Solar" fill="#f59e0b" stackId="a" />
                      <Bar dataKey="WindYield" name="Wind" fill="#0ea5e9" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* Comparison View */}
          {isComparing && (
            <div className="glass-card border border-slate-800 p-5 space-y-5">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
                  <Database className="w-4 h-4 mr-1.5 text-purple-400" />
                  Side-by-side Feasibility Matrix Comparison
                </h3>
                <span className="text-[10px] text-slate-500 font-bold">Lock Location A and B to populate comparison</span>
              </div>

              {locationA && locationB ? (
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                        <th className="py-2.5">Key Performance Indicator</th>
                        <th className="py-2.5 text-blue-400 font-black">Location A: {locationA.name} ({locationA.state})</th>
                        <th className="py-2.5 text-purple-400 font-black">Location B: {locationB.name} ({locationB.state})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-semibold text-slate-300">
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Coordinates (Lat, Lon)</td>
                        <td className="py-3 font-mono">{locationA.lat}°N, {locationA.lon}°E</td>
                        <td className="py-3 font-mono">{locationB.lat}°N, {locationB.lon}°E</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Climate & Soil Profile</td>
                        <td className="py-3">{locationA.climateZone} / {locationA.landType}</td>
                        <td className="py-3">{locationB.climateZone} / {locationB.landType}</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Solar Potential Score</td>
                        <td className="py-3 text-amber-500 font-black">{locationA.solar.score} / 100</td>
                        <td className="py-3 text-amber-500 font-black">{locationB.solar.score} / 100</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Wind Potential Score</td>
                        <td className="py-3 text-sky-400 font-black">{locationA.wind.score} / 100</td>
                        <td className="py-3 text-sky-400 font-black">{locationB.wind.score} / 100</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Solar Cap Cost (CAPEX)</td>
                        <td className="py-3 text-emerald-400 font-extrabold">₹{locationA.solar.capex.toFixed(2)} Crore</td>
                        <td className="py-3 text-emerald-400 font-extrabold">₹{locationB.solar.capex.toFixed(2)} Crore</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Wind Cap Cost (CAPEX)</td>
                        <td className="py-3 text-emerald-400 font-extrabold">₹{locationA.wind.capex.toFixed(2)} Crore</td>
                        <td className="py-3 text-emerald-400 font-extrabold">₹{locationB.wind.capex.toFixed(2)} Crore</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Est. Annual Solar Revenue</td>
                        <td className="py-3 text-emerald-400 font-bold">₹{locationA.solar.revenue.toFixed(2)} Cr/yr</td>
                        <td className="py-3 text-emerald-400 font-bold">₹{locationB.solar.revenue.toFixed(2)} Cr/yr</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Est. Annual Wind Revenue</td>
                        <td className="py-3 text-emerald-400 font-bold">₹{locationA.wind.revenue.toFixed(2)} Cr/yr</td>
                        <td className="py-3 text-emerald-400 font-bold">₹{locationB.wind.revenue.toFixed(2)} Cr/yr</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Estimated Solar ROI / Payback</td>
                        <td className="py-3 text-slate-200">{locationA.solar.roi.toFixed(1)}% / {locationA.solar.payback.toFixed(1)} Yrs</td>
                        <td className="py-3 text-slate-200">{locationB.solar.roi.toFixed(1)}% / {locationB.solar.payback.toFixed(1)} Yrs</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Estimated Wind ROI / Payback</td>
                        <td className="py-3 text-slate-200">{locationA.wind.roi.toFixed(1)}% / {locationA.wind.payback.toFixed(1)} Yrs</td>
                        <td className="py-3 text-slate-200">{locationB.wind.roi.toFixed(1)}% / {locationB.wind.payback.toFixed(1)} Yrs</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Grid Substation Distance</td>
                        <td className="py-3">{locationA.substation.split(" (")[1]?.replace(")", "") || "Local"}</td>
                        <td className="py-3">{locationB.substation.split(" (")[1]?.replace(")", "") || "Local"}</td>
                      </tr>
                      <tr>
                        <td className="py-3 text-slate-400 font-bold">Feasibility Recommendation</td>
                        <td className="py-3 font-extrabold text-blue-400 text-[11px]">{locationA.recommendation}</td>
                        <td className="py-3 font-extrabold text-purple-400 text-[11px]">{locationB.recommendation}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 font-bold">
                  Please click "Lock Location A" and "Lock Location B" on the right panel above while inspecting locations to compare side-by-side.
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
