import React, { useState, useEffect } from 'react';
import { 
  Bot, 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  Wifi, 
  LogOut, 
  UserCheck
} from 'lucide-react';
import { auth } from '../../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export const TopNavbar = ({ onLogout, toggleMobileSidebar }) => {
  const [darkTheme, setDarkTheme] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
    if (onLogout) onLogout();
  };

  const notifications = [
    { id: 1, type: 'info', text: 'ROBO-X1 initialized teleoperation node.', time: '2m ago' },
    { id: 2, type: 'warning', text: 'TITAN-02 battery level low (18%).', time: '10m ago' },
    { id: 3, type: 'success', text: 'Mission #1409 Waypoint navigation complete.', time: '25m ago' },
  ];

  return (
    <header className="relative z-30 h-16 px-4 md:px-6 glass-panel border-b border-cyan-500/20 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu Toggle & Branding */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileSidebar}
          className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
        >
          <Bot className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-950 border border-cyan-400/50 flex items-center justify-center shadow-lg">
            <Bot className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="hidden sm:block">
            <h2 className="text-base font-bold font-sans text-slate-100 leading-tight">
              RoboVerse <span className="text-cyan-400 font-mono text-sm">AI</span>
            </h2>
            <span className="text-[10px] font-mono text-cyan-300/70 uppercase">Control Center</span>
          </div>
        </div>
      </div>

      {/* Middle: Search Bar */}
      <div className="flex-1 max-w-md hidden sm:block">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search robots, missions, cameras, telemetry..."
            className="w-full pl-10 pr-4 py-2 rounded-xl text-xs font-mono glass-input text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>
      </div>

      {/* Right: Actions & Status */}
      <div className="flex items-center gap-3">
        {/* Connection Status Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-cyan-500/30 text-xs font-mono">
          <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-slate-300">Firebase Auth:</span>
          <span className="text-emerald-400 font-semibold">{user ? 'ONLINE' : 'GUEST'}</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={() => setDarkTheme(!darkTheme)}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors"
          title="Toggle Theme"
        >
          {darkTheme ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
        </button>

        {/* Notifications Button */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl p-4 border border-cyan-500/30 shadow-2xl space-y-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-200 uppercase">System Alerts</span>
                <span className="text-[10px] font-mono text-cyan-400">3 New</span>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between text-slate-300 font-medium">
                      <span>{n.text}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'G'}
            </div>
            <span className="hidden md:inline text-xs font-mono text-slate-200 truncate max-w-[120px]">
              {user?.email ? user.email.split('@')[0] : 'Guest Mode'}
            </span>
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 glass-panel rounded-2xl p-2 border border-cyan-500/30 shadow-2xl z-50 space-y-1">
              <div className="px-3 py-2 border-b border-slate-800 text-xs font-mono">
                <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {user?.email ? 'Firebase User' : 'Guest Operator'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'guest@roboverse.ai'}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out (Firebase)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
