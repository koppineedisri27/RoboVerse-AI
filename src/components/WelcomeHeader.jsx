import React from 'react';
import { Bot, Sparkles } from 'lucide-react';

export const WelcomeHeader = () => {
  return (
    <div className="flex flex-col items-center text-center select-none space-y-2 max-w-lg">
      {/* Brand Logo Icon */}
      <div className="relative mb-2 group">
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse-glow" />
        <div className="relative w-16 h-16 rounded-2xl bg-slate-950 border border-cyan-400/50 flex items-center justify-center shadow-2xl">
          <Bot className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
          <Sparkles className="w-4 h-4 text-purple-400 absolute top-1 right-1 animate-pulse" />
        </div>
      </div>

      {/* Brand Name */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold uppercase tracking-wider mb-1">
        <span>RoboVerse AI</span>
      </div>

      {/* Main Title */}
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-400 bg-clip-text text-transparent font-sans">
        Welcome to RoboVerse AI
      </h1>

      {/* Subtitle */}
      <p className="text-sm sm:text-base font-mono tracking-wide text-cyan-300/90 font-medium">
        Universal Robotics Control Platform
      </p>
    </div>
  );
};
