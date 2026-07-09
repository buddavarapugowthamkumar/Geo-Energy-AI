import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import LoginView from './views/LoginView';
import PlannerDashboard from './views/PlannerDashboard';
import GisDashboard from './views/GisDashboard';
import ManagerDashboard from './views/ManagerDashboard';
import AdminDashboard from './views/AdminDashboard';
import NotificationsView from './views/NotificationsView';
import SelectLocationView from './views/SelectLocationView';
import { Shield, Sparkles, User } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentView, setView] = useState('planner');
  const [projects, setProjects] = useState([]);
  const [sites, setSites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);

  // Authenticate user on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await axios.get('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data);
          // Set initial view based on role
          if (res.data.role === 'analyst') setView('gis');
          else if (res.data.role === 'manager') setView('manager');
          else if (res.data.role === 'admin') setView('admin');
          else setView('planner');
        } catch (e) {
          console.error("Token invalid, signing out");
          handleLogout();
        }
      }
      setIsInitializing(false);
    };
    checkAuth();
  }, []);

  // Fetch all projects, sites, and notifications
  const refreshData = async () => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;

    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [projRes, siteRes, notifRes] = await Promise.all([
        axios.get('/api/projects', { headers }),
        axios.get('/api/sites', { headers }),
        axios.get('/api/notifications', { headers })
      ]);
      
      setProjects(projRes.data);
      setSites(siteRes.data);
      setNotifications(notifRes.data);
    } catch (e) {
      console.error("Failed to sync pools data", e);
    }
  };

  // Sync data whenever user logs in or is verified
  useEffect(() => {
    if (user) {
      refreshData();
      // Poll notifications every 10 seconds silently
      const interval = setInterval(refreshData, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (userData.role === 'analyst') setView('gis');
    else if (userData.role === 'manager') setView('manager');
    else if (userData.role === 'admin') setView('admin');
    else setView('planner');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setUser(null);
    setProjects([]);
    setSites([]);
    setNotifications([]);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#070a13] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Initializing Core IQ...</span>
        </div>
      </div>
    );
  }

  // Auth Guard
  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex">
      {/* Sidebar */}
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        user={user} 
        onLogout={handleLogout} 
        unreadCount={unreadCount}
      />

      {/* Main Panel Content wrapper */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/80 bg-[#0f172a]/60 backdrop-blur-md px-8 flex justify-between items-center z-20 sticky top-0">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>SYSTEM ACTIVE: FastAPI + SQLite Matrix Layer</span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-800/60 border border-slate-700/60 rounded-full text-xs font-bold text-slate-300">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span className="capitalize">{user.role} Portal</span>
            </div>
          </div>
        </header>

        {/* View Switcher Container */}
        <main className="flex-1 p-8 overflow-y-auto">
          {currentView === 'planner' && (
            <PlannerDashboard 
              user={user} 
              projects={projects} 
              sites={sites} 
              onRefreshData={refreshData} 
            />
          )}

          {currentView === 'gis' && (
            <GisDashboard 
              user={user} 
              projects={projects} 
              sites={sites} 
              onRefreshData={refreshData} 
            />
          )}

          {currentView === 'manager' && (
            <ManagerDashboard 
              user={user} 
              projects={projects} 
              sites={sites} 
            />
          )}

          {currentView === 'admin' && (
            <AdminDashboard 
              user={user} 
              projects={projects} 
              sites={sites} 
              onRefreshData={refreshData} 
            />
          )}

          {currentView === 'map' && (
            <MapView 
              user={user} 
              projects={projects} 
              onSiteCreated={refreshData} 
            />
          )}

          {currentView === 'notifications' && (
            <NotificationsView 
              notifications={notifications} 
              onRefreshData={refreshData} 
            />
          )}

          {currentView === 'select-location' && (
            <SelectLocationView 
              user={user}
              projects={projects}
              onSiteCreated={refreshData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
