import React, { useState } from 'react';
import { Settings, Sliders, Camera, Cpu, Shield, Save, User, Palette } from 'lucide-react';
import { SecurityPanel } from '../security/SecurityPanel';
import { ROSConnectionManager } from '../../ros2/ROSConnectionManager';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('ros');
  const [domainId, setDomainId] = useState(0);
  const [rmw, setRmw] = useState('rmw_fastrtps_cpp');
  const [cameraResolution, setCameraResolution] = useState('1920x1080');
  const [savedMessage, setSavedMessage] = useState('');

  const handleSave = () => {
    setSavedMessage('Settings saved successfully!');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center gap-3">
            <Settings className="w-8 h-8 text-cyan-400" /> Platform Configuration & Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            ROS2 Domain profiles, Camera presets, Mission templates, Security RBAC & User Preferences
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl font-mono text-xs font-bold shadow-lg shadow-cyan-900/40 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save Configuration
        </button>
      </div>

      {savedMessage && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-mono text-xs text-center animate-pulse">
          {savedMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 border-b border-slate-800 pb-2">
        {[
          { id: 'ros', label: 'ROS2 & Network Profiles', icon: Cpu },
          { id: 'camera', label: 'Camera & Vision Profiles', icon: Camera },
          { id: 'security', label: 'Security & RBAC', icon: Shield },
          { id: 'theme', label: 'Appearance & Theme', icon: Palette },
        ].map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'ros' && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4 max-w-2xl">
          <h3 className="font-mono font-bold text-sm text-cyan-300">ROS2 Middleware Profile</h3>
          
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">ROS_DOMAIN_ID:</label>
            <input
              type="number"
              value={domainId}
              onChange={(e) => setDomainId(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">RMW Implementation:</label>
            <select
              value={rmw}
              onChange={(e) => setRmw(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300"
            >
              <option value="rmw_fastrtps_cpp">eProsima FastDDS (rmw_fastrtps_cpp)</option>
              <option value="rmw_cyclonedds_cpp">Eclipse CycloneDDS (rmw_cyclonedds_cpp)</option>
              <option value="rmw_connext_cpp">RTI Connext DDS (rmw_connext_cpp)</option>
            </select>
          </div>
        </div>
      )}

      {activeTab === 'camera' && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4 max-w-2xl">
          <h3 className="font-mono font-bold text-sm text-purple-300">Camera Resolution & Capture Profile</h3>
          
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">Default Stream Resolution:</label>
            <select
              value={cameraResolution}
              onChange={(e) => setCameraResolution(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-purple-300"
            >
              <option value="1920x1080">1080p Full HD (1920x1080 @ 60FPS)</option>
              <option value="1280x720">720p HD (1280x720 @ 60FPS)</option>
              <option value="3840x2160">4K Ultra HD (3840x2160 @ 30FPS)</option>
            </select>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <SecurityPanel securityManager={ROSConnectionManager.getInstance().security} />
      )}

      {activeTab === 'theme' && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4 max-w-2xl">
          <h3 className="font-mono font-bold text-sm text-emerald-300">RoboVerse Futuristic Appearance</h3>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
            Current Theme: <span className="text-cyan-400 font-bold">Futuristic Dark Glassmorphism (Neon Cyan & Purple Accent)</span>
          </div>
        </div>
      )}
    </div>
  );
}
