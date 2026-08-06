import React from 'react';
import { History, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export const RecentTasksTable = () => {
  const tasks = [
    { robot: 'ROBO-X1', task: '3D LiDAR Environment Mapping', status: 'Completed', duration: '14m 22s', time: '11:42 AM', icon: CheckCircle, badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
    { robot: 'TITAN-02', task: 'Pallet Relocation Segment B', status: 'In Progress', duration: '08m 05s', time: '11:48 AM', icon: Clock, badge: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
    { robot: 'VALKYRIE-03', task: 'Autonomous Arm Calibration', status: 'Completed', duration: '02m 10s', time: '11:30 AM', icon: CheckCircle, badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
    { robot: 'ARES-04', task: 'Battery Fast-Charge Cycle', status: 'Queued', duration: '45m 00s', time: '11:15 AM', icon: Clock, badge: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          Recent Executed Tasks
        </h3>
        <button className="text-xs font-mono text-cyan-400 hover:underline">View All Tasks</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
              <th className="pb-3 font-semibold">Robot</th>
              <th className="pb-3 font-semibold">Task</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold">Duration</th>
              <th className="pb-3 font-semibold">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {tasks.map((t, idx) => {
              const Icon = t.icon;
              return (
                <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 text-slate-200 font-bold">{t.robot}</td>
                  <td className="py-3 text-slate-300 font-sans">{t.task}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] font-semibold ${t.badge}`}>
                      <Icon className="w-3 h-3" />
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">{t.duration}</td>
                  <td className="py-3 text-slate-400">{t.time}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
