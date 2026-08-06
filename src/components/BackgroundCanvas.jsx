import React from 'react';

export const BackgroundCanvas = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Deep Cyber Background Gradient */}
      <div className="absolute inset-0 bg-radial from-slate-900 via-gray-950 to-black opacity-95" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60" />
      <div className="absolute inset-0 bg-dots-pattern opacity-30" />

      {/* Futuristic Glowing Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse-glow" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-[140px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[160px]" />

      {/* Animated HUD Scanline */}
      <div className="absolute inset-x-0 h-40 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent animate-scanline" />

      {/* Cybernetic Corner Accents */}
      <div className="absolute top-6 left-6 w-16 h-16 border-t-2 border-l-2 border-cyan-500/40" />
      <div className="absolute top-6 right-6 w-16 h-16 border-t-2 border-r-2 border-cyan-500/40" />
      <div className="absolute bottom-6 left-6 w-16 h-16 border-b-2 border-l-2 border-cyan-500/40" />
      <div className="absolute bottom-6 right-6 w-16 h-16 border-b-2 border-r-2 border-cyan-500/40" />
    </div>
  );
};
