import React from 'react';

export const DetectionOverlay = ({ detections, fps }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* FPS Counter */}
      <div className="absolute top-4 left-4 bg-slate-900/80 border border-cyan-500/50 px-2 py-1 rounded text-xs font-mono text-cyan-400 backdrop-blur-sm">
        {fps} FPS
      </div>

      {/* Bounding Boxes */}
      {detections.map((det) => (
        <div
          key={det.id}
          className="absolute border-2 border-cyan-400 bg-cyan-400/10 transition-all duration-75"
          style={{
            left: `${det.bbox.x}%`,
            top: `${det.bbox.y}%`,
            width: `${det.bbox.w}%`,
            height: `${det.bbox.h}%`,
          }}
        >
          {/* Label */}
          <div className="absolute -top-6 left-[-2px] bg-cyan-500 text-slate-950 text-[10px] font-mono font-bold px-1.5 py-0.5 whitespace-nowrap shadow-lg shadow-cyan-500/20">
            {det.className} {(det.confidence * 100).toFixed(0)}%
          </div>
          {/* Crosshairs */}
          <div className="absolute top-1/2 left-1/2 w-2 h-2 border border-cyan-400/50 -translate-x-1/2 -translate-y-1/2 rounded-full" />
        </div>
      ))}
    </div>
  );
};
