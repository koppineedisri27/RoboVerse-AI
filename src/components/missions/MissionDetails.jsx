import React from 'react';
import { MapPin, Play, Pause, CheckCircle2, XCircle, AlertTriangle, Trash2, Bot } from 'lucide-react';
import { updateMissionStatus, deleteMission, MISSION_STATUS } from '../../services/missionService';
import { MissionTimeline } from './MissionTimeline';

export const MissionDetails = ({ mission, onClose, onRefresh }) => {
  if (!mission) return null;

  const handleStatusChange = async (status) => {
    await updateMissionStatus(mission.id, status);
    onRefresh();
    if (status === MISSION_STATUS.COMPLETED || status === MISSION_STATUS.FAILED) onClose();
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this mission permanently?')) return;
    await deleteMission(mission.id);
    onRefresh();
    onClose();
  };

  const priorityColor = {
    'Low': 'text-slate-400 border-slate-700',
    'Normal': 'text-blue-400 border-blue-500/50',
    'High': 'text-amber-400 border-amber-500/50',
    'Critical': 'text-rose-400 border-rose-500/50',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl glass-panel rounded-2xl border border-cyan-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div>
            <h2 className="text-lg font-bold font-mono text-slate-100">{mission.missionName}</h2>
            <p className="text-[11px] font-mono text-cyan-400/70 uppercase tracking-widest mt-0.5">
              {mission.missionType}
            </p>
          </div>
          <div className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${priorityColor[mission.priority]}`}>
            {mission.priority}
          </div>
        </div>
        <div className="h-0.5 bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500 shrink-0" />

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Timeline */}
          <div className="bg-slate-900/50 rounded-xl border border-slate-800 px-6 pb-8 pt-4">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-4">Execution State</p>
            <MissionTimeline status={mission.status} />
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-500 block">Robot ID</span>
              <div className="flex items-center gap-1.5 mt-1">
                <Bot className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-xs font-mono text-cyan-300">{mission.assignedRobot || 'N/A'}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-500 block">Execution Mode</span>
              <span className="text-xs font-mono text-slate-200">{mission.executionRules?.executionMode || 'immediate'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-500 block">On Failure</span>
              <span className="text-xs font-mono text-slate-200">{mission.executionRules?.onFailure || 'abort'}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-500 block">Waypoints</span>
              <span className="text-xs font-mono text-slate-200">{mission.waypoints?.length || 0} defined</span>
            </div>
          </div>

          {/* Waypoints */}
          {mission.waypoints?.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Waypoint Path</p>
              <div className="space-y-2">
                {mission.waypoints.map((wp, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                      <MapPin className="w-3 h-3 text-cyan-400" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">X:{wp.x} Y:{wp.y} Z:{wp.z}</span>
                    <span className="text-[10px] font-mono text-slate-500 ml-auto">{wp.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex flex-wrap gap-2 justify-between">
            <div className="flex gap-2">
              {mission.status === MISSION_STATUS.QUEUED && (
                <button onClick={() => handleStatusChange(MISSION_STATUS.RUNNING)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-colors">
                  <Play className="w-3.5 h-3.5" /> RUN
                </button>
              )}
              {mission.status === MISSION_STATUS.RUNNING && (
                <>
                  <button onClick={() => handleStatusChange(MISSION_STATUS.PAUSED)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-semibold hover:bg-amber-500/20 transition-colors">
                    <Pause className="w-3.5 h-3.5" /> PAUSE
                  </button>
                  <button onClick={() => handleStatusChange(MISSION_STATUS.COMPLETED)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-colors">
                    <CheckCircle2 className="w-3.5 h-3.5" /> COMPLETE
                  </button>
                  <button onClick={() => handleStatusChange(MISSION_STATUS.EMERGENCY_STOP)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/20 border border-rose-500/50 text-rose-400 text-xs font-mono font-bold hover:bg-rose-600/30 transition-colors">
                    <AlertTriangle className="w-3.5 h-3.5" /> E-STOP
                  </button>
                </>
              )}
              {mission.status === MISSION_STATUS.PAUSED && (
                <button onClick={() => handleStatusChange(MISSION_STATUS.RUNNING)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-colors">
                  <Play className="w-3.5 h-3.5" /> RESUME
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={handleDelete} className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/50 text-slate-300 text-xs font-mono hover:bg-slate-800 transition-colors">
                CLOSE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
