import React from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';

export const WaypointEditor = ({ waypoints, onChange }) => {
  const addWaypoint = () => {
    onChange([...waypoints, { x: 0, y: 0, z: 0, description: '' }]);
  };

  const updateWaypoint = (index, field, value) => {
    const newWaypoints = [...waypoints];
    newWaypoints[index][field] = value;
    onChange(newWaypoints);
  };

  const removeWaypoint = (index) => {
    const newWaypoints = waypoints.filter((_, i) => i !== index);
    onChange(newWaypoints);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">
          Spatial Waypoints
        </label>
        <button
          type="button"
          onClick={addWaypoint}
          className="flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono hover:bg-cyan-500/20 transition-colors cursor-pointer"
        >
          <Plus className="w-3 h-3" /> ADD
        </button>
      </div>

      <div className="space-y-2">
        {waypoints.map((wp, index) => (
          <div key={index} className="flex gap-2 items-center bg-slate-900/50 p-2 rounded-lg border border-slate-700">
            <div className="p-1.5 bg-slate-800 rounded">
              <MapPin className="w-3.5 h-3.5 text-cyan-500" />
            </div>
            
            <input 
              type="number" 
              placeholder="X" 
              value={wp.x} 
              onChange={(e) => updateWaypoint(index, 'x', Number(e.target.value))}
              className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            <input 
              type="number" 
              placeholder="Y" 
              value={wp.y} 
              onChange={(e) => updateWaypoint(index, 'y', Number(e.target.value))}
              className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            <input 
              type="number" 
              placeholder="Z" 
              value={wp.z} 
              onChange={(e) => updateWaypoint(index, 'z', Number(e.target.value))}
              className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
            />
            
            <input 
              type="text" 
              placeholder="Desc (e.g. Scan zone)" 
              value={wp.description}
              onChange={(e) => updateWaypoint(index, 'description', e.target.value)}
              className="flex-1 px-2 py-1 bg-slate-950 border border-slate-700 rounded text-xs font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
            />

            <button 
              type="button" 
              onClick={() => removeWaypoint(index)}
              className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {waypoints.length === 0 && (
          <div className="text-center p-4 border border-dashed border-slate-700 rounded-lg text-slate-500 text-xs font-mono">
            No waypoints defined. Add coordinates to define spatial path.
          </div>
        )}
      </div>
    </div>
  );
};
