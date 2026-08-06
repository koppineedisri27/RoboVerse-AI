import React from 'react';
import { MISSION_STATUS } from '../../services/missionService';
import { CheckCircle2, Circle, Clock, PlayCircle, AlertTriangle, XCircle, PauseCircle } from 'lucide-react';

export const MissionTimeline = ({ status }) => {
  const steps = [
    { label: 'Pending', id: MISSION_STATUS.PENDING, icon: Clock },
    { label: 'Queued', id: MISSION_STATUS.QUEUED, icon: Circle },
    { label: 'Running', id: MISSION_STATUS.RUNNING, icon: PlayCircle },
    { label: 'Finished', id: [MISSION_STATUS.COMPLETED, MISSION_STATUS.FAILED, MISSION_STATUS.EMERGENCY_STOP], icon: CheckCircle2 }
  ];

  const getStepStatus = (stepIndex) => {
    const currentIndex = steps.findIndex(s => Array.isArray(s.id) ? s.id.includes(status) : s.id === status);
    if (currentIndex === -1) return 'future'; // Unknown status fallback
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) {
      if (status === MISSION_STATUS.FAILED || status === MISSION_STATUS.EMERGENCY_STOP) return 'failed';
      if (status === MISSION_STATUS.PAUSED) return 'paused';
      return 'active';
    }
    return 'future';
  };

  const getIconColor = (stepStatus) => {
    switch (stepStatus) {
      case 'completed': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/50';
      case 'active': return 'text-cyan-400 bg-cyan-500/20 border-cyan-400 animate-pulse';
      case 'paused': return 'text-amber-400 bg-amber-500/20 border-amber-400';
      case 'failed': return 'text-rose-500 bg-rose-500/10 border-rose-500/50';
      default: return 'text-slate-600 bg-slate-900 border-slate-700';
    }
  };

  const getFinalIcon = () => {
    if (status === MISSION_STATUS.FAILED) return XCircle;
    if (status === MISSION_STATUS.EMERGENCY_STOP) return AlertTriangle;
    return CheckCircle2;
  };

  return (
    <div className="flex items-center w-full max-w-2xl mx-auto py-4">
      {steps.map((step, index) => {
        const stepStatus = getStepStatus(index);
        const Icon = index === 3 ? getFinalIcon() : step.icon;
        
        return (
          <React.Fragment key={index}>
            {/* Step Node */}
            <div className="relative flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center z-10 transition-colors ${getIconColor(stepStatus)}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className={`absolute top-10 text-[10px] font-mono font-semibold uppercase tracking-wider whitespace-nowrap ${stepStatus === 'active' || stepStatus === 'failed' ? 'text-slate-100' : 'text-slate-500'}`}>
                {step.label}
              </span>
            </div>
            
            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 transition-colors ${stepStatus === 'completed' ? 'bg-emerald-500/50' : 'bg-slate-800'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
