import React from 'react';

export const AnimatedRoboticsBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-slate-950">
      {/* Deep Cyber Gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-black opacity-95" />

      {/* Glowing Neon Mesh Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-500/20 rounded-full blur-[130px] animate-pulse-glow" />
      <div className="absolute top-1/3 -right-32 w-[30rem] h-[30rem] bg-purple-600/20 rounded-full blur-[150px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      <div className="absolute -bottom-32 left-1/4 w-[36rem] h-[36rem] bg-blue-600/15 rounded-full blur-[160px]" />

      {/* Hexagon Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='56' height='100' viewBox='0 0 56 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66ZM28 100L0 84L0 50L28 66L56 50L56 84L28 100Z' fill='none' stroke='%3C%2306b6d4' stroke-width='1.2' opacity='0.4'/%3E%3C/svg%3E")`,
          backgroundSize: '56px 100px'
        }}
      />

      {/* Floating Particles Simulation */}
      <div className="absolute inset-0 bg-dots-pattern opacity-40" />

      {/* Animated Circuit Lines SVG Overlay */}
      <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        <path d="M 0,150 Q 200,100 400,250 T 800,200 T 1200,400" fill="none" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="6 6" />
        <path d="M 100,0 Q 300,300 600,200 T 1100,600" fill="none" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="8 8" />
        <circle cx="400" cy="250" r="4" fill="#06b6d4" className="animate-ping" />
        <circle cx="600" cy="200" r="4" fill="#8b5cf6" className="animate-ping" style={{ animationDuration: '3s' }} />
      </svg>

      {/* Robotic Arm Silhouette Accent (Right side background decoration) */}
      <div className="hidden lg:block absolute right-4 top-1/2 -translate-y-1/2 opacity-15 pointer-events-none text-cyan-400">
        <svg width="480" height="480" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          <line x1="8" y1="15" x2="8" y2="15.01"></line>
          <line x1="16" y1="15" x2="16" y2="15.01"></line>
          <path d="M9 19c.6 1 1.8 1.5 3 1.5s2.4-.5 3-1.5"></path>
          <circle cx="12" cy="4" r="2"></circle>
        </svg>
      </div>

      {/* HUD Vertical Scanning Laser */}
      <div className="absolute inset-x-0 h-32 bg-gradient-to-b from-transparent via-cyan-400/10 to-transparent animate-scanline" />

      {/* Cyber Corner Frame Brackets */}
      <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-cyan-400/40" />
      <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-cyan-400/40" />
      <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-purple-500/40" />
      <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-purple-500/40" />
    </div>
  );
};
