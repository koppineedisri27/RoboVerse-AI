import React from 'react';
import { 
  Plug, 
  Unplug, 
  Play, 
  Square, 
  AlertOctagon, 
  PlusCircle 
} from 'lucide-react';

export const QuickActions = () => {
  const actions = [
    { label: 'Connect Robot', icon: Plug, style: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30' },
    { label: 'Disconnect', icon: Unplug, style: 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800' },
    { label: 'Start Simulation', icon: Play, style: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30' },
    { label: 'Stop Simulation', icon: Square, style: 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30' },
    { label: 'Emergency Stop', icon: AlertOctagon, style: 'bg-rose-600/30 text-rose-200 border-rose-500/60 hover:bg-rose-600/50 shadow-lg shadow-rose-600/20 font-bold' },
    { label: 'Add Robot', icon: PlusCircle, style: 'bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">
          Quick Command Actions
        </h3>
        <span className="text-xs font-mono text-slate-500">Node: Localhost</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <button
              key={idx}
              onClick={() => alert(`Executed action: ${act.label}`)}
              className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border text-xs font-mono transition-all duration-200 active:scale-95 cursor-pointer ${act.style}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-center font-medium">{act.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
