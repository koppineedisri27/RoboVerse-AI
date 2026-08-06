import React from 'react';
import { Cpu, Activity, Radio } from 'lucide-react';

export const StatusIndicator = () => {
  const statuses = [
    { label: 'AI Engine', status: 'Online', color: 'bg-emerald-500', glow: 'shadow-emerald-500/50', icon: Cpu },
    { label: 'Simulation Engine', status: 'Ready', color: 'bg-cyan-400', glow: 'shadow-cyan-400/50', icon: Activity },
    { label: 'Hardware Bridge', status: 'Standby', color: 'bg-amber-400', glow: 'shadow-amber-400/50', icon: Radio },
  ];

  return (
    <div className="hidden md:flex items-center gap-6 px-4 py-2 rounded-full glass-panel border border-cyan-500/20 text-xs tracking-wider uppercase font-mono">
      {statuses.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className="flex items-center gap-2 text-slate-300">
            <Icon className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">{item.label}:</span>
            <div className="flex items-center gap-1.5 font-semibold">
              <span className={`w-2 h-2 rounded-full ${item.color} animate-pulse shadow-sm ${item.glow}`} />
              <span className="text-slate-200">{item.status}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
