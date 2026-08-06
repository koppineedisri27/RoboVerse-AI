import React from 'react';
import { Play, Pause, XCircle, ArrowUp, ArrowDown } from 'lucide-react';
import { updateMissionStatus, MISSION_STATUS } from '../../services/missionService';

export const MissionQueue = ({ missions, refresh }) => {
  const queuedMissions = missions.filter(m => m.status === MISSION_STATUS.QUEUED || m.status === MISSION_STATUS.PAUSED);

  const handleAction = async (id, status) => {
    await updateMissionStatus(id, status);
    refresh();
  };

  return (
    <div className="glass-panel rounded-2xl border border-cyan-500/20 shadow-xl overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 bg-slate-900/50">
        <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
          Execution Queue
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {queuedMissions.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-500 text-xs font-mono">
            Queue is empty.
          </div>
        ) : (
          queuedMissions.map((mission) => (
            <div key={mission.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/30 transition-colors group">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-sm font-bold font-sans text-slate-200">{mission.missionName}</h4>
                  <p className="text-[10px] font-mono text-cyan-500/70">{mission.missionType}</p>
                </div>
                <div className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${mission.priority === 'Critical' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                  {mission.priority}
                </div>
              </div>
              
              <div className="flex justify-between items-end mt-4">
                <span className="text-[10px] font-mono text-amber-500/80 uppercase">
                  {mission.status}
                </span>
                
                <div className="flex gap-2">
                  {mission.status === MISSION_STATUS.PAUSED ? (
                    <button onClick={() => handleAction(mission.id, MISSION_STATUS.RUNNING)} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors" title="Resume">
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button onClick={() => handleAction(mission.id, MISSION_STATUS.RUNNING)} className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors" title="Start">
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => handleAction(mission.id, MISSION_STATUS.FAILED)} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors" title="Cancel">
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
