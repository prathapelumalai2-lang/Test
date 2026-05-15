import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import { logout } from './services/auth';
import { LogOut, CheckCircle2, Shield } from 'lucide-react';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check initial auth state
    const token = localStorage.getItem('access_token');
    if (token) {
      setIsAuthenticated(true);
    }

    // Listen for auto-logout from interceptors
    const handleLogout = () => setIsAuthenticated(false);
    window.addEventListener('auth:logout', handleLogout);
    
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const handleLogoutClick = async () => {
    await logout();
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Navigation */}
      <header className="bg-gray-900 border-b border-gray-800 py-4 px-6 flex justify-between items-center sticky top-0 z-50 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400">
            <Shield size={22} fill="currentColor" className="opacity-50" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-white">Dashboard</h1>
        </div>
        <button 
          onClick={handleLogoutClick}
          className="text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium border border-gray-700"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto p-6 mt-10 space-y-6">
        
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-10 shadow-2xl border border-gray-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-10">
                <Shield size={200} />
            </div>

            <div className="relative z-10 flex flex-col items-start max-w-2xl">
                <div className="flex items-center gap-3 bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-sm font-semibold mb-6 border border-emerald-500/20">
                    <CheckCircle2 size={16} />
                    <span>Secure Access Verified</span>
                </div>
                
                <h2 className="text-4xl font-bold text-white mb-4 tracking-tight leading-tight">Welcome to the Secure Enterprise Portal</h2>
                
                <p className="text-gray-400 text-lg leading-relaxed mb-10">
                    You have successfully authenticated using asymmetric RSA encryption. Your JWT session tokens are now securely managed by Axios interceptors, enabling seamless and secure data access across microservices.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    <div className="bg-gray-950/50 p-6 rounded-2xl border border-gray-800">
                        <h3 className="font-semibold text-white mb-2 tracking-wide">Threat Mitigation</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li className="flex items-center gap-2"><span>•</span>Replay Attacks Neutralized</li>
                            <li className="flex items-center gap-2"><span>•</span>Network Eavesdropping Prevented</li>
                            <li className="flex items-center gap-2"><span>•</span>Brute Force Rate-Limited</li>
                        </ul>
                    </div>
                    <div className="bg-gray-950/50 p-6 rounded-2xl border border-gray-800">
                        <h3 className="font-semibold text-white mb-2 tracking-wide">Active Session</h3>
                        <ul className="space-y-2 text-sm text-gray-400">
                            <li className="flex items-center gap-2"><span>•</span>Tokens: JWT Access + Refresh</li>
                            <li className="flex items-center gap-2"><span>•</span>Transport: End-to-end Encrypted payload</li>
                            <li className="flex items-center gap-2"><span>•</span>Rotation: Automatic interceptor renewal</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>

      </main>
    </div>
  );
}

export default App;
