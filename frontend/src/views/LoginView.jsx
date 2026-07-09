import React, { useState } from 'react';
import axios from 'axios';
import { Sun, Wind, Lock, Mail, User, ShieldAlert, KeyRound } from 'lucide-react';

export default function LoginView({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('planner');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Client-side validations
    if (username.length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }
    if (!/^[a-zA-Z0-9]+$/.test(username)) {
      setError("Username must contain only letters and numbers (alphanumeric).");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        // Standard OAuth2 form request content-type: x-www-form-urlencoded
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);

        const res = await axios.post('/api/auth/login', params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        // Store auth tokens
        localStorage.setItem('token', res.data.access_token);
        localStorage.setItem('username', res.data.username);
        localStorage.setItem('role', res.data.role);

        // Fetch current user details for confirmation
        const meRes = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${res.data.access_token}` }
        });

        onLoginSuccess(meRes.data);
      } else {
        // Sign Up
        const signupPayload = {
          username,
          email,
          full_name: fullName,
          role,
          password
        };

        await axios.post('/api/auth/signup', signupPayload);
        
        // Auto-login after successful registration (premium UX flow)
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);

        const res = await axios.post('/api/auth/login', params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        localStorage.setItem('token', res.data.access_token);
        localStorage.setItem('username', res.data.username);
        localStorage.setItem('role', res.data.role);

        const meRes = await axios.get('/api/auth/me', {
          headers: { Authorization: `Bearer ${res.data.access_token}` }
        });

        alert("Account registered and logged in successfully!");
        onLoginSuccess(meRes.data);
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || 
        "Authentication failed. Please verify credentials or ensure the server is active."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#070a13] relative overflow-hidden px-4">
      {/* Background Animated Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-900/10 blur-[100px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-amber-900/10 blur-[100px] animate-pulse-slow"></div>

      <div className="w-full max-w-md glass-card p-8 z-10 transition-all duration-300">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-emerald-500 to-sky-500 shadow-xl mb-4">
            <Sun className="w-7 h-7 text-white absolute -top-1 -left-1 animate-spin-slow" />
            <Wind className="w-7 h-7 text-white absolute -bottom-1 -right-1" />
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 bg-clip-text text-transparent tracking-wide">
            SOLAR & WIND IQ
          </h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
            Renewable Intelligence Engine
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start space-x-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="developer"
                className="w-full rounded-lg py-2 pl-10 pr-4 text-sm glass-input font-semibold placeholder-slate-600"
              />
            </div>
          </div>

          {/* Email Input (Sign Up only) */}
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg py-2 pl-10 pr-4 text-sm glass-input font-semibold placeholder-slate-600"
                />
              </div>
            </div>
          )}

          {/* Full Name Input (Sign Up only) */}
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full rounded-lg py-2 pl-10 pr-4 text-sm glass-input font-semibold placeholder-slate-600"
                />
              </div>
            </div>
          )}

          {/* Role Selection (Sign Up only) */}
          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Platform Role</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {[
                  { id: 'planner', label: 'Energy Planner' },
                  { id: 'analyst', label: 'GIS Analyst' },
                  { id: 'manager', label: 'Project Manager' },
                  { id: 'admin', label: 'Administrator' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`py-2 px-3 border rounded-lg text-xs font-bold transition-all capitalize ${
                      role === item.id 
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.15)]' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Password Input */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg py-2 pl-10 pr-4 text-sm glass-input font-semibold placeholder-slate-600"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2.5 rounded-lg text-sm transition-all duration-300 shadow-lg disabled:opacity-50 mt-2"
          >
            {isLoading 
              ? (isLogin ? "Signing In..." : "Creating Account...") 
              : (isLogin ? "Sign In" : "Sign Up")
            }
          </button>
        </form>

        {/* Toggle Form Type */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-xs font-bold text-slate-400 hover:text-blue-400 transition-colors"
          >
            {isLogin 
              ? "New to the platform? Create an account" 
              : "Already have an account? Sign in"
            }
          </button>
        </div>
      </div>
    </div>
  );
}
