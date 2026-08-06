import React from 'react';
import { Cpu, ChevronDown, Activity } from 'lucide-react';
import { AI_MODELS } from '../../services/vision/inferenceEngine';

export const AIModelSelector = ({ currentModel, onModelChange, isInferencing }) => {
  return (
    <div className="glass-panel p-4 rounded-2xl border border-purple-500/20 shadow-xl space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
            Inference Engine
          </h3>
        </div>
        {isInferencing && (
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
          </span>
        )}
      </div>
      
      <div className="space-y-1.5">
        <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
          Active AI Model
        </label>
        <div className="relative">
          <select
            value={currentModel}
            onChange={(e) => onModelChange(e.target.value)}
            className="w-full appearance-none px-3 py-2 pr-8 rounded-xl bg-slate-900/50 border border-slate-700 text-xs font-mono text-slate-300 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 cursor-pointer"
          >
            {Object.values(AI_MODELS).map(model => (
              <option key={model} value={model}>{model}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
