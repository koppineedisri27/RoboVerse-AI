import React from 'react';
import { History, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { MISSION_STATUS } from '../../services/missionService';

const StatusIcon = ({ status }) => {
  if (status === MISSION_STATUS.COMPLETED) return <CheckCircle className="w-4 h-4 text-emerald-400" />;
  if (status === MISSION_STATUS.FAILED) return <XCircle className="w-4 h-4 text-rose-400" />;
  if (status === MISSION_STATUS.EMERGENCY_STOP) return <AlertTriangle className="w-4 h-4 text-amber-400" />;
  return null;
};

const formatDate = (ts) => {
  if (!ts) return 'N/A';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString();
};

export const MissionHistory = ({ missions }) => {
  const history = missions.filter(m =>
    [MISSION_STATUS.COMPLETED, MISSION_STATUS.FAILED, MISSION_STATUS.EMERGENCY_STOP].includes(m.status)
  );

  return (
    <div className="glass-panel rounded-2xl border border-cyan-500/20 shadow-xl overflow-hidden">
      <div className="flex items-center gap-2 p-4 border-b border-slate-800 bg-slate-900/50">
        <History className="w-4 h-4 text-cyan-400" />
        <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
          Mission History
        </h3>
        <span className="ml-auto text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
          {history.length} RECORDS
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-widest">
              <th className="text-left px-4 py-2">Mission</th>
              <th className="text-left px-4 py-2">Type</th>
              <th className="text-left px-4 py-2">Priority</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-left px-4 py-2">Completed At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {history.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center text-slate-500 py-8">
                  No historical records.
                </td>
              </tr>
            ) : (
              history.map((mission) => (
                <tr key={mission.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="px-4 py-3 text-slate-200 font-bold">{mission.missionName}</td>
                  <td className="px-4 py-3 text-cyan-400/70">{mission.missionType}</td>
                  <td className="px-4 py-3 text-slate-400">{mission.priority}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <StatusIcon status={mission.status} />
                      <span className={
                        mission.status === MISSION_STATUS.COMPLETED ? 'text-emerald-400' :
                        mission.status === MISSION_STATUS.FAILED ? 'text-rose-400' : 'text-amber-400'
                      }>
                        {mission.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(mission.completedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
