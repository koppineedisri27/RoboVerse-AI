import React, { useState, useEffect } from 'react';
import { Route, Plus, RefreshCw, Loader2, Play, CheckCircle, XCircle, Clock } from 'lucide-react';
import { fetchMissions, MISSION_STATUS } from '../../services/missionService';
import { MissionBuilder } from './MissionBuilder';
import { MissionQueue } from './MissionQueue';
import { MissionHistory } from './MissionHistory';
import { MissionDetails } from './MissionDetails';

const StatCard = ({ label, value, icon: Icon, colorClass }) => (
  <div className="glass-panel p-4 rounded-2xl border border-cyan-500/20 shadow-xl flex items-center gap-4">
    <div className={`p-3 rounded-xl border ${colorClass}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-2xl font-bold font-mono text-slate-100">{value}</p>
      <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">{label}</p>
    </div>
  </div>
);

export const MissionDashboard = () => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [selectedMission, setSelectedMission] = useState(null);

  const loadMissions = async () => {
    setLoading(true);
    const data = await fetchMissions();
    setMissions(data);
    setLoading(false);
  };

  useEffect(() => {
    loadMissions();
  }, []);

  const running = missions.filter(m => m.status === MISSION_STATUS.RUNNING);
  const queued = missions.filter(m => m.status === MISSION_STATUS.QUEUED || m.status === MISSION_STATUS.PAUSED);
  const completed = missions.filter(m => m.status === MISSION_STATUS.COMPLETED);
  const failed = missions.filter(m => m.status === MISSION_STATUS.FAILED || m.status === MISSION_STATUS.EMERGENCY_STOP);
  const total = missions.length;
  const successRate = total > 0 ? Math.round((completed.length / total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-mono text-slate-100 flex items-center gap-3">
            <Route className="w-7 h-7 text-cyan-400" />
            Mission Control
          </h2>
          <p className="text-sm font-sans text-slate-400 mt-1">Plan, queue and monitor autonomous robot missions.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadMissions}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-700 bg-slate-900/50 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setShowBuilder(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-sm font-semibold hover:bg-cyan-500/20 transition-colors"
          >
            <Plus className="w-4 h-4" /> NEW MISSION
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Running" value={running.length} icon={Play} colorClass="bg-emerald-500/10 border-emerald-500/30 text-emerald-400" />
        <StatCard label="In Queue" value={queued.length} icon={Clock} colorClass="bg-amber-500/10 border-amber-500/30 text-amber-400" />
        <StatCard label="Completed" value={completed.length} icon={CheckCircle} colorClass="bg-blue-500/10 border-blue-500/30 text-blue-400" />
        <StatCard label="Success Rate" value={`${successRate}%`} icon={XCircle} colorClass="bg-purple-500/10 border-purple-500/30 text-purple-400" />
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-cyan-400">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="font-mono text-sm">Loading Mission Data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Running Missions */}
          <div className="lg:col-span-2 space-y-4">
            <p className="text-[11px] font-mono text-slate-500 uppercase tracking-widest">Active Missions</p>
            {running.length === 0 ? (
              <div className="glass-panel p-8 rounded-2xl border border-dashed border-slate-700 text-center text-slate-500 text-xs font-mono">
                No missions currently running.
              </div>
            ) : (
              running.map(m => (
                <div key={m.id}
                  onClick={() => setSelectedMission(m)}
                  className="glass-panel p-4 rounded-2xl border border-emerald-500/30 hover:border-emerald-400/60 cursor-pointer transition-all group shadow-xl"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <h3 className="text-sm font-bold font-mono text-slate-100 group-hover:text-emerald-300 transition-colors">{m.missionName}</h3>
                      </div>
                      <p className="text-[11px] font-mono text-cyan-400/70 mt-1">{m.missionType} · Priority: {m.priority}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      LIVE
                    </span>
                  </div>
                </div>
              ))
            )}

            {/* History Table */}
            <div className="mt-4">
              <MissionHistory missions={missions} />
            </div>
          </div>

          {/* Queue Sidebar */}
          <div className="lg:col-span-1 h-full min-h-64">
            <MissionQueue missions={missions} refresh={loadMissions} />
          </div>
        </div>
      )}

      {/* Modals */}
      {showBuilder && (
        <MissionBuilder
          onClose={() => setShowBuilder(false)}
          onSuccess={loadMissions}
        />
      )}
      {selectedMission && (
        <MissionDetails
          mission={selectedMission}
          onClose={() => setSelectedMission(null)}
          onRefresh={loadMissions}
        />
      )}
    </div>
  );
};
