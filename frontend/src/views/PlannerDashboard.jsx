import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  FolderPlus, 
  MapPin, 
  Layers, 
  TrendingUp, 
  ArrowRight, 
  Cpu, 
  AlertCircle,
  Activity,
  Sun,
  Wind,
  Sparkles,
  Zap,
  TrendingDown,
  Compass,
  Edit3,
  Trash2
} from 'lucide-react';
import { SeasonalForecastChart, SuitabilityFactorsChart } from '../components/AnalyticsCharts';

export default function PlannerDashboard({ user, projects, sites, onRefreshData }) {
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectRegion, setNewProjectRegion] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [compareSiteIds, setCompareSiteIds] = useState([]);

  // Project Editing States
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectRegion, setEditProjectRegion] = useState('');
  const [editProjectDesc, setEditProjectDesc] = useState('');

  // Site Editing States
  const [isEditingSite, setIsEditingSite] = useState(false);
  const [editSiteName, setEditSiteName] = useState('');
  const [editSiteLat, setEditSiteLat] = useState(0);
  const [editSiteLon, setEditSiteLon] = useState(0);
  const [editSiteArea, setEditSiteArea] = useState(0);
  const [editSiteOwnership, setEditSiteOwnership] = useState('');

  // Global platform statistics (Requirement 10)
  const [statsData, setStatsData] = useState({
    total_projects: 0,
    total_sites: 0,
    total_users: 0,
    recent_activities: []
  });

  // Fetch stats count
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatsData(res.data);
    } catch (e) {
      console.error("Failed to load dashboard statistics:", e);
    }
  };

  // Fetch data on load
  useEffect(() => {
    if (projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id.toString());
    }
  }, [projects]);

  useEffect(() => {
    fetchStats();
  }, [projects, sites]);

  const activeProject = projects.find(p => p.id.toString() === selectedProjectId);
  const activeSites = sites.filter(s => s.project_id.toString() === selectedProjectId);

  // Project submission (Create)
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/projects', {
        name: newProjectName,
        region: newProjectRegion,
        description: newProjectDesc
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNewProjectName('');
      setNewProjectRegion('');
      setNewProjectDesc('');
      setIsCreatingProject(false);
      onRefreshData();
      fetchStats();
    } catch (e) {
      console.error(e);
      alert("Failed to create project");
    }
  };

  // Update Project
  const startEditProject = () => {
    if (!activeProject) return;
    setEditProjectName(activeProject.name);
    setEditProjectRegion(activeProject.region || '');
    setEditProjectDesc(activeProject.description || '');
    setIsEditingProject(true);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/projects/${activeProject.id}`, {
        name: editProjectName,
        region: editProjectRegion,
        description: editProjectDesc
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditingProject(false);
      onRefreshData();
      fetchStats();
    } catch (err) {
      console.error(err);
      alert("Failed to update project");
    }
  };

  // Delete project
  const handleDeleteProject = async (projId) => {
    if (!window.confirm("Are you sure you want to delete this project and all its associated sites?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/projects/${projId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedProjectId('');
      onRefreshData();
      fetchStats();
    } catch (err) {
      console.error(err);
      alert("Failed to delete project");
    }
  };

  // Edit Site
  const startEditSite = () => {
    if (!selectedSite) return;
    setEditSiteName(selectedSite.name);
    setEditSiteLat(selectedSite.latitude);
    setEditSiteLon(selectedSite.longitude);
    setEditSiteArea(selectedSite.land_area);
    setEditSiteOwnership(selectedSite.land_ownership || 'Public BLM Lease');
    setIsEditingSite(false); // Make sure it's fresh
    setIsEditingSite(true);
  };

  const handleUpdateSite = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/api/sites/${selectedSite.id}`, {
        name: editSiteName,
        latitude: parseFloat(editSiteLat),
        longitude: parseFloat(editSiteLon),
        land_area: parseFloat(editSiteArea),
        land_ownership: editSiteOwnership
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditingSite(false);
      setSelectedSite(res.data); // Update viewer panel with recalculated details
      onRefreshData();
      fetchStats();
    } catch (err) {
      console.error(err);
      alert("Failed to update site details");
    }
  };

  // Delete Site
  const handleDeleteSite = async (siteId) => {
    if (!window.confirm("Are you sure you want to delete this site location?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/sites/${siteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedSite(null);
      onRefreshData();
      fetchStats();
    } catch (err) {
      console.error(err);
      alert("Failed to delete site");
    }
  };

  // Toggle comparison state
  const toggleCompare = (siteId) => {
    if (compareSiteIds.includes(siteId)) {
      setCompareSiteIds(compareSiteIds.filter(id => id !== siteId));
    } else {
      if (compareSiteIds.length >= 3) {
        alert("You can compare up to 3 sites simultaneously.");
        return;
      }
      setCompareSiteIds([...compareSiteIds, siteId]);
    }
  };

  // Calculate statistics
  const getStats = () => {
    if (activeSites.length === 0) return { totalCapacity: 0, avgSuitability: 0, bestSite: 'N/A' };
    
    let totalCap = 0;
    let sumSuitability = 0;
    let highestScore = -1;
    let highestSiteName = 'N/A';

    activeSites.forEach(s => {
      const details = s.details_json ? JSON.parse(s.details_json) : {};
      const cap = details?.optimization?.recommended_capacity_mw || 0;
      totalCap += cap;
      sumSuitability += s.suitability_score;
      if (s.suitability_score > highestScore) {
        highestScore = s.suitability_score;
        highestSiteName = s.name;
      }
    });

    return {
      totalCapacity: Math.round(totalCap),
      avgSuitability: Math.round(sumSuitability / activeSites.length),
      bestSite: highestSiteName
    };
  };

  const stats = getStats();
  const compareSites = sites.filter(s => compareSiteIds.includes(s.id));

  // Global summary variables (Requirement 9/10)
  const latestProjects = [...projects].sort((a,b) => b.id - a.id).slice(0, 3);
  const avgSolarIrradiance = sites.length > 0 
    ? (sites.reduce((acc, s) => {
        const details = s.details_json ? JSON.parse(s.details_json) : {};
        return acc + (details?.environmental?.solar_irradiance || 0);
      }, 0) / sites.length).toFixed(1)
    : '0.0';
    
  const avgWindSpeed = sites.length > 0 
    ? (sites.reduce((acc, s) => {
        const details = s.details_json ? JSON.parse(s.details_json) : {};
        return acc + (details?.wind_prediction?.average_wind_speed || 0);
      }, 0) / sites.length).toFixed(1)
    : '0.0';
    
  const avgSlope = sites.length > 0 
    ? (sites.reduce((acc, s) => {
        const details = s.details_json ? JSON.parse(s.details_json) : {};
        return acc + (details?.environmental?.land_slope || 0);
      }, 0) / sites.length).toFixed(1)
    : '0.0';

  const userRoleText = user.role === 'admin' ? 'Administrator' : 
                       user.role === 'planner' ? 'Renewable Energy Planner' : 
                       user.role === 'analyst' ? 'GIS Analyst' : 'Project Manager';

  return (
    <div className="space-y-6">
      {/* Global Portfolio Dashboard Overview (Requirement 9/10) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* User Role Card */}
        <div className="glass-card p-4 border border-slate-800/80 bg-[#111827]/40 flex items-center space-x-3.5">
          <div className="p-2.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Access Role</span>
            <span className="font-extrabold text-slate-200 text-xs truncate block uppercase">{user.username} ({userRoleText})</span>
          </div>
        </div>

        {/* Total Projects Card */}
        <div className="glass-card p-4 border border-slate-800/80 bg-[#111827]/40 flex items-center space-x-3.5">
          <div className="p-2.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Portfolio Scale</span>
            <span className="font-black text-slate-200 text-sm block">
              {statsData.total_projects} Projects | {statsData.total_users} Users
            </span>
          </div>
        </div>

        {/* Total Sites Card */}
        <div className="glass-card p-4 border border-slate-800/80 bg-[#111827]/40 flex items-center space-x-3.5">
          <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Total Sites</span>
            <span className="font-black text-slate-200 text-sm block">{statsData.total_sites} Active Nodes</span>
          </div>
        </div>

        {/* Environmental Summary Card */}
        <div className="glass-card p-4 border border-slate-800/80 bg-[#111827]/40 flex items-center space-x-3.5">
          <div className="p-2.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Environmental Summary</span>
            <span className="font-extrabold text-slate-300 text-[10px] block truncate">
              Solar: {avgSolarIrradiance} kW | Wind: {avgWindSpeed}m/s | Slope: {avgSlope}°
            </span>
          </div>
        </div>
      </div>

      {/* Latest Projects Widget & Selection Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Latest Projects List */}
        <div className="lg:col-span-2 glass bg-slate-900/20 p-4 border border-slate-800/85 rounded-xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Latest Created Portfolios</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2.5">
              {latestProjects.map(lp => (
                <div 
                  key={lp.id} 
                  onClick={() => setSelectedProjectId(lp.id.toString())}
                  className={`p-2.5 rounded border text-xs cursor-pointer transition-all ${
                    selectedProjectId === lp.id.toString()
                      ? 'bg-blue-600/15 border-blue-500/50 text-slate-100'
                      : 'bg-slate-900/40 border-slate-800/60 text-slate-400 hover:border-slate-700/80 hover:text-slate-200'
                  }`}
                >
                  <span className="font-bold truncate block">{lp.name}</span>
                  <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">{lp.region || 'Global'}</span>
                </div>
              ))}
              {latestProjects.length === 0 && (
                <span className="text-[11px] text-slate-500 italic block py-1">No projects registered.</span>
              )}
            </div>
          </div>
        </div>

        {/* Project Selector controls */}
        <div className="glass bg-slate-900/20 p-4 border border-slate-800/85 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Active Work Space</span>
            <select
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setIsEditingProject(false);
                setSelectedSite(null);
              }}
              className="rounded-lg py-1.5 px-3 text-xs glass-input font-bold"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
              {projects.length === 0 && <option value="">No Projects Found</option>}
            </select>
          </div>

          {(user.role === 'admin' || user.role === 'planner' || user.role === 'manager') && (
            <button
              onClick={() => setIsCreatingProject(!isCreatingProject)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3 rounded-lg text-xs transition-all flex items-center space-x-1.5 h-fit mt-3"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Project Creator Form Modal Drawer */}
      {isCreatingProject && (
        <form onSubmit={handleCreateProject} className="glass-card p-6 border border-slate-800 space-y-4 animate-fade-in max-w-xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Create New Clean Energy Project</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Project Name</label>
              <input
                type="text"
                required
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Texas Solar Ranch Phase A"
                className="w-full rounded-lg py-2 px-3 text-xs glass-input font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Project Region</label>
              <input
                type="text"
                required
                value={newProjectRegion}
                onChange={(e) => setNewProjectRegion(e.target.value)}
                placeholder="Texas Gulf Coast"
                className="w-full rounded-lg py-2 px-3 text-xs glass-input font-semibold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Description</label>
              <input
                type="text"
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
                placeholder="High-capacity solar fields"
                className="w-full rounded-lg py-2 px-3 text-xs glass-input font-semibold"
              />
            </div>
          </div>
          <div className="flex space-x-2 justify-end">
            <button
              type="button"
              onClick={() => setIsCreatingProject(false)}
              className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-1.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {/* Project Stats Cards / Edit Project Form */}
      {activeProject && (
        <>
          {isEditingProject ? (
            <form onSubmit={handleUpdateProject} className="glass-card p-5 border border-slate-800 space-y-4 max-w-2xl">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest">Edit Project Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">Project Name</label>
                  <input 
                    type="text"
                    required
                    value={editProjectName}
                    onChange={(e) => setEditProjectName(e.target.value)}
                    className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 tracking-wider mb-1">Region</label>
                  <input 
                    type="text"
                    required
                    value={editProjectRegion}
                    onChange={(e) => setEditProjectRegion(e.target.value)}
                    className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 tracking-wider mb-1">Description</label>
                  <input 
                    type="text"
                    value={editProjectDesc}
                    onChange={(e) => setEditProjectDesc(e.target.value)}
                    className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <button 
                  type="button" 
                  onClick={() => setIsEditingProject(false)} 
                  className="py-1 px-3 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="py-1 px-3 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-5 border border-slate-800/80 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Project Scope</span>
                    <h3 className="text-lg font-extrabold text-slate-200 mt-1 truncate">{activeProject.name}</h3>
                  </div>
                  {(user.role === 'admin' || user.id === activeProject.owner_id) && (
                    <button 
                      onClick={startEditProject}
                      className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/80"
                      title="Edit Project"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className="text-xs text-blue-400 font-semibold block mt-0.5">Region: {activeProject.region || "Global"}</span>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal truncate">{activeProject.description || "No description provided."}</p>
                {(user.role === 'admin' || user.id === activeProject.owner_id) && (
                  <button 
                    onClick={() => handleDeleteProject(activeProject.id)}
                    className="text-[9px] font-bold text-rose-500 hover:text-rose-400 mt-2 block"
                  >
                    Delete Project
                  </button>
                )}
              </div>

              <div className="glass-card p-5 border border-slate-800/80 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Sized Cap</span>
                    <h3 className="text-2xl font-black text-slate-100 mt-2 flex items-baseline">
                      {stats.totalCapacity} <span className="text-xs text-slate-400 ml-1 font-semibold">MW</span>
                    </h3>
                  </div>
                  <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20">
                    <Zap className="w-4 h-4 text-amber-500" />
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold block mt-1">Aggregated across {activeSites.length} site nodes</span>
              </div>

              <div className="glass-card p-5 border border-slate-800/80 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Avg Suitability</span>
                    <h3 className="text-2xl font-black text-slate-100 mt-2">
                      {stats.avgSuitability}%
                    </h3>
                  </div>
                  <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold block mt-1">Weighted analytical parameters</span>
              </div>

              <div className="glass-card p-5 border border-slate-800/80 hover-glow">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prime Location</span>
                    <h3 className="text-sm font-extrabold text-slate-200 mt-2.5 truncate max-w-[150px]">
                      {stats.bestSite}
                    </h3>
                  </div>
                  <div className="p-2 rounded bg-indigo-500/10 border border-indigo-500/20">
                    <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold block mt-1">Highest ranking coordinates</span>
              </div>
            </div>
          )}
        </>
      )}

      {/* Sites List & Site Comparison Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sites List (Left Column) */}
        <div className="lg:col-span-2 glass-card border border-slate-800/85 p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
              <Layers className="w-4 h-4 mr-1.5 text-blue-500" />
              Registered Site Locations ({activeSites.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold">Select site for detailed graphs</span>
          </div>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {activeSites.map((site) => {
              const details = site.details_json ? JSON.parse(site.details_json) : {};
              const isSelected = selectedSite?.id === site.id;
              const isComparing = compareSiteIds.includes(site.id);
              
              return (
                <div 
                  key={site.id}
                  onClick={() => {
                    setSelectedSite(site);
                    setIsEditingSite(false);
                  }}
                  className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between ${
                    isSelected 
                      ? 'bg-slate-800/80 border-blue-500/50 shadow-md' 
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700/80'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2.5 rounded-lg border ${
                      details?.project_type === 'wind' 
                        ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' 
                        : details?.project_type === 'hybrid'
                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                        : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
                    }`}>
                      {details?.project_type === 'wind' ? <Wind className="w-4 h-4" /> : details?.project_type === 'hybrid' ? <Activity className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200 flex items-center">
                        {site.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                        Region: {site.region} | Coords: {site.latitude}, {site.longitude}
                      </p>
                      <span className="text-[9px] font-bold text-slate-500 mt-1 block">
                        Area: {site.land_area} Ha | Tenure: {site.land_ownership || "Leasehold"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3.5">
                    {/* Suitability score badge */}
                    <div className="text-right">
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                        site.suitability_category === 'Excellent' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                        site.suitability_category === 'Highly Suitable' ? 'bg-teal-500/15 text-teal-400 border border-teal-500/25' :
                        site.suitability_category === 'Moderately Suitable' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                        'bg-rose-500/15 text-rose-400 border border-rose-500/25'
                      }`}>
                        {site.suitability_score}%
                      </span>
                      <span className="block text-[8px] text-slate-500 font-bold uppercase mt-1">Score</span>
                    </div>

                    {/* Comparison Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCompare(site.id);
                      }}
                      className={`px-2 py-1 rounded text-[9px] font-bold transition-all border ${
                        isComparing
                          ? 'bg-blue-600/30 border-blue-500 text-blue-400'
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {isComparing ? "Comparing" : "Compare"}
                    </button>
                  </div>
                </div>
              );
            })}

            {activeSites.length === 0 && (
              <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center">
                <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <h4 className="text-xs font-bold text-slate-400">No Sites Registered Yet</h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal max-w-xs mx-auto">
                  Click the "Geospatial Map" on the sidebar, navigate to coordinates, run calculations, and save.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Compare & Activities Column (Right Column) */}
        <div className="space-y-6">
          {/* Side-by-side Comparison */}
          <div className="glass-card border border-slate-800/85 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
              <TrendingUp className="w-4 h-4 mr-1.5 text-emerald-500" />
              Side-by-side Comparison
            </h3>

            {compareSites.length > 0 ? (
              <div className="space-y-3">
                {compareSites.map(site => {
                  const details = site.details_json ? JSON.parse(site.details_json) : {};
                  return (
                    <div key={site.id} className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-lg space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-200">{site.name}</span>
                        <span className="text-xs font-black text-blue-400">{site.suitability_score}%</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-400 text-center font-semibold">
                        <div className="bg-slate-950/40 p-1.5 rounded">
                          <span className="block text-slate-500 mb-0.5">Solar</span>
                          <span className="font-bold text-amber-500">{details?.environmental?.solar_irradiance} kW</span>
                        </div>
                        <div className="bg-slate-950/40 p-1.5 rounded">
                          <span className="block text-slate-500 mb-0.5">Wind</span>
                          <span className="font-bold text-sky-500">{details?.wind_prediction?.average_wind_speed} m/s</span>
                        </div>
                        <div className="bg-slate-950/40 p-1.5 rounded">
                          <span className="block text-slate-500 mb-0.5">CAPEX</span>
                          <span className="font-bold text-emerald-500">${details?.optimization?.economic_estimates?.estimated_capex_million_usd}M</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 border border-dashed border-slate-800 rounded-xl text-center">
                <Layers className="w-5 h-5 text-slate-700 mx-auto mb-1.5" />
                <h4 className="text-[10px] font-bold text-slate-400">Select sites to compare</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Click 'Compare' buttons on the registered sites list</p>
              </div>
            )}
            
            {compareSites.length > 1 && (
              <div className="border-t border-slate-800/80 pt-3 mt-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                  <span>Winner:</span>
                  {(() => {
                    const sorted = [...compareSites].sort((a,b) => b.suitability_score - a.suitability_score);
                    return <span className="text-emerald-400 glow-green">{sorted[0].name} ({sorted[0].suitability_score}%)</span>;
                  })()}
                </div>
              </div>
            )}
          </div>

          {/* Recent Audit Activities log (Requirement 10) */}
          <div className="glass-card border border-slate-800/85 p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
              <Activity className="w-4 h-4 mr-1.5 text-blue-500" />
              Recent Audit Activities
            </h3>
            <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
              {statsData.recent_activities.map((act) => (
                <div key={act.id} className="flex items-start space-x-2 text-xs">
                  <div className={`p-1 rounded shrink-0 mt-0.5 ${
                    act.type === 'project' 
                      ? 'bg-blue-500/10 border border-blue-500/20 text-blue-400' 
                      : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  }`}>
                    {act.type === 'project' ? <Layers className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-300 font-semibold leading-snug">{act.message}</p>
                    <span className="text-[9px] text-slate-500 block mt-0.5 font-bold">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {statsData.recent_activities.length === 0 && (
                <span className="text-[10px] text-slate-500 italic block text-center py-2">No recent actions logged.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Site Detailed Analytics Overlay / Edit Form */}
      {selectedSite && (() => {
        const details = selectedSite.details_json ? JSON.parse(selectedSite.details_json) : {};
        return (
          <div className="glass-card border border-slate-800 p-6 space-y-6 animate-fade-in relative">
            <button 
              onClick={() => {
                setSelectedSite(null);
                setIsEditingSite(false);
              }}
              className="absolute top-4 right-4 text-xs font-bold text-slate-400 hover:text-white"
            >
              Close Assessment
            </button>

            {isEditingSite ? (
              <form onSubmit={handleUpdateSite} className="space-y-4 max-w-2xl">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Edit Site Specification</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Site Name</label>
                    <input 
                      type="text" 
                      required
                      value={editSiteName}
                      onChange={(e) => setEditSiteName(e.target.value)}
                      className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Latitude</label>
                    <input 
                      type="number"
                      step="any"
                      required
                      value={editSiteLat}
                      onChange={(e) => setEditSiteLat(e.target.value)}
                      className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Longitude</label>
                    <input 
                      type="number"
                      step="any"
                      required
                      value={editSiteLon}
                      onChange={(e) => setEditSiteLon(e.target.value)}
                      className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Land Area (Hectares)</label>
                    <input 
                      type="number"
                      required
                      value={editSiteArea}
                      onChange={(e) => setEditSiteArea(e.target.value)}
                      className="w-full rounded py-1.5 px-2 text-xs glass-input font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Ownership Model</label>
                    <select
                      value={editSiteOwnership}
                      onChange={(e) => setEditSiteOwnership(e.target.value)}
                      className="w-full rounded py-1.5 px-2 text-xs glass-input font-bold"
                    >
                      <option value="Public BLM Lease">Public BLM Lease</option>
                      <option value="Private Purchase">Private Purchase</option>
                      <option value="Private Agricultural Lease">Private Agricultural Lease</option>
                      <option value="State Trust Land">State Trust Land</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setIsEditingSite(false)} 
                    className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 rounded"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="py-1.5 px-4 bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white rounded"
                  >
                    Save & Recalculate Suitability
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Header site details */}
                <div className="flex flex-col md:flex-row md:justify-between border-b border-slate-800 pb-4 gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Advanced Site Assessment</span>
                    <div className="flex items-center space-x-2 mt-1">
                      <h3 className="text-xl font-extrabold text-slate-100">{selectedSite.name}</h3>
                      {(user.role === 'admin' || user.role === 'planner' || user.role === 'analyst') && (
                        <button 
                          onClick={startEditSite}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/80"
                          title="Edit Site Details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {(user.role === 'admin' || user.role === 'planner' || user.role === 'analyst') && (
                        <button 
                          onClick={() => handleDeleteSite(selectedSite.id)}
                          className="p-1 bg-slate-800 hover:bg-rose-950/40 text-rose-500 hover:text-rose-400 rounded border border-slate-700/80"
                          title="Delete Site"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Coordinate Node: {selectedSite.latitude}°N, {selectedSite.longitude}°E | {selectedSite.region}
                    </p>
                  </div>

                  {/* Categorization display */}
                  <div className="flex items-center space-x-3.5">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Overall Site IQ</span>
                      <span className="text-xl font-black text-blue-400">{selectedSite.suitability_score} / 100</span>
                    </div>
                    <div className="text-right border-l border-slate-800 pl-4">
                      <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Classification</span>
                      <span className={`text-xs font-extrabold px-3 py-1 rounded-full inline-block mt-0.5 ${
                        selectedSite.suitability_category === 'Excellent' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        selectedSite.suitability_category === 'Highly Suitable' ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30' :
                        selectedSite.suitability_category === 'Moderately Suitable' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {selectedSite.suitability_category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary content grid: Charts & Recommendations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left side: Charts */}
                  <div className="space-y-6">
                    {/* 1. Radar chart of suitability categories */}
                    <div className="glass bg-slate-950/20 p-4 border border-slate-800/80 rounded-xl">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center">
                        <Activity className="w-4 h-4 mr-1.5 text-blue-500" />
                        Multi-factor Suitability Metrics
                      </h4>
                      <SuitabilityFactorsChart scores={details.suitability.scores} />
                    </div>

                    {/* 2. Seasonal Energy generation forecast */}
                    <div className="glass bg-slate-950/20 p-4 border border-slate-800/80 rounded-xl">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-1.5 text-amber-500 animate-pulse" />
                        Seasonal Energy Output Forecast (MWh)
                      </h4>
                      <SeasonalForecastChart 
                        solarForecast={details.project_type !== 'wind' ? details.solar_prediction.seasonal_forecast : null} 
                        windForecast={details.project_type !== 'solar' ? details.wind_prediction.seasonal_forecast : null} 
                      />
                    </div>
                  </div>

                  {/* Right side: Detailed engineering variables & optimization plan */}
                  <div className="space-y-6">
                    
                    {/* Environmental & TOPOGRAPHY variables */}
                    <div className="glass bg-slate-950/20 p-5 border border-slate-800/80 rounded-xl space-y-4">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center">
                        <Layers className="w-4 h-4 mr-1.5 text-indigo-400" />
                        GIS Topography & Meteorological Variables
                      </h4>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs">
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Elevation</span>
                          <span className="font-extrabold text-slate-200 mt-0.5 block">{details.environmental.elevation} m</span>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Terrain Slope</span>
                          <span className="font-extrabold text-slate-200 mt-0.5 block">{details.environmental.land_slope}°</span>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">NDVI Veg Index</span>
                          <span className="font-extrabold text-slate-200 mt-0.5 block">{details.environmental.vegetation_index}</span>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">GHI Irradiance</span>
                          <span className="font-extrabold text-amber-500 mt-0.5 block">{details.environmental.solar_irradiance} kW/m²</span>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Wind Speed Hub</span>
                          <span className="font-extrabold text-sky-400 mt-0.5 block">{details.wind_prediction.average_wind_speed} m/s</span>
                        </div>
                        <div className="bg-slate-900/60 p-2.5 rounded border border-slate-800/60">
                          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Rainfall</span>
                          <span className="font-extrabold text-slate-200 mt-0.5 block">{details.environmental.rainfall} mm/yr</span>
                        </div>
                      </div>
                    </div>

                    {/* AI Sizing Optimization Plan */}
                    <div className="glass bg-slate-950/20 p-5 border border-slate-800/80 rounded-xl space-y-4">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center">
                        <Cpu className="w-4 h-4 mr-1.5 text-emerald-400" />
                        AI Optimization & Financial Estimates
                      </h4>

                      <div className="bg-slate-900/60 p-4 border border-slate-800/80 rounded-lg space-y-3">
                        <div className="flex justify-between items-center text-xs font-bold border-b border-slate-800 pb-2">
                          <span className="text-slate-400">Target Tech Sizing:</span>
                          <span className="text-blue-400">{details.optimization.technology_split}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold border-b border-slate-800 pb-2">
                          <span className="text-slate-400">Total Installed Capacity:</span>
                          <span className="text-slate-200">{details.optimization.recommended_capacity_mw} MW</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold border-b border-slate-800 pb-2">
                          <span className="text-slate-400">Estimated CAPEX:</span>
                          <span className="text-emerald-400">${details.optimization.economic_estimates.estimated_capex_million_usd} Million USD</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-slate-400">Grid Interconnection:</span>
                          <span className="text-yellow-400 text-right text-[11px] truncate max-w-[200px]" title={details.optimization.economic_estimates.grid_connection_status}>
                            {details.optimization.economic_estimates.grid_connection_status.split(" - ")[0]}
                          </span>
                        </div>
                      </div>

                      {/* Phased Plan */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Proposed Development Phases</span>
                        <div className="space-y-2">
                          {details.optimization.expansion_plan.map((phase, idx) => (
                            <div key={idx} className="p-2.5 bg-slate-900/40 border border-slate-800/50 rounded flex items-start space-x-2 text-[11px]">
                              <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-400 shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <div>
                                <span className="font-bold text-slate-300 block">{phase.phase}</span>
                                <p className="text-slate-400 leading-normal mt-0.5">{phase.details}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </>
            )}
          </div>
        );
      })()}
    </div>
  );
}
