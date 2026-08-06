import React from 'react';
import { Target, Activity } from 'lucide-react';

export const DetectionPanel = ({ detections, isInferencing }) => {
  return (
    <div className="glass-panel rounded-2xl border border-cyan-500/20 shadow-xl flex flex-col h-full max-h-96 lg:max-h-full">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
            Live Detections
          </h3>
        </div>
        <div className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-700">
          COUNT: {detections.length}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {detections.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs font-mono gap-2">
            {isInferencing ? (
              <>
                <Activity className="w-5 h-5 animate-pulse text-cyan-500/50" />
                <span>Scanning Environment...</span>
              </>
            ) : (
              <span>Inference Engine Offline</span>
            )}
          </div>
        ) : (
          detections.map((det) => (
            <div key={det.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center group hover:border-cyan-500/40 transition-colors">
              <div>
                <span className="text-xs font-mono font-bold text-slate-200 block">{det.className}</span>
                <span className="text-[10px] font-mono text-slate-500 block">ID: {det.id.substring(det.id.length - 6)}</span>
              </div>
              <div className="text-right">
                <span className={`text-xs font-mono font-semibold ${det.confidence > 0.8 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {(det.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
