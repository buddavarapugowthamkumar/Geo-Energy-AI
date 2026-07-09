import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Users, 
  Cpu, 
  HardDrive, 
  RefreshCw, 
  Trash2, 
  Check,
  ShieldCheck, 
  Database,
  Activity,
  UserCheck,
  AlertTriangle
} from 'lucide-react';

export default function AdminDashboard({ user, projects, sites, onRefreshData }) {
  const [usersList, setUsersList] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [systemStats, setSystemStats] = useState({
    cpu: 18,
    memory: 42,
    disk: 58,
    latency: 24,
    dbConnections: 5
  });

  // Simulated metrics loop
  useEffect(() => {
    const timer = setInterval(() => {
      setSystemStats(prev => ({
        ...prev,
        cpu: Math.min(99, Math.max(8, prev.cpu + Math.floor(Math.random() * 9 - 4))),
        memory: Math.min(99, Math.max(38, prev.memory + Math.floor(Math.random() * 3 - 1))),
        latency: Math.min(200, Math.max(12, prev.latency + Math.floor(Math.random() * 5 - 2)))
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsersList(res.data);
    } catch (e) {
      console.error(e);
      alert("Failed to load user accounts list.");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleClearDatabase = async () => {
    if (!window.confirm("CRITICAL WARNING: This will clear all sites and projects from the database. Are you sure?")) return;
    try {
      const token = localStorage.getItem('token');
      // Delete all sites in the UI
      for (const site of sites) {
        await axios.delete(`/api/sites/${site.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      for (const proj of projects) {
        await axios.delete(`/api/projects/${proj.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      alert("Database projects and sites cleared successfully.");
      onRefreshData();
    } catch (e) {
      console.error(e);
      alert("Error clearing database.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center bg-[#111827]/80 p-5 rounded-xl border border-slate-800/80 glass gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center">
            <ShieldCheck className="w-5 h-5 text-indigo-400 mr-2" />
            Admin System Control
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor API latencies, audit user sessions, and manage global spatial indices databases.
          </p>
        </div>
      </div>

      {/* Real-time system monitoring dials */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-card p-5 border border-slate-800/80">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">CPU Compute Load</span>
            <Cpu className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-200">{systemStats.cpu}%</span>
            <span className="text-xs text-slate-400 font-semibold">{systemStats.cpu > 70 ? 'High load' : 'Stable'}</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 border border-slate-800">
            <div className="bg-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${systemStats.cpu}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-800/80">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">RAM Allocation</span>
            <HardDrive className="w-4 h-4 text-purple-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-200">{systemStats.memory}%</span>
            <span className="text-xs text-slate-400 font-semibold">Active Cache</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 border border-slate-800">
            <div className="bg-purple-500 h-full rounded-full transition-all duration-300" style={{ width: `${systemStats.memory}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-800/80">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">API Latency</span>
            <Activity className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-200">{systemStats.latency} ms</span>
            <span className="text-xs text-emerald-400 font-semibold">Excellent</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 border border-slate-800">
            <div className="bg-emerald-500 h-full rounded-full transition-all duration-300" style={{ width: `${(systemStats.latency / 200) * 100}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-5 border border-slate-800/80">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Connected Pools</span>
            <Database className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-200">{systemStats.dbConnections}</span>
            <span className="text-xs text-slate-400 font-semibold">SQLite Active</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3 border border-slate-800">
            <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: '40%' }}></div>
          </div>
        </div>

      </div>

      {/* Database operations and users table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User Account Controls */}
        <div className="lg:col-span-2 glass-card border border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
            <Users className="w-4 h-4 mr-1.5 text-blue-500" />
            Active Platform User Accounts ({usersList.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-2">Account Name</th>
                  <th className="py-2.5 px-2">Email</th>
                  <th className="py-2.5 px-2">Role</th>
                  <th className="py-2.5 px-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {usersList.map(u => (
                  <tr key={u.id} className="hover:bg-slate-800/10 text-slate-300 transition-colors">
                    <td className="py-3 px-2 font-bold flex items-center">
                      <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[9px] uppercase text-slate-300 mr-2 shrink-0">
                        {u.username.slice(0, 2)}
                      </div>
                      <div>
                        <span>{u.full_name || u.username}</span>
                        <span className="block text-[9px] text-slate-500 font-bold font-mono">@{u.username}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 font-mono text-[11px] text-slate-400">{u.email}</td>
                    <td className="py-3 px-2 capitalize font-semibold text-slate-200">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        u.role === 'admin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        u.role === 'manager' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                        u.role === 'analyst' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="inline-flex items-center text-[10px] font-bold text-emerald-400">
                        <UserCheck className="w-3.5 h-3.5 mr-1" />
                        Online
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Database Clear/Reset operations */}
        <div className="glass-card border border-slate-800 p-5 space-y-5">
          <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center">
            <HardDrive className="w-4 h-4 mr-1.5 text-rose-500" />
            Database Maintenance
          </h3>

          <div className="space-y-4 text-xs">
            <p className="text-slate-400 leading-normal">
              Admin controls allow resetting database schemas, clearing temporary simulation layers, or flushing user tables cache.
            </p>

            <div className="bg-rose-950/20 border border-rose-900/35 rounded-lg p-3 flex items-start space-x-2 text-[11px] text-rose-400 leading-normal">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Destructive Action:</strong> Clearing the database will wipe all recorded projects, coordinates assessments, and generated attachments logs permanently.
              </span>
            </div>

            <button
              onClick={handleClearDatabase}
              className="w-full py-2.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 hover:border-transparent rounded-lg font-bold transition-all flex items-center justify-center space-x-1.5 shadow-md"
            >
              <Trash2 className="w-4 h-4" />
              <span>Purge Projects & Sites</span>
            </button>
            
            <button
              onClick={onRefreshData}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 rounded-lg font-bold transition-all flex items-center justify-center space-x-1.5 shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Sync Global Pools</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
