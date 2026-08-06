import React from 'react';
import { 
  Bot, 
  CheckCircle2, 
  BatteryCharging, 
  Cpu, 
  Zap, 
  HardDrive, 
  Thermometer, 
  Activity 
} from 'lucide-react';

export const MetricCardsGrid = () => {
  const metrics = [
    { title: 'Connected Robots', value: '4 / 5', subtext: '3 Active Teleops', icon: Bot, color: 'text-cyan-400', border: 'border-cyan-500/30' },
    { title: 'Active Tasks', value: '12', subtext: '2 Pending Waypoints', icon: CheckCircle2, color: 'text-emerald-400', border: 'border-emerald-500/30' },
    { title: 'Battery Status', value: '86%', subtext: 'Avg. Battery Pool', icon: BatteryCharging, color: 'text-green-400', border: 'border-green-500/30' },
    { title: 'CPU Usage', value: '42%', subtext: '16 Cores Online', icon: Cpu, color: 'text-purple-400', border: 'border-purple-500/30' },
    { title: 'GPU Usage', value: '68%', subtext: 'NVIDIA RTX Workstation', icon: Zap, color: 'text-blue-400', border: 'border-blue-500/30' },
    { title: 'Memory Usage', value: '14.2 GB', subtext: 'Out of 32 GB RAM', icon: HardDrive, color: 'text-indigo-400', border: 'border-indigo-500/30' },
    { title: 'System Temp', value: '48 °C', subtext: 'Optimal Thermal Load', icon: Thermometer, color: 'text-amber-400', border: 'border-amber-500/30' },
    { title: 'Network Status', value: '1.2 Gbps', subtext: 'Zero Packet Loss', icon: Activity, color: 'text-teal-400', border: 'border-teal-500/30' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <div
            key={idx}
            className={`glass-panel rounded-2xl p-4 border ${m.border} hover:scale-[1.02] transition-transform duration-200 shadow-xl flex flex-col justify-between`}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{m.title}</span>
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                <Icon className={`w-4 h-4 ${m.color}`} />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold font-mono text-slate-100">{m.value}</span>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">{m.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
