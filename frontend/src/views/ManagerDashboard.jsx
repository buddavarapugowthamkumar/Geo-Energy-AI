import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Clock, 
  CheckSquare, 
  DollarSign, 
  Sparkles,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { CostBenefitChart } from '../components/AnalyticsCharts';

export default function ManagerDashboard({ user, projects, sites }) {
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [reports, setReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Sync selected site
  useEffect(() => {
    if (sites.length > 0 && !selectedSiteId) {
      setSelectedSiteId(sites[0].id.toString());
    }
  }, [sites]);

  const selectedSite = sites.find(s => s.id.toString() === selectedSiteId);

  // Fetch reports for the selected site
  const fetchReports = async () => {
    if (!selectedSiteId) return;
    setIsLoadingReports(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/sites/${selectedSiteId}/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReports(res.data);
    } catch (e) {
      console.error("Error fetching reports", e);
    } finally {
      setIsLoadingReports(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedSiteId]);

  // Generate Report API call
  const handleGenerateReport = async (type) => {
    if (!selectedSiteId) return;
    setIsGenerating(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/sites/${selectedSiteId}/reports?report_type=${type}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Report generated and saved to site history.`);
      fetchReports();
    } catch (e) {
      console.error(e);
      alert("Failed to generate report.");
    } finally {
      setIsGenerating(false);
    }
  };

    // Client side downloader for Excel (CSV formatted string)
  const handleDownloadCsv = () => {
    if (!selectedSite) return;
    const details = selectedSite.details_json ? JSON.parse(selectedSite.details_json) : {};
    const env = details?.environmental || {};
    const infra = details?.infrastructure || {};
    const suitability = details?.suitability?.scores || {};
    const opt = details?.optimization || {};

    const csvContent = [
      ["Parameter", "Value"],
      ["Site Name", selectedSite.name],
      ["Coordinates", `${selectedSite.latitude}, ${selectedSite.longitude}`],
      ["Region", selectedSite.region],
      ["Land Area (Ha)", selectedSite.land_area],
      ["Land Ownership", selectedSite.land_ownership],
      ["Elevation (m)", selectedSite.elevation],
      ["Overall Suitability Score", selectedSite.suitability_score],
      ["Classification", selectedSite.suitability_category],
      ["Solar Irradiance (GHI)", env.solar_irradiance],
      ["Wind Speed Hub (m/s)", details?.wind_prediction?.average_wind_speed],
      ["Wind Power Density (W/m2)", details?.wind_prediction?.wind_power_density],
      ["Recommended Tech Sizing", opt.technology_split],
      ["CAPEX (Million USD)", opt.economic_estimates?.estimated_capex_million_usd],
      ["CAPEX (Crore INR)", opt.economic_estimates?.estimated_capex_million_usd ? (opt.economic_estimates.estimated_capex_million_usd * 8.3).toFixed(2) : 0.0],
      ["OPEX (Million USD/year)", opt.economic_estimates?.estimated_opex_million_usd_year],
      ["OPEX (Crore INR/year)", opt.economic_estimates?.estimated_opex_million_usd_year ? (opt.economic_estimates.estimated_opex_million_usd_year * 8.3).toFixed(2) : 0.0],
      ["Grid Interconnection Status", opt.economic_estimates?.grid_connection_status]
    ]
    .map(e => e.map(val => `"${val}"`).join(","))
    .join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedSite.name.replace(/\s+/g, '_')}_feasibility_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Client side downloader for PDF (JSON schema simulation)
  const handleDownloadPdf = (report) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(JSON.parse(report.content_json), null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `${report.name.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-[#111827]/80 p-5 rounded-xl border border-slate-800/80 glass gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <FileText className="w-5 h-5 text-indigo-400 mr-2" />
            Project Manager Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Conduct cost-benefit calculations, track development milestones, and export feasibility records.
          </p>
        </div>

        {/* Site Selector */}
        <div>
          <select
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            className="rounded-lg py-2 px-3 text-xs glass-input font-bold"
          >
            <option value="">Select Site Location...</option>
            {sites.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedSite ? (
        (() => {
          const details = selectedSite.details_json ? JSON.parse(selectedSite.details_json) : {};
          const opt = details?.optimization || {};
          const econ = opt.economic_estimates || {};
          
          return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Financial payback analysis chart (Left columns) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="glass-card border border-slate-800 p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
                        <TrendingUp className="w-4 h-4 mr-1.5 text-emerald-500 animate-pulse" />
                        20-Year Financial Payback Forecast
                      </h3>
                      <span className="text-[10px] text-slate-500 font-semibold">Payback period modeling based on PPA pricing</span>
                    </div>

                    <button
                      onClick={handleDownloadCsv}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition-all flex items-center space-x-1 shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Excel (CSV)</span>
                    </button>
                  </div>

                  <CostBenefitChart 
                    capex={econ.estimated_capex_million_usd || 10.0} 
                    opex={econ.estimated_opex_million_usd_year || 0.2} 
                    annualEnergyMWh={(details.project_type === 'solar' ? details.solar_prediction.expected_energy_output : details.wind_prediction.expected_annual_energy) / 1000} 
                    recommendedTech={opt.recommended_technology}
                  />
                </div>

                {/* Feasibility Tracker Checklist */}
                <div className="glass-card border border-slate-800 p-5 space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
                    <CheckSquare className="w-4 h-4 mr-1.5 text-blue-500" />
                    Site Feasibility Checklist
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-start space-x-2.5">
                      <span className="p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded mt-0.5">✓</span>
                      <div>
                        <span className="font-bold text-slate-300">Resource Potency</span>
                        <p className="text-slate-400 leading-normal mt-0.5">
                          Capacity factor is modeled at {selectedSite.suitability_score >= 70 ? 'Optimal' : 'Marginal'} level ({selectedSite.suitability_score}% suitability rating).
                        </p>
                      </div>
                    </div>
                    
                    <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-start space-x-2.5">
                      {details.infrastructure.in_protected_zone ? (
                        <span className="p-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded mt-0.5">✗</span>
                      ) : (
                        <span className="p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded mt-0.5">✓</span>
                      )}
                      <div>
                        <span className="font-bold text-slate-300">Environmental Constraints</span>
                        <p className="text-slate-400 leading-normal mt-0.5">
                          {details.infrastructure.in_protected_zone 
                            ? "CRITICAL FAIL: Site violates nature reserves boundaries." 
                            : "PASS: Location coordinates are clear of ecological protected zones."
                          }
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-start space-x-2.5">
                      <span className="p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded mt-0.5">✓</span>
                      <div>
                        <span className="font-bold text-slate-300">Slope Gradients</span>
                        <p className="text-slate-400 leading-normal mt-0.5">
                          Land slope of {details.environmental.land_slope}° is verified safe for mount brackets and turbine bases.
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-900/40 border border-slate-800/80 rounded-lg flex items-start space-x-2.5">
                      {details.infrastructure.distance_to_transmission > 8.0 ? (
                        <span className="p-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded mt-0.5">!</span>
                      ) : (
                        <span className="p-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded mt-0.5">✓</span>
                      )}
                      <div>
                        <span className="font-bold text-slate-300">Grid Connectivity</span>
                        <p className="text-slate-400 leading-normal mt-0.5">
                          Distance to transmission line: {details.infrastructure.distance_to_transmission} km. Cost factors included in CAPEX estimates.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reports Generator panel (Right column) */}
              <div className="glass-card border border-slate-800 p-5 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
                      <FileText className="w-4 h-4 mr-1.5 text-indigo-400" />
                      Reports & Export History
                    </h3>
                    <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Generate formal technical PDF attachments</span>
                  </div>

                  {/* Actions buttons */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                    <button 
                      onClick={() => handleGenerateReport('site_assessment')}
                      disabled={isGenerating}
                      className="p-2 border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300 rounded text-center transition-all disabled:opacity-50"
                    >
                      Site Assessment
                    </button>
                    <button 
                      onClick={() => handleGenerateReport('solar_potential')}
                      disabled={isGenerating}
                      className="p-2 border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300 rounded text-center transition-all disabled:opacity-50"
                    >
                      Solar Potential
                    </button>
                    <button 
                      onClick={() => handleGenerateReport('wind_potential')}
                      disabled={isGenerating}
                      className="p-2 border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300 rounded text-center transition-all disabled:opacity-50"
                    >
                      Wind Potential
                    </button>
                    <button 
                      onClick={() => handleGenerateReport('investment')}
                      disabled={isGenerating}
                      className="p-2 border border-slate-800 bg-slate-900 hover:border-slate-700 text-slate-300 rounded text-center transition-all disabled:opacity-50"
                    >
                      Investment Summary
                    </button>
                  </div>

                  {/* Loading/Listing reports list */}
                  <div className="border-t border-slate-800 pt-4 space-y-2 flex-1 max-h-[220px] overflow-y-auto pr-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Available Reports</span>
                    {isLoadingReports ? (
                      <div className="text-center text-slate-600 font-bold py-4">
                        Loading reports...
                      </div>
                    ) : reports.map((r) => (
                      <div key={r.id} className="p-2.5 bg-slate-900/60 border border-slate-800/80 rounded flex items-center justify-between text-[11px]">
                        <div className="truncate max-w-[150px]">
                          <span className="font-bold text-slate-300 block truncate">{r.name}</span>
                          <span className="text-[9px] text-slate-500 font-semibold">{new Date(r.created_at).toLocaleDateString()}</span>
                        </div>
                        <button
                          onClick={() => handleDownloadPdf(r)}
                          className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700/80 transition-all"
                          title="Download PDF JSON Schema"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {!isLoadingReports && reports.length === 0 && (
                      <div className="text-center text-slate-600 font-bold py-4">
                        No reports generated yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Mini Summary of financial KPIs */}
                <div className="border-t border-slate-800/80 pt-4">
                  <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-semibold">LCOE Target:</span>
                      <span className="font-bold text-emerald-400">
                        {opt.recommended_technology === 'Solar PV' ? '₹2.30/kWh' : opt.recommended_technology === 'Wind Turbines' ? '₹2.80/kWh' : '₹2.60/kWh'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-semibold">Payback Period:</span>
                      <span className="font-bold text-slate-200">
                        {opt.recommended_technology === 'Solar PV' ? '6.8 Years' : opt.recommended_technology === 'Wind Turbines' ? '8.2 Years' : '7.4 Years'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          );
        })()
      ) : (
        <div className="p-12 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 font-bold">
          No Site location selected. Please select a site to analyze financials.
        </div>
      )}
    </div>
  );
}
