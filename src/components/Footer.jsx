import React from 'react';

export const Footer = () => {
  return (
    <footer className="w-full py-4 px-6 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800/40 bg-slate-950/60 backdrop-blur-md text-xs font-mono text-slate-400 z-10">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          Version: v1.0.0
        </span>
        <span className="hidden sm:inline text-slate-600">|</span>
        <span className="text-slate-500">Autonomous Teleoperation Subsystem</span>
      </div>
      <div>
        <span>© {new Date().getFullYear()} RoboVerse AI. All rights reserved.</span>
      </div>
    </footer>
  );
};
