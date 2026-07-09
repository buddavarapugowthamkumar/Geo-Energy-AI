import React, { useState } from 'react';
import { 
  Map, 
  Layers, 
  Settings, 
  Check, 
  AlertTriangle, 
  ShieldAlert, 
  Database,
  Search,
  Eye,
  RefreshCw,
  Compass
} from 'lucide-react';
import { IndiaStateCapacityChart } from '../components/AnalyticsCharts';

export default function GisDashboard({ user, projects, sites, onRefreshData }) {
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [isSimulatingGis, setIsSimulatingGis] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleRunGisSimulation = async () => {
    if (!selectedSiteId) return;
    setIsSimulatingGis(true);
    // Simulate complex GIS geoprocess
    await new Promise(r => setTimeout(r, 1500));
    setIsSimulatingGis(false);
    alert("Copernicus Sentinel Hub satellite imagery parsed: NDVI indices and slope gradients updated in database.");
  };

  const selectedSite = sites.find(s => s.id.toString() === selectedSiteId);

  // Filter sites based on search query
  const filteredSites = sites.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-[#111827]/80 p-5 rounded-xl border border-slate-800/80 glass gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <Layers className="w-5 h-5 text-emerald-400 mr-2" />
            GIS Analyst Console
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Perform terrain slopes, proximity constraints checks, and integrate environmental vector layers.
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search site grids..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-lg py-2 pl-10 pr-4 text-xs glass-input font-semibold placeholder-slate-600 w-64"
          />
        </div>
      </div>

      {/* India State Capacity Chart (Requirement 11/12) */}
      <div className="glass-card border border-slate-800/85 p-5">
        <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider mb-4 flex items-center">
          <Compass className="w-4 h-4 mr-1.5 text-blue-500 animate-spin-slow" />
          India State-wise Installed Capacity Distribution (Solar vs Wind)
        </h3>
        <IndiaStateCapacityChart />
      </div>

      {/* Primary Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Table of sites showing coordinates & elevation data */}
        <div className="lg:col-span-2 glass-card border border-slate-800/85 p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
            <Database className="w-4 h-4 mr-1.5 text-blue-500" />
            Geospatial Vector Database
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-2">Site Node</th>
                  <th className="py-3 px-2">Coordinates</th>
                  <th className="py-3 px-2 text-center">Elevation (m)</th>
                  <th className="py-3 px-2 text-center">Slope (°)</th>
                  <th className="py-3 px-2">Constraints</th>
                  <th className="py-3 px-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSites.map((site) => {
                  const details = site.details_json ? JSON.parse(site.details_json) : {};
                  const infra = details?.infrastructure || {};
                  
                  return (
                    <tr key={site.id} className="hover:bg-slate-800/20 text-slate-300 transition-colors">
                      <td className="py-3.5 px-2 font-bold">{site.name}</td>
                      <td className="py-3.5 px-2 font-mono text-[11px] text-slate-400">
                        {site.latitude.toFixed(3)}°N, {site.longitude.toFixed(3)}°E
                      </td>
                      <td className="py-3.5 px-2 text-center font-bold text-sky-400">{site.elevation} m</td>
                      <td className="py-3.5 px-2 text-center font-bold">{details?.environmental?.land_slope || 0}°</td>
                      <td className="py-3.5 px-2">
                        <div className="flex space-x-1.5">
                          {infra.in_protected_zone && (
                            <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              Protected
                            </span>
                          )}
                          {infra.on_agricultural_land && (
                            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              Agriculture
                            </span>
                          )}
                          {!infra.in_protected_zone && !infra.on_agricultural_land && (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              Clear
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-2 text-center">
                        <button
                          onClick={() => setSelectedSiteId(site.id.toString())}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/80 transition-all"
                          title="Inspect GIS Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredSites.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500 font-bold">
                      No matching records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed GIS Inspectors */}
        <div className="glass-card border border-slate-800/85 p-5 space-y-5">
          <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
            <Compass className="w-4 h-4 mr-1.5 text-emerald-500" />
            GIS Inspector Panel
          </h3>

          {selectedSite ? (
            (() => {
              const details = selectedSite.details_json ? JSON.parse(selectedSite.details_json) : {};
              const env = details?.environmental || {};
              const infra = details?.infrastructure || {};
              
              return (
                <div className="space-y-5 animate-fade-in text-xs">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{selectedSite.name}</h4>
                    <span className="text-[10px] text-slate-500 font-bold">Proximity Vector Checks</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                      <span className="text-slate-400 font-semibold">Distance to Access Road:</span>
                      <span className="font-bold text-slate-200">{infra.distance_to_road} km</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                      <span className="text-slate-400 font-semibold">Distance to Grid:</span>
                      <span className={`font-bold ${infra.distance_to_transmission < 2.0 ? 'text-emerald-400' : 'text-slate-200'}`}>
                        {infra.distance_to_transmission} km
                      </span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                      <span className="text-slate-400 font-semibold">Distance to Substation:</span>
                      <span className="font-bold text-slate-200">{infra.distance_to_substation} km</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/60 p-2.5 border border-slate-800/60 rounded">
                      <span className="text-slate-400 font-semibold">Nearest City Center:</span>
                      <span className="font-bold text-slate-200">{infra.nearest_urban_area} km</span>
                    </div>
                  </div>

                  {/* Satellite trigger */}
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Remote Sensing Engine</span>
                    
                    <button
                      onClick={handleRunGisSimulation}
                      disabled={isSimulatingGis}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 py-2 rounded font-bold transition-all flex items-center justify-center space-x-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSimulatingGis ? 'animate-spin' : ''}`} />
                      <span>{isSimulatingGis ? "Analyzing Satellite Tiffs..." : "Query Copernicus Sentinel"}</span>
                    </button>
                  </div>

                  {infra.in_protected_zone && (
                    <div className="bg-rose-950/30 border border-rose-800/40 rounded-lg p-3 flex items-start space-x-2 text-[10px] text-rose-400 leading-normal">
                      <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>
                        <strong>Protected Zone Constraint</strong>: This site sits within a mapped national reserve buffer zone (Hemis/Mudumalai/Gir/Desert National Park). Siting is discouraged.
                      </span>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 font-bold">
              Select a site node from the table to run spatial vector inspectors.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
