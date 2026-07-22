import React from 'react';
import axios from 'axios';
import { FileText, Download, Layers, ShieldAlert, Sparkles } from 'lucide-react';

export default function ReportsView({ user, projects, sites, setView }) {
  
  const handleDownload = async (siteId, type) => {
    try {
      const token = localStorage.getItem('token');
      const url = `/api/sites/${siteId}/download/${type}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: type === 'excel' ? 'text/csv' : 'text/html' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `feasibility_report_${siteId}.${type === 'excel' ? 'csv' : 'html'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error(e);
      alert("Failed to download report.");
    }
  };

  const canDownload = (projOwnerId) => {
    if (!user) return false;
    return user.role === 'admin' || Number(projOwnerId) === Number(user.id);
  };

  // If user has not created any project, display empty state
  if (projects.length === 0) {
    return (
      <div className="space-y-6 text-slate-100 font-sans">
        {/* Banner */}
        <div className="bg-[#111827]/80 border border-slate-800 p-6 rounded-2xl glass">
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <FileText className="w-5 h-5 text-[#0EA5E9] mr-2" />
            Feasibility Reports Export Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Export fully parameterized GIS data, meteorological profiles, and economic forecasts for offline reviews.
          </p>
        </div>

        {/* Empty State */}
        <div className="bg-[#111827]/80 border border-slate-800 p-12 rounded-2xl glass text-center flex flex-col items-center justify-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-slate-500 animate-pulse" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">No Resource Assessment Reports</h3>
          <p className="text-xs text-slate-400 max-w-sm leading-normal">
            Create a project and run Environmental, Solar, Wind, or Hybrid analysis to generate reports.
          </p>
          <button
            onClick={() => setView('projects')}
            className="px-5 py-2.5 bg-gradient-to-r from-[#16A34A] to-[#0EA5E9] text-white text-xs font-bold rounded-lg hover:opacity-90 transition-all shadow-md font-sans"
          >
            Create New Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-slate-100 font-sans">
      
      {/* Banner */}
      <div className="bg-[#111827]/80 border border-slate-800 p-6 rounded-2xl glass">
        <h2 className="text-xl font-bold text-slate-100 flex items-center">
          <FileText className="w-5 h-5 text-[#0EA5E9] mr-2" />
          Feasibility Reports Export Center
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Export fully parameterized GIS data, meteorological profiles, and economic forecasts for offline reviews.
        </p>
      </div>

      {/* Reports Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Project Reports */}
        <div className="bg-[#111827]/80 p-5 border border-slate-800 rounded-2xl glass space-y-4">
          <div>
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
              <Layers className="w-4.5 h-4.5 mr-1.5 text-blue-400" />
              Project Level Bundles
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Generate combined feasibility summaries for complete project folders.</p>
          </div>

          <div className="space-y-2">
            {projects.map(p => {
              const pSites = sites.filter(s => Number(s.project_id) === Number(p.id));
              
              return (
                <div key={p.id} className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200 block truncate max-w-[150px]">{p.name}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">📂 {pSites.length} locations registered</span>
                  </div>
                  <div className="flex gap-1.5">
                    {pSites.length > 0 ? (
                      canDownload(p.owner_id) && (
                        <button
                          onClick={() => handleDownload(pSites[0].id, 'excel')}
                          className="px-2.5 py-1 bg-[#16A34A]/10 hover:bg-[#16A34A]/20 border border-[#16A34A]/20 text-[#16A34A] rounded text-[10px] font-bold transition-all flex items-center"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> Export CSV
                        </button>
                      )
                    ) : (
                      <span className="text-[9px] text-slate-600 italic">No Data</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Location reports */}
        <div className="bg-[#111827]/80 p-5 border border-slate-800 rounded-2xl glass space-y-4">
          <div>
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
              <Sparkles className="w-4.5 h-4.5 mr-1.5 text-[#F59E0B]" />
              Individual Feasibility Reports
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">Download detailed micro-grid calculations for specific coordinates.</p>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {sites.map(s => {
              const parentProj = projects.find(p => Number(p.id) === Number(s.project_id));
              const showBtns = parentProj && canDownload(parentProj.owner_id);
              
              return (
                <div key={s.id} className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200 block truncate max-w-[140px]">{s.name}</span>
                    <span className="text-[8.5px] text-slate-500 block font-mono">Score: {s.suitability_score}%</span>
                  </div>
                  <div className="flex gap-1.5">
                    {showBtns ? (
                      <>
                        <button
                          onClick={() => handleDownload(s.id, 'pdf')}
                          className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-650/40 border border-indigo-500/20 text-indigo-400 rounded text-[10px] font-bold transition-all flex items-center"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> PDF
                        </button>
                        <button
                          onClick={() => handleDownload(s.id, 'excel')}
                          className="px-2.5 py-1 bg-[#16A34A]/10 hover:bg-[#16A34A]/20 border border-[#16A34A]/20 text-[#16A34A] rounded text-[10px] font-bold transition-all flex items-center"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> Excel
                        </button>
                      </>
                    ) : (
                      <span className="text-[9px] text-slate-600 italic">No Access</span>
                    )}
                  </div>
                </div>
              );
            })}
            {sites.length === 0 && (
              <span className="text-[10px] text-slate-600 italic">No saved sites found.</span>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
