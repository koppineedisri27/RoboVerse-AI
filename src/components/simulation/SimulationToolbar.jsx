import React from 'react';
import { Camera, RefreshCw, Grid as GridIcon, Boxes, DownloadCloud } from 'lucide-react';

export const SimulationToolbar = ({ 
  onResetCamera, 
  onToggleGrid, 
  gridVisible,
  onLoadModel,
  isConnected,
  selectedRobotType = 'arm',
  onSelectRobotType
}) => {
  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col gap-3">
      {/* Status Badge */}
      <div className="glass-panel px-4 py-2 rounded-xl border border-cyan-500/20 shadow-lg flex items-center gap-3 backdrop-blur-md bg-slate-900/80">
        <Boxes className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="text-xs font-mono font-bold text-slate-100 tracking-wider">DIGITAL TWIN 3D</h3>
          <p className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'}`} />
            {isConnected ? 'LIVE SYNC' : '3D MODEL VISUALIZER'}
          </p>
        </div>
      </div>

      {/* Robot Model Selector */}
      <div className="glass-panel p-2 rounded-xl border border-cyan-500/30 shadow-lg flex items-center gap-2 backdrop-blur-md bg-slate-900/80">
        <span className="text-[10px] font-mono text-slate-400">Model:</span>
        <select
          value={selectedRobotType}
          onChange={(e) => onSelectRobotType && onSelectRobotType(e.target.value)}
          className="bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300 rounded px-2 py-1 outline-none cursor-pointer"
        >
          <option value="arm">🦾 UR5 Robotic Arm</option>
          <option value="rover">🛞 TurtleBot3 AMR Rover</option>
          <option value="trunk">🐘 Elephant Trunk Continuum</option>
          <option value="drone">🚁 Hexacopter Aerial Drone</option>
        </select>
      </div>

      {/* Tools */}
      <div className="glass-panel p-1.5 rounded-xl border border-slate-700/50 shadow-lg flex flex-col gap-1 backdrop-blur-md bg-slate-900/80">
        <button 
          onClick={onResetCamera}
          className="p-2.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors cursor-pointer"
          title="Reset Camera View"
        >
          <Camera className="w-4 h-4" />
        </button>
        <button 
          onClick={onToggleGrid}
          className={`p-2.5 rounded-lg transition-colors cursor-pointer ${gridVisible ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800'}`}
          title="Toggle Floor Grid"
        >
          <GridIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
