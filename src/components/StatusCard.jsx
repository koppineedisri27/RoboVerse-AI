import React from 'react';
import { Cpu, Network, Activity, ShieldCheck } from 'lucide-react';

export const StatusCard = () => {
  const systemStatus = [
    { label: 'AI System', value: 'Online', icon: Cpu, color: 'text-emerald-400', badge: 'bg-emerald-500/20 border-emerald-500/40' },
    { label: 'ROS2', value: 'Connected', icon: Network, color: 'text-cyan-400', badge: 'bg-cyan-500/20 border-cyan-500/40' },
    { label: 'Simulation', value: 'Ready', icon: Activity, color: 'text-purple-400', badge: 'bg-purple-500/20 border-purple-500/40' },
    { label: 'Hardware Bridge', value: 'Ready', icon: ShieldCheck, color: 'text-blue-400', badge: 'bg-blue-500/20 border-blue-500/40' },
  ];

  return (
    <div className="w-full max-w-md glass-panel rounded-xl p-4 border border-cyan-500/20 shadow-lg">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800/80">
        <span className="text-xs font-mono font-semibold tracking-wider text-slate-300 uppercase flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          Telemetry Status
        </span>
        <span className="text-[10px] font-mono text-cyan-400/80">NODE_01 // LATENCY 1.2ms</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {systemStatus.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${item.color}`} />
                <span className="text-xs font-sans text-slate-300">{item.label}</span>
              </div>
              <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${item.badge} ${item.color} font-medium`}>
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
