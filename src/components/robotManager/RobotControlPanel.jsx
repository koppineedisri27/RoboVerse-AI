import React, { useState } from 'react';
import {
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Square,
  Play,
  Pause,
  AlertOctagon,
  Wifi,
  WifiOff,
  Loader2,
} from 'lucide-react';
import { sendCommand, connectRobot, disconnectRobot } from '../../services/robotService';

export const RobotControlPanel = ({ robot, onStatusChange }) => {
  const [actionLoading, setActionLoading] = useState('');

  const isOnline = robot?.status === 'Online';

  const runCommand = async (cmd) => {
    if (!robot?.id) return;
    setActionLoading(cmd);
    await sendCommand(robot.id, cmd);
    setActionLoading('');
  };

  const handleConnect = async () => {
    if (!robot?.id) return;
    setActionLoading('CONNECT');
    await connectRobot(robot.id);
    setActionLoading('');
    if (onStatusChange) onStatusChange('Online');
  };

  const handleDisconnect = async () => {
    if (!robot?.id) return;
    setActionLoading('DISCONNECT');
    await disconnectRobot(robot.id);
    setActionLoading('');
    if (onStatusChange) onStatusChange('Offline');
  };

  const MovementBtn = ({ cmd, icon: Icon, label, colorClass = 'hover:bg-cyan-500/20 hover:border-cyan-400/60 hover:text-cyan-300' }) => (
    <button
      onClick={() => runCommand(cmd)}
      disabled={!isOnline || !!actionLoading}
      className={`flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 text-[11px] font-mono font-semibold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${colorClass}`}
      title={cmd}
    >
      {actionLoading === cmd
        ? <Loader2 className="w-5 h-5 animate-spin" />
        : <Icon className="w-5 h-5" />
      }
      {label}
    </button>
  );

  return (
    <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">
          Universal Control Panel
        </h3>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
          <span className={`text-xs font-mono font-semibold ${isOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
            {robot?.status || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Connection Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleConnect}
          disabled={isOnline || !!actionLoading}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {actionLoading === 'CONNECT' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
          CONNECT
        </button>
        <button
          onClick={handleDisconnect}
          disabled={!isOnline || !!actionLoading}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-300 text-xs font-mono font-semibold hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {actionLoading === 'DISCONNECT' ? <Loader2 className="w-4 h-4 animate-spin" /> : <WifiOff className="w-4 h-4" />}
          DISCONNECT
        </button>
      </div>

      {/* Movement Controls */}
      <div className="space-y-2">
        <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Movement Controls</p>
        <div className="grid grid-cols-3 gap-2">
          <div />
          <MovementBtn cmd="FORWARD" icon={ChevronUp} label="FWD" />
          <div />

          <MovementBtn cmd="LEFT" icon={RotateCcw} label="LEFT" />
          <MovementBtn
            cmd="STOP"
            icon={Square}
            label="STOP"
            colorClass="hover:bg-amber-500/20 hover:border-amber-400/60 hover:text-amber-300"
          />
          <MovementBtn
            cmd="RIGHT"
            icon={({ className }) => <RotateCcw className={`${className} scale-x-[-1]`} />}
            label="RIGHT"
          />

          <div />
          <MovementBtn cmd="BACKWARD" icon={ChevronDown} label="BWD" />
          <div />
        </div>
      </div>

      {/* Action Controls */}
      <div className="space-y-2">
        <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Action Controls</p>
        <div className="grid grid-cols-3 gap-2">
          <MovementBtn
            cmd="START"
            icon={Play}
            label="START"
            colorClass="hover:bg-emerald-500/20 hover:border-emerald-400/60 hover:text-emerald-300"
          />
          <MovementBtn
            cmd="PAUSE"
            icon={Pause}
            label="PAUSE"
            colorClass="hover:bg-amber-500/20 hover:border-amber-400/60 hover:text-amber-300"
          />
          <button
            onClick={() => runCommand('E_STOP')}
            disabled={!!actionLoading}
            className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-xl border border-rose-500/60 bg-rose-600/20 text-rose-200 text-[11px] font-mono font-bold transition-all active:scale-95 hover:bg-rose-600/40 shadow-lg shadow-rose-600/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            title="Emergency Stop"
          >
            {actionLoading === 'E_STOP'
              ? <Loader2 className="w-5 h-5 animate-spin" />
              : <AlertOctagon className="w-5 h-5" />
            }
            E-STOP
          </button>
        </div>
      </div>

      {!isOnline && (
        <p className="text-center text-[11px] font-mono text-slate-500 border border-slate-800 rounded-xl py-2">
          Connect robot to enable controls
        </p>
      )}
    </div>
  );
};
