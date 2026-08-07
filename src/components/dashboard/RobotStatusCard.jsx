import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Battery, Cpu, Activity, Wifi, ShieldAlert } from 'lucide-react';

export const RobotStatusCard = ({ robot }) => {
  const navigate = useNavigate();

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'online':
      case 'connected':
      case 'active':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'standby':
      case 'idle':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'offline':
      case 'disconnected':
      default:
        return 'bg-rose-500/20 text-rose-400 border-rose-500/40';
    }
  };

  const handleClick = () => {
    if (robot?.id) {
      navigate(`/robots/${robot.id}`);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className="p-4 rounded-xl glass-panel border border-cyan-500/20 hover:border-cyan-400/80 hover:shadow-cyan-500/20 transition-all duration-200 shadow-lg space-y-3 cursor-pointer group hover:-translate-y-1"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-100">{robot.robotName || robot.name}</h4>
            <span className="text-[10px] font-mono text-slate-400">{robot.robotType || 'Quadruped'}</span>
          </div>
        </div>

        <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${getStatusBadge(robot.status)} font-semibold`}>
          {robot.status || 'Offline'}
        </span>
      </div>

      {/* Attributes */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Battery className="w-3.5 h-3.5 text-cyan-400" />
            Battery
          </span>
          <span className="text-slate-100 font-bold">{robot.battery || '100%'}</span>
        </div>

        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-purple-400" />
            Signal
          </span>
          <span className="text-slate-100 font-bold">{robot.connection || '5G SA'}</span>
        </div>
      </div>

      {/* Operating Mode & Last Activity */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <div>
          <span>Mode: </span>
          <span className="text-cyan-300 font-semibold">{robot.operatingMode || 'Autonomous'}</span>
        </div>
        <div>
          <span className="text-slate-500">Updated: </span>
          <span>{robot.lastActivity || 'Just now'}</span>
        </div>
      </div>
    </div>
  );
};
