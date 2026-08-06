import React from 'react';
import { Bot, ShieldCheck } from 'lucide-react';

export const LogoHeader = () => {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <div className="relative mb-3 group">
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse-glow" />
        <div className="relative w-16 h-16 rounded-2xl bg-slate-950 border border-cyan-400/50 flex items-center justify-center shadow-2xl">
          <Bot className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
          <ShieldCheck className="w-4 h-4 text-emerald-400 absolute bottom-1 right-1" />
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-400 bg-clip-text text-transparent font-sans">
          RoboVerse <span className="text-cyan-400 font-mono text-2xl font-bold">AI</span>
        </h1>
      </div>
      
      <p className="mt-1.5 text-xs tracking-widest text-cyan-300/80 uppercase font-mono max-w-sm leading-relaxed">
        Universal Robotics Simulation and Control Platform
      </p>
    </div>
  );
};
