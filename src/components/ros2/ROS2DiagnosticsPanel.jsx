import React, { useState, useEffect } from 'react';
import { useROS2 } from './ROS2Context';
import { Shield, Activity, Cpu, Wifi, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';

export function ROS2DiagnosticsPanel() {
  const { manager } = useROS2();
  const [diag, setDiag] = useState(null);

  useEffect(() => {
    if (!manager || !manager.diagnostics) return;

    const updateDiag = () => {
      setDiag(manager.diagnostics.getHealthReport());
    };

    updateDiag();
    const interval = setInterval(updateDiag, 2000);
    return () => clearInterval(interval);
  }, [manager]);

  if (!diag) {
    return (
      <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 text-slate-400 text-sm">
        Initializing Diagnostics...
      </div>
    );
  }

  const { overallScore, status, metrics, warnings } = diag;

  return (
    <div className="space-y-6 text-white">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>HEALTH SCORE</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400">{overallScore}/100</div>
          <div className="text-xs text-slate-500 mt-1 capitalize">Status: {status}</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>CPU UTILIZATION</span>
            <Cpu className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">{metrics.cpu}%</div>
          <div className="text-xs text-slate-500 mt-1">Normal Operating Load</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>MEMORY USAGE</span>
            <RefreshCw className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-purple-400">{metrics.ram}%</div>
          <div className="text-xs text-slate-500 mt-1">Allocated System RAM</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>LATENCY</span>
            <Wifi className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{metrics.latency} ms</div>
          <div className="text-xs text-slate-500 mt-1">Bridge RTT</div>
        </div>
      </div>

      {/* Warnings & System Checks */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" /> Active System Warnings ({warnings.length})
        </h3>
        {warnings.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-950/30 p-3 rounded-lg border border-emerald-800/40">
            <CheckCircle className="w-4 h-4" /> All system health checks passing smoothly.
          </div>
        ) : (
          <div className="space-y-2">
            {warnings.map((w, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/30 p-2.5 rounded border border-amber-800/40">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
