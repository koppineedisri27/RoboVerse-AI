import React from 'react';
import { Clock, Calendar, CheckSquare } from 'lucide-react';

export const TaskScheduler = ({ config, onChange }) => {
  const handleChange = (field, value) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
        <Clock className="w-4 h-4 text-purple-400" />
        <h3 className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider">
          Execution Rules
        </h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Execution Mode */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            Execution Mode
          </label>
          <select
            value={config.executionMode || 'immediate'}
            onChange={(e) => handleChange('executionMode', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-700 text-xs font-mono text-slate-300 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 cursor-pointer"
          >
            <option value="immediate">Immediate</option>
            <option value="scheduled">Scheduled Time</option>
            <option value="continuous">Continuous Loop</option>
          </select>
        </div>

        {/* Start Time (if scheduled) */}
        {config.executionMode === 'scheduled' && (
          <div className="space-y-1.5">
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              Scheduled Start
            </label>
            <input
              type="datetime-local"
              value={config.scheduledTime || ''}
              onChange={(e) => handleChange('scheduledTime', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-700 text-xs font-sans text-slate-300 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50"
            />
          </div>
        )}

        {/* Retry Policy */}
        <div className="space-y-1.5">
          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
            On Failure
          </label>
          <select
            value={config.onFailure || 'abort'}
            onChange={(e) => handleChange('onFailure', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-700 text-xs font-mono text-slate-300 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 cursor-pointer"
          >
            <option value="abort">Abort Mission</option>
            <option value="retry_once">Retry Once</option>
            <option value="retry_until_success">Retry Until Success</option>
            <option value="skip_waypoint">Skip Failed Waypoint</option>
          </select>
        </div>
      </div>
    </div>
  );
};
