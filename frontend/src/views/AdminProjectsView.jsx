import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Briefcase, 
  Trash2, 
  User, 
  RefreshCw,
  FolderOpen,
  MessageSquare
} from 'lucide-react';

export default function AdminProjectsView({ user, projects, sites, onRefreshData }) {
  const [usersList, setUsersList] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsersList(res.data);
    } catch (e) {
      console.error("Failed to fetch users list for mapping", e);
    }
  };

  useEffect(() => {
    fetchUsers();
    if (onRefreshData) {
      onRefreshData();
    }
  }, []);

  const getOwnerName = (ownerId) => {
    const owner = usersList.find(u => u.id === ownerId);
    return owner ? owner.full_name || owner.username : `User ID: ${ownerId}`;
  };

  const handleDelete = async (projId) => {
    if (!window.confirm("Are you sure you want to delete this project globally as Administrator?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/projects/${projId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Project deleted successfully.");
      if (onRefreshData) onRefreshData();
    } catch (e) {
      console.error(e);
      alert("Failed to delete project.");
    }
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#111827]/80 border border-slate-800 p-6 rounded-2xl glass gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <Briefcase className="w-5 h-5 text-blue-400 mr-2" />
            Global Project Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse, review, approve, or reject all projects registered across all planner and analyst accounts.
          </p>
        </div>

        <button
          onClick={() => {
            if (onRefreshData) onRefreshData();
          }}
          className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-all"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Projects List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(proj => {
          const projSites = sites.filter(s => Number(s.project_id) === Number(proj.id));
          
          return (
            <div key={proj.id} className="bg-[#111827]/80 border border-slate-800 p-5 rounded-2xl glass hover:border-blue-500/30 transition-all flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-slate-200 truncate max-w-[150px]">{proj.name}</h3>
                  <span className="text-[9px] text-[#0EA5E9] font-mono px-2 py-0.5 bg-[#0ea5e9]/10 rounded-full">{projSites.length} Sites</span>
                </div>
                <div className="flex flex-col gap-0.5 mt-1">
                  <span className="text-[9px] text-slate-500">📍 Location: {proj.region || 'Global Region'}{proj.country ? `, ${proj.country}` : ''}</span>
                  <span className="capitalize text-[9px] text-emerald-400 font-extrabold mt-0.5">{proj.renewable_type || 'solar'}</span>
                  <span className="text-[9px] text-indigo-400 font-bold flex items-center mt-1">
                    <User className="w-3 h-3 mr-1" /> Owned By: {getOwnerName(proj.owner_id)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">{proj.description || 'No description provided.'}</p>
              </div>

              {/* Action and detail trigger */}
              <div className="border-t border-slate-900 pt-3 flex flex-col gap-2 text-[9px] font-bold">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Status:</span>
                  <span className={`px-2 py-0.5 rounded border text-[8px] font-black uppercase ${
                    proj.status === 'Draft' ? 'bg-slate-900 border-slate-700 text-slate-450' :
                    proj.status === 'Submitted' ? 'bg-blue-900/20 border-blue-500/30 text-blue-450' :
                    proj.status === 'Under Review' ? 'bg-yellow-900/20 border-yellow-500/30 text-yellow-450' :
                    proj.status === 'Approved' ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-450' :
                    proj.status === 'Rejected' ? 'bg-rose-900/20 border-rose-500/30 text-rose-455' :
                    'bg-indigo-900/20 border-indigo-500/30 text-indigo-400'
                  }`}>
                    {proj.status || 'Draft'}
                  </span>
                </div>

                <div className="flex justify-between gap-1.5 mt-1.5">
                  <button
                    onClick={() => setSelectedProject(proj)}
                    className="px-3 py-1.5 bg-gradient-to-r from-blue-600/30 to-sky-600/20 hover:from-blue-600/40 border border-blue-500/20 rounded text-sky-400 transition-all flex items-center"
                  >
                    <FolderOpen className="w-3.5 h-3.5 mr-1" /> Open Workspace
                  </button>
                  <button
                    onClick={() => handleDelete(proj.id)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-rose-955/40 border border-slate-805 hover:border-rose-900 text-rose-455 rounded transition-all flex items-center"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {projects.length === 0 && (
          <div className="col-span-3 text-center text-slate-500 italic py-10">No active projects found.</div>
        )}
      </div>

      {/* Reuse ProjectsView detailed table modal if selected */}
      {selectedProject && (
        <ProjectsViewModalWrapper 
          selectedProject={selectedProject} 
          setSelectedProject={setSelectedProject} 
          sites={sites} 
          onRefreshData={onRefreshData}
        />
      )}

    </div>
  );
}

function ProjectsViewModalWrapper({ selectedProject, setSelectedProject, sites, onRefreshData }) {
  const projectSites = sites.filter(s => Number(s.project_id) === Number(selectedProject.id));
  const [status, setStatus] = useState(selectedProject.status || 'Draft');
  const [comments, setComments] = useState(selectedProject.review_comments || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleAdminUpdate = async () => {
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`/api/projects/${selectedProject.id}`, {
        status,
        review_comments: comments
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Project status and review comments updated successfully!");
      if (onRefreshData) onRefreshData();
      setSelectedProject(res.data);
    } catch (e) {
      console.error(e);
      alert("Failed to update project status.");
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-[#070a13]/90 backdrop-blur-md z-[999] flex items-center justify-center p-4">
      <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl max-w-5xl w-full glass space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start border-b border-slate-850 pb-4">
          <div>
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest block">Global Project Detail Workspace (Admin Control)</span>
            <h3 className="text-lg font-bold text-slate-100 mt-1">{selectedProject.name}</h3>
            <span className="text-[10px] text-slate-500">📍 Region: {selectedProject.region || 'Global Grid'}</span>
          </div>
          <button 
            onClick={() => setSelectedProject(null)} 
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white text-xs font-bold transition-all"
          >
            ✕ Close Workspace
          </button>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed font-semibold">
          Description: {selectedProject.description || 'No description provided.'}
        </p>

        {/* Audit details / Siting Lifecycle Timelines */}
        <div className="bg-slate-900/40 p-4 border border-slate-900 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold text-slate-300">
          <div className="space-y-1.5">
            <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block">Timeline Details</span>
            <div className="flex justify-between"><span>Created:</span><span>{selectedProject.created_at ? new Date(selectedProject.created_at).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between text-[#0ea5e9]"><span>Submitted:</span><span>{selectedProject.submitted_at ? new Date(selectedProject.submitted_at).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between text-emerald-450"><span>Reviewed:</span><span>{selectedProject.reviewed_at ? new Date(selectedProject.reviewed_at).toLocaleDateString() : 'N/A'}</span></div>
            <div className="flex justify-between"><span>Reviewer Name:</span><span>{selectedProject.reviewer_name || 'N/A'}</span></div>
          </div>
          <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-900 pt-3 md:pt-0 md:pl-6">
            <span className="text-[9px] text-indigo-400 uppercase tracking-widest font-black block flex items-center font-bold">
              <MessageSquare className="w-3.5 h-3.5 mr-1" />
              Administrator Review Action Panel
            </span>
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <div className="space-y-1">
                <label className="block text-[8px] text-slate-500 uppercase font-black font-bold">Lifecycle Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded bg-slate-950 border border-slate-800 text-slate-100 p-1 font-bold text-xs"
                >
                  <option value="Draft">Draft</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[8px] text-slate-500 uppercase font-black font-bold">Action</label>
                <button 
                  onClick={handleAdminUpdate} 
                  disabled={isUpdating}
                  className="w-full py-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded font-bold text-xs hover:opacity-90 transition-opacity"
                >
                  {isUpdating ? "Saving..." : "Commit Change"}
                </button>
              </div>
            </div>
            <div className="space-y-1 mt-1">
              <label className="block text-[8px] text-slate-500 uppercase font-black font-bold">Reviewer Remarks / Feedback</label>
              <textarea 
                value={comments} 
                onChange={(e) => setComments(e.target.value)} 
                placeholder="Enter audit review comments for the Planner account here..." 
                className="w-full rounded bg-slate-950 border border-slate-800 text-slate-100 p-1.5 text-xs placeholder-slate-700 h-12 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Sites Table */}
        <div className="space-y-2">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Sited Coordinates ({projectSites.length})</span>
          <div className="overflow-x-auto border border-slate-850 rounded-2xl bg-slate-950/60">
            <table className="w-full text-left border-collapse text-[10.5px]">
              <thead>
                <tr className="border-b border-slate-850 bg-slate-900/50 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                  <th className="p-3">Site Location Name</th>
                  <th className="p-3">Coordinates</th>
                  <th className="p-3">Geographic Region</th>
                  <th className="p-3">Suitability Scores</th>
                  <th className="p-3">Recommended Sizing</th>
                  <th className="p-3">Siting Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 font-semibold text-slate-300">
                {projectSites.map(s => {
                  const dt = s.analysis_date || s.created_at;
                  const displayDate = dt ? new Date(dt).toLocaleDateString() : 'N/A';
                  
                  return (
                    <tr key={s.id} className="hover:bg-slate-900/30 transition-colors">
                      <td className="p-3 font-bold text-slate-100">
                        <span className="block">{s.name}</span>
                        <span className="text-[8px] px-1.5 py-0.5 bg-slate-900 text-slate-400 rounded mt-1 inline-block border border-slate-850 font-mono capitalize">{s.land_ownership || 'Public'}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        {s.latitude.toFixed(4)}°N, <br/>{s.longitude.toFixed(4)}°E
                      </td>
                      <td className="p-3 text-slate-450 leading-tight">
                        <span className="block text-slate-200">{s.district || s.region || 'District Grid'}</span>
                        <span className="block text-[9.5px] text-slate-500">{s.state || 'State Zone'}, {s.country || 'Global'}</span>
                      </td>
                      <td className="p-3">
                        <div className="space-y-0.5">
                          <div className="flex justify-between w-28"><span>Overall:</span><strong className="text-emerald-400">{s.suitability_score}%</strong></div>
                          <div className="flex justify-between w-28 text-[9px] text-slate-500"><span>Solar:</span><span>{s.solar_score || s.suitability_score}%</span></div>
                          <div className="flex justify-between w-28 text-[9px] text-slate-500"><span>Wind:</span><span>{s.wind_score || s.suitability_score}%</span></div>
                        </div>
                      </td>
                      <td className="p-3 text-slate-450 leading-normal">
                        <span className="text-[#0EA5E9] font-black block flex items-center font-bold">
                          {s.recommended_plant || 'Solar PV System'}
                        </span>
                        <span className="text-[9.5px] text-slate-500 block">{s.land_area ? `${s.land_area} hectares allocation` : 'Microgrid spacing'}</span>
                      </td>
                      <td className="p-3 text-slate-500 font-mono">
                        <span>{displayDate}</span>
                      </td>
                    </tr>
                  );
                })}
                {projectSites.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-650 italic">No saved sites registered in this project workspace.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
