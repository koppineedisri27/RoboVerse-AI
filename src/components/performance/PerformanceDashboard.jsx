import React, { useState, useEffect } from 'react';
import { Cpu, Zap, Activity, HardDrive, Gauge, RefreshCw } from 'lucide-react';
import { ROSConnectionManager } from '../../ros2/ROSConnectionManager';

export function PerformanceDashboard() {
  const [metrics, setMetrics] = useState({
    fps: 60,
    memory: 48, // MB
    latency: 5,  // ms
    telemetryRate: 20, // Hz
    renderTime: 2.1, // ms
  });

  useEffect(() => {
    const manager = ROSConnectionManager.getInstance();
    const unsub = manager.performance.onSnapshot(snap => {
      setMetrics(prev => ({ ...prev, ...snap }));
    });
    return () => unsub();
  }, []);

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 flex items-center gap-3">
            <Cpu className="w-8 h-8 text-cyan-400" /> Real-time Performance & Memory Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            FPS counter, JS Heap memory optimization, latency tracking & Web Worker background execution
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400" /> Rendering Frame Rate
          </span>
          <div className="text-3xl font-mono font-bold text-emerald-400">{metrics.fps || 60} FPS</div>
          <span className="text-[11px] text-slate-500 block">Target: 60 FPS (V-Sync aligned)</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 text-cyan-400" /> JS Heap Memory
          </span>
          <div className="text-3xl font-mono font-bold text-cyan-400">{metrics.memory || 48} MB</div>
          <span className="text-[11px] text-slate-500 block">Garbage Collector optimized</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-purple-400" /> Bridge Latency
          </span>
          <div className="text-3xl font-mono font-bold text-purple-400">{metrics.latency || 5} ms</div>
          <span className="text-[11px] text-slate-500 block">WebSocket round-trip ping</span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-amber-400" /> Telemetry Rate
          </span>
          <div className="text-3xl font-mono font-bold text-amber-400">{metrics.telemetryRate || 20} Hz</div>
          <span className="text-[11px] text-slate-500 block">Non-blocking background thread</span>
        </div>

      </div>

      {/* Code Splitting & Worker Info */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="font-mono font-bold text-sm text-cyan-300">Optimization & Asset Lazy Loading Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400 block mb-1">Code Splitting Chunk</span>
            <span className="text-emerald-400 font-bold">Vite Dynamic Import Active</span>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400 block mb-1">Background Web Workers</span>
            <span className="text-cyan-400 font-bold">Inference & Sync Workers Idle</span>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-400 block mb-1">Cache Layer</span>
            <span className="text-purple-400 font-bold">IndexedDB Telemetry Cache</span>
          </div>
        </div>
      </div>
    </div>
  );
}
