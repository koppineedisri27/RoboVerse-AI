import React from 'react';
import { Settings2, ChevronDown } from 'lucide-react';
import { CAMERA_SOURCES } from '../../services/vision/cameraService';

export const CameraSettings = ({ currentSource, onSourceChange, disabled }) => {
  return (
    <div className="glass-panel p-4 rounded-2xl border border-cyan-500/20 shadow-xl space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
        <Settings2 className="w-4 h-4 text-cyan-400" />
        <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
          Feed Settings
        </h3>
      </div>
      
      <div className="space-y-1.5">
        <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
          Camera Source
        </label>
        <div className="relative">
          <select
            disabled={disabled}
            value={currentSource}
            onChange={(e) => onSourceChange(e.target.value)}
            className="w-full appearance-none px-3 py-2 pr-8 rounded-xl bg-slate-900/50 border border-slate-700 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50 cursor-pointer"
          >
            {Object.values(CAMERA_SOURCES).map(src => (
              <option key={src} value={src}>{src}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
