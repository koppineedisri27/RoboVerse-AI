import React from 'react';
import { Bell, AlertTriangle, Info, CheckCircle2, ShieldAlert } from 'lucide-react';

export const NotificationPanel = () => {
  const alerts = [
    { title: 'Critical Alert', message: 'ARES-04 battery voltage dropped below safety threshold (12.1V)', type: 'error', icon: ShieldAlert, badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40', time: '3m ago' },
    { title: 'Warning', message: 'TITAN-02 motor temp reached 62°C in joint 3', type: 'warning', icon: AlertTriangle, badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40', time: '12m ago' },
    { title: 'System Notice', message: 'NVIDIA Isaac Sim bridge updated to v2.4.0', type: 'info', icon: Info, badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40', time: '28m ago' },
    { title: 'Success', message: 'Autonomous SLAM map synchronization complete', type: 'success', icon: CheckCircle2, badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40', time: '1h ago' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-400" />
          System Notifications & Alerts
        </h3>
        <span className="text-xs font-mono text-cyan-400">Live Feeds</span>
      </div>

      <div className="space-y-3">
        {alerts.map((a, idx) => {
          const Icon = a.icon;
          return (
            <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3 hover:border-cyan-500/30 transition-colors">
              <div className={`p-2 rounded-lg border ${a.badge} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 space-y-0.5 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{a.title}</span>
                  <span className="text-[10px] text-slate-500">{a.time}</span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">{a.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
