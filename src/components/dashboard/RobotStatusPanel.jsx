import React from 'react';
import { Bot, Battery, Cpu, Activity } from 'lucide-react';

export const RobotStatusPanel = () => {
  const robots = [
    { name: 'ROBO-X1 (Spot Quadruped)', status: 'Online', battery: '92%', mode: 'Autonomous Navigation', task: 'Facility Inspection', lastUpdate: 'Just now', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { name: 'TITAN-02 (Humanoid Biped)', status: 'Online', battery: '45%', mode: 'Manual Control', task: 'Heavy Object Relocation', lastUpdate: '2s ago', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { name: 'VALKYRIE-03 (6-DOF Arm)', status: 'Online', battery: '100%', mode: 'Precision Pick & Place', task: 'PCB Component Assembly', lastUpdate: '5s ago', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { name: 'ARES-04 (AMR Rover)', status: 'Offline', battery: '0%', mode: 'Standby Dock', task: 'Charging Station #02', lastUpdate: '15m ago', badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <Bot className="w-4 h-4 text-cyan-400" />
          Active Fleet Status Panel
        </h3>
        <span className="text-xs font-mono text-cyan-400">Total Fleet: 4</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {robots.map((robot, idx) => (
          <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-colors space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-slate-100">{robot.name}</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${robot.badge}`}>
                {robot.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300">
              <div>
                <span className="text-slate-500">Battery: </span>
                <span className="text-slate-200 font-semibold">{robot.battery}</span>
              </div>
              <div>
                <span className="text-slate-500">Mode: </span>
                <span className="text-slate-200">{robot.mode}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500">Current Task: </span>
                <span className="text-cyan-300 font-medium">{robot.task}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span>Telemetry sync:</span>
              <span>{robot.lastUpdate}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
