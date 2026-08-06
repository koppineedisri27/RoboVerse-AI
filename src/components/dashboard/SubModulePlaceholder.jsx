import React from 'react';
import { Bot, Construction } from 'lucide-react';

export const SubModulePlaceholder = ({ title, description }) => {
  return (
    <div className="glass-panel rounded-2xl p-12 border border-cyan-500/20 shadow-xl flex flex-col items-center justify-center text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
        <Construction className="w-8 h-8 animate-pulse" />
      </div>
      <h2 className="text-xl font-bold font-mono text-slate-100 uppercase tracking-wide">
        {title} Module
      </h2>
      <p className="text-sm font-mono text-cyan-300/80 max-w-md leading-relaxed">
        {description || 'This section is currently ready for Phase 4 integration.'}
      </p>
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
        <Bot className="w-3.5 h-3.5 text-cyan-400" />
        <span>RoboVerse AI Subsystem Ready</span>
      </div>
    </div>
  );
};
