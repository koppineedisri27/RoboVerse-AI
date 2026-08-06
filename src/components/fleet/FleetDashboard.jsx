import React, { useState } from 'react';
import { Layers, Bot, Activity, MapPin, AlertTriangle, ShieldCheck, CheckCircle2, RefreshCw, BarChart2 } from 'lucide-react';

export function FleetDashboard() {
  const [fleetGroups, setFleetGroups] = useState([
    { id: 'warehouse', name: 'Warehouse AGV Fleet', count: 8, status: 'Optimal', activeTasks: 5 },
    { id: 'inspection', name: 'Inspection Squad', count: 4, status: 'Optimal', activeTasks: 3 },
    { id: 'continuum', name: 'Soft Robotics Unit', count: 3, status: 'Attention Needed', activeTasks: 2 },
  ]);

  const [robots] = useState([
    { id: 'AGV-101', group: 'warehouse', type: 'AGV', status: 'Active', battery: 88, temp: '34°C', load: '45%' },
    { id: 'AGV-102', group: 'warehouse', type: 'AGV', status: 'Charging', battery: 32, temp: '38°C', load: '0%' },
    { id: 'DRONE-01', group: 'inspection', type: 'Drone', status: 'Active', battery: 94, temp: '41°C', load: '70%' },
    { id: 'ELEPHANT-01', group: 'continuum', type: 'ElephantTrunk', status: 'Active', battery: 76, temp: '36°C', load: '60%' },
  ]);

  const [loadBalancing, setLoadBalancing] = useState(true);

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 flex items-center gap-3">
            <Layers className="w-8 h-8 text-cyan-400" /> Enterprise Fleet Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Unlimited robot grouping, dynamic load balancing, task distribution & fleet map view
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <span className="text-slate-400">Auto Load Balancing:</span>
            <button
              onClick={() => setLoadBalancing(!loadBalancing)}
              className={`px-2 py-0.5 rounded font-bold ${loadBalancing ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'}`}
            >
              {loadBalancing ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>
      </div>

      {/* Fleet Groups Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {fleetGroups.map(group => (
          <div key={group.id} className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-mono font-bold text-lg text-slate-100">{group.name}</h3>
                <span className="text-xs text-slate-400">{group.count} Active Units registered</span>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-mono font-semibold ${
                group.status === 'Optimal' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
              }`}>
                {group.status}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs font-mono pt-2 border-t border-slate-800/80">
              <span className="text-slate-400">Assigned Missions:</span>
              <span className="text-cyan-400 font-bold">{group.activeTasks} Tasks</span>
            </div>
          </div>
        ))}
      </div>

      {/* Fleet Map View & Live Units */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map View Simulation */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-mono font-bold text-sm text-cyan-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" /> Interactive Fleet Positioning Map
            </h3>
            <span className="text-xs font-mono text-emerald-400">GPS & Indoor LiDAR Tracking</span>
          </div>

          <div className="h-72 w-full bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center">
            {/* Grid overlay */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Map markers */}
            <div className="absolute top-1/4 left-1/3 flex items-center gap-1.5 bg-cyan-950/90 border border-cyan-500 px-2 py-1 rounded-lg text-xs font-mono text-cyan-300 animate-bounce">
              <Bot className="w-3.5 h-3.5" /> AGV-101 (Section A)
            </div>

            <div className="absolute top-1/2 right-1/4 flex items-center gap-1.5 bg-purple-950/90 border border-purple-500 px-2 py-1 rounded-lg text-xs font-mono text-purple-300">
              <Bot className="w-3.5 h-3.5" /> ELEPHANT-01 (Station 3)
            </div>

            <div className="text-center space-y-1 z-10">
              <div className="text-xs font-mono text-slate-500">Live Spatial Coordinate Engine</div>
              <div className="text-[11px] text-slate-600">Simultaneous Map View & Task Distribution</div>
            </div>
          </div>
        </div>

        {/* Load Distribution List */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="font-mono font-bold text-sm text-slate-200 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-purple-400" /> Workload & Health Metrics
          </h3>

          <div className="space-y-3">
            {robots.map(r => (
              <div key={r.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="font-bold text-slate-200">{r.id} ({r.type})</span>
                  <span className="text-cyan-400">Load: {r.load}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-purple-500 h-full" style={{ width: r.load }} />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Battery: {r.battery}%</span>
                  <span>Temp: {r.temp}</span>
                  <span className="text-emerald-400">{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
