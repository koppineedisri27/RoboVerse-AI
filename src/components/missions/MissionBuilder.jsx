import React, { useState, useEffect } from 'react';
import { Route, Save, Play, X, Loader2, ChevronDown } from 'lucide-react';
import { createMission, MISSION_TYPES, MISSION_PRIORITY } from '../../services/missionService';
import { getAllRobots } from '../../services/robotService';
import { WaypointEditor } from './WaypointEditor';
import { TaskScheduler } from './TaskScheduler';

const INITIAL_FORM = {
  missionName: '',
  missionType: MISSION_TYPES[0],
  assignedRobot: '',
  priority: MISSION_PRIORITY[1], // Normal
  waypoints: [],
  executionRules: {
    executionMode: 'immediate',
    onFailure: 'abort'
  }
};

export const MissionBuilder = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [robots, setRobots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRobots = async () => {
      const fleet = await getAllRobots();
      setRobots(fleet);
      if (fleet.length > 0) {
        setForm(prev => ({ ...prev, assignedRobot: fleet[0].id }));
      }
    };
    fetchRobots();
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveDraft = () => {
    // Save to local storage or draft collection in Firestore
    console.log('Saved draft:', form);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.missionName.trim()) {
      setError('Mission Name is required.');
      return;
    }
    if (!form.assignedRobot) {
      setError('A robot must be assigned.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    const result = await createMission(form);
    setLoading(false);
    
    if (result.success) {
      if (onSuccess) onSuccess();
      onClose();
    } else {
      setError('Failed to create mission: ' + result.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl glass-panel rounded-2xl border border-cyan-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40">
              <Route className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">Mission Builder</h2>
              <p className="text-[11px] font-mono text-slate-400">Configure parameters for autonomous execution</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Accent */}
        <div className="h-0.5 w-full bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500 shrink-0" />

        {/* Form Body */}
        <form id="mission-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">Mission Name *</label>
              <input
                type="text" name="missionName" value={form.missionName} onChange={handleChange}
                placeholder="e.g., Warehouse Sector B Patrol"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 bg-slate-900/50 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">Mission Type</label>
              <div className="relative">
                <select name="missionType" value={form.missionType} onChange={handleChange} className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 bg-slate-900/50 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer">
                  {MISSION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">Assign Robot</label>
              <div className="relative">
                <select name="assignedRobot" value={form.assignedRobot} onChange={handleChange} className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 bg-slate-900/50 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer">
                  {robots.map(r => <option key={r.id} value={r.id}>{r.robotName} ({r.robotType})</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">Priority</label>
              <div className="relative">
                <select name="priority" value={form.priority} onChange={handleChange} className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 bg-slate-900/50 border border-slate-700 focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer">
                  {MISSION_PRIORITY.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-800 w-full" />
          
          <WaypointEditor 
            waypoints={form.waypoints} 
            onChange={(wps) => setForm(prev => ({ ...prev, waypoints: wps }))} 
          />

          <div className="h-px bg-slate-800 w-full" />
          
          <TaskScheduler 
            config={form.executionRules}
            onChange={(rules) => setForm(prev => ({ ...prev, executionRules: rules }))}
          />
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 shrink-0 flex gap-3 justify-end">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-slate-900/50 text-slate-300 text-xs font-mono font-semibold hover:bg-slate-800 transition-colors"
          >
            <Save className="w-4 h-4" /> SAVE DRAFT
          </button>
          <button
            form="mission-form"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-mono font-semibold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            QUEUE MISSION
          </button>
        </div>
      </div>
    </div>
  );
};
