import React from 'react';
import { 
  Compass, 
  Map, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Bell, 
  FileText, 
  User, 
  Sun, 
  Wind,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar({ currentView, setView, user, onLogout, unreadCount }) {
  const getNavItems = () => {
    const items = [];
    
    // Admin has access to all views
    const isAdmin = user.role === 'admin';
    
    if (user.role === 'planner' || isAdmin) {
      items.push({
        id: 'planner',
        label: 'Energy Planner',
        icon: Compass,
      });
    }
    
    if (user.role === 'analyst' || isAdmin) {
      items.push({
        id: 'gis',
        label: 'GIS Analytics',
        icon: Map,
      });
    }
    
    if (user.role === 'manager' || isAdmin) {
      items.push({
        id: 'manager',
        label: 'Project Manager',
        icon: TrendingUp,
      });
    }
    
    if (isAdmin) {
      items.push({
        id: 'admin',
        label: 'Admin Panel',
        icon: ShieldCheck,
      });
    }
    
    return items;
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-[#0f172a]/95 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-30 justify-between glass">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-tr from-amber-500 to-sky-500 shadow-lg">
            <Sun className="w-5 h-5 text-white absolute -top-1 -left-1 animate-pulse" />
            <Wind className="w-5 h-5 text-white absolute -bottom-1 -right-1" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 bg-clip-text text-transparent tracking-wide leading-none">
              SOLAR & WIND
            </h1>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">
              Intelligence Platform
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="px-4 py-6 space-y-6">
          <div>
            <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3">
              Dashboards
            </span>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setView(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-600/20 to-sky-600/10 border-l-2 border-blue-500 text-blue-400' 
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-300'
                    }`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3">
              Tools
            </span>
            <nav className="space-y-1">
              {/* Common Map View link */}
              <button
                onClick={() => setView('map')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  currentView === 'map'
                    ? 'bg-gradient-to-r from-emerald-600/20 to-teal-600/10 border-l-2 border-emerald-500 text-emerald-400' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <Map className={`w-4 h-4 ${currentView === 'map' ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>Geospatial Map</span>
              </button>

              {/* Select Plant Location link */}
              <button
                onClick={() => setView('select-location')}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  currentView === 'select-location'
                    ? 'bg-gradient-to-r from-amber-600/20 to-orange-600/10 border-l-2 border-amber-500 text-amber-400' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <Compass className={`w-4 h-4 ${currentView === 'select-location' ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>Select Plant Location</span>
              </button>

              {/* Common Notifications link */}
              <button
                onClick={() => setView('notifications')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  currentView === 'notifications'
                    ? 'bg-gradient-to-r from-purple-600/20 to-indigo-600/10 border-l-2 border-purple-500 text-purple-400' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Bell className={`w-4 h-4 ${currentView === 'notifications' ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  <span>Alert Center</span>
                </div>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full min-w-5 text-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* User profile and logout at bottom */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/40">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold border border-slate-700 uppercase">
            {user.username.slice(0, 2)}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-slate-200 truncate leading-tight">
              {user.full_name || user.username}
            </h4>
            <span className="text-[10px] text-slate-500 capitalize leading-none font-semibold">
              {user.role} Account
            </span>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-rose-950/40 hover:text-rose-400 border border-slate-700/60 text-slate-300 text-xs font-semibold transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
