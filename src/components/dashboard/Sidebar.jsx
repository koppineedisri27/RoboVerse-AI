import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bot, 
  Cpu, 
  Eye, 
  Route, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft, 
  ChevronRight,
  Zap,
  Radio,
  Layers,
  Cloud,
  Terminal,
  BookOpen,
  Activity,
  ShoppingBag
} from 'lucide-react';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';

export const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { id: 'robots', label: 'Robot Manager', path: '/robots', icon: Bot },
    { id: 'marketplace', label: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { id: 'ros2', label: 'ROS2 Bridge', path: '/ros2', icon: Radio },
    { id: 'fleet', label: 'Fleet Control', path: '/fleet', icon: Layers },
    { id: 'simulation', label: '3D Simulation', path: '/simulation', icon: Cpu },
    { id: 'vision', label: 'AI Vision', path: '/vision', icon: Eye },
    { id: 'missions', label: 'Missions', path: '/missions', icon: Route },
    { id: 'cloud', label: 'Cloud & OTA', path: '/cloud', icon: Cloud },
    { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { id: 'performance', label: 'Performance', path: '/performance', icon: Activity },
    { id: 'devtools', label: 'DevTools', path: '/devtools', icon: Terminal },
    { id: 'docs', label: 'Documentation', path: '/docs', icon: BookOpen },
    { id: 'settings', label: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return (
    <aside className={`relative z-20 glass-panel border-r border-cyan-500/20 transition-all duration-300 flex flex-col justify-between ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Top Section */}
      <div>
        {/* Header / Collapse Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800/80">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              <span className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
                RoboVerse
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors mx-auto cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-2 space-y-1.5 mt-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-mono text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/50 text-cyan-300 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section - Logout */}
      <div className="p-2 border-t border-slate-800/80 space-y-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-mono text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 border border-transparent transition-all cursor-pointer"
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-400" />
          {!collapsed && <span>Logout</span>}
        </button>

        {!collapsed && (
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span>Firebase:</span>
              <span className="text-emerald-400 font-semibold">Active</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>AI Engine:</span>
              <span className="text-cyan-400">Online</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
