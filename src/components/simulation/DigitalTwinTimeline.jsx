import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Layers, ShieldCheck, Cpu } from 'lucide-react';
import { SyncMode } from '../../ros2/DigitalTwinSynchronizer';

export function DigitalTwinTimeline({ onModeChange }) {
  const [mode, setMode] = useState(SyncMode.HYBRID);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrubber, setScrubber] = useState(100); // 0 to 100%
  const [historyCount, setHistoryCount] = useState(240);

  const handleModeSelect = (newMode) => {
    setMode(newMode);
    if (onModeChange) onModeChange(newMode);
  };

  useEffect(() => {
    let timer;
    if (isPlaying) {
      timer = setInterval(() => {
        setScrubber(prev => (prev >= 100 ? 0 : prev + 1));
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-4 text-white shadow-xl backdrop-blur-md space-y-4">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="text-sm font-bold font-mono text-cyan-300">
            Digital Twin Synchronization & Telemetry Replay
          </h3>
        </div>

        {/* Sync Mode Toggle */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          {[
            { id: SyncMode.SIMULATION_ONLY, label: 'Sim-Only' },
            { id: SyncMode.HARDWARE_ONLY, label: 'Hardware-Only' },
            { id: SyncMode.HYBRID, label: 'Hybrid Mode' },
          ].map(m => (
            <button
              key={m.id}
              onClick={() => handleModeSelect(m.id)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mode === m.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Controls & Scrubber */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
          title={isPlaying ? 'Pause Replay' : 'Play Telemetry Replay'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <button
          onClick={() => setScrubber(0)}
          className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-cyan-400 transition-colors"
          title="Reset to beginning"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="flex-1 space-y-1">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-cyan-400" /> T-00:04:12</span>
            <span>{scrubber}% ({Math.round((scrubber / 100) * historyCount)} frame history)</span>
            <span>LIVE NOW</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={scrubber}
            onChange={(e) => setScrubber(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}
