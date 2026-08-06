import React from 'react';
import { Camera, AlertCircle } from 'lucide-react';

export const CameraViewer = ({ 
  videoRef, 
  isStreaming, 
  isSimulated,
  error 
}) => {
  return (
    <div className="relative w-full h-full min-h-[400px] bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center border border-cyan-500/20 shadow-2xl">
      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${isStreaming && !isSimulated ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}
      />

      {/* Simulated Stream Placeholder */}
      {isStreaming && isSimulated && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-slate-900 bg-opacity-90 z-0">
          <div className="relative">
            <div className="w-32 h-32 border-4 border-cyan-500/20 rounded-full animate-[spin_4s_linear_infinite]" />
            <div className="w-32 h-32 border-4 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-[spin_2s_linear_infinite] absolute top-0 left-0" />
            <Camera className="w-8 h-8 text-cyan-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-cyan-400 font-mono text-xs mt-6 tracking-widest uppercase">Simulated Feed Active</p>
        </div>
      )}

      {/* Offline State */}
      {!isStreaming && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-0">
          <Camera className="w-12 h-12 text-slate-700 mb-4" />
          <p className="text-slate-500 font-mono text-sm tracking-wider uppercase">Camera Offline</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-0">
          <AlertCircle className="w-12 h-12 text-rose-500/50 mb-4" />
          <p className="text-rose-400 font-mono text-sm tracking-wider uppercase">{error}</p>
        </div>
      )}

      {/* Crosshairs & HUD elements */}
      {isStreaming && (
        <div className="absolute inset-0 pointer-events-none opacity-30 z-0">
          <div className="absolute top-1/2 left-0 w-full h-px bg-cyan-500" />
          <div className="absolute top-0 left-1/2 w-px h-full bg-cyan-500" />
          <div className="absolute top-1/2 left-1/2 w-32 h-32 border border-cyan-500 -translate-x-1/2 -translate-y-1/2 rounded-full" />
        </div>
      )}
    </div>
  );
};
