import React, { useState, useEffect } from 'react';
import { Network, Wifi, WifiOff, Cpu, Thermometer, Battery, Activity, AlertTriangle, Loader2, RefreshCw, ShieldAlert } from 'lucide-react';
import { getAllRobots } from '../../services/robotService';
import { communicationManager } from '../../communication/CommunicationManager';

const ADAPTER_COLORS = {
  SimulationAdapter:  'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
  ROS2Adapter:        'bg-purple-500/10 border-purple-500/30 text-purple-400',
  ESP32Adapter:       'bg-amber-500/10 border-amber-500/30 text-amber-400',
  JetsonAdapter:      'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  RaspberryPiAdapter: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
  MQTTAdapter:        'bg-orange-500/10 border-orange-500/30 text-orange-400',
  WebSocketAdapter:   'bg-blue-500/10 border-blue-500/30 text-blue-400',
  RESTAdapter:        'bg-slate-500/10 border-slate-500/30 text-slate-400',
};

const RobotConnectionCard = ({ robot, health, onConnect, onDisconnect, onEStop, connecting }) => {
  const isConnected = health?.connected;
  const adapterType = health?.adapterType || 'SimulationAdapter';

  return (
    <div className={`glass-panel p-5 rounded-2xl border transition-all shadow-xl ${isConnected ? 'border-emerald-500/30' : 'border-slate-700'}`}>
      {/* Card Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-bold font-mono text-slate-100">{robot.robotName}</h3>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase tracking-widest">{robot.robotType}</p>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-1 rounded-lg border ${isConnected ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
          {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isConnected ? 'CONNECTED' : 'OFFLINE'}
        </div>
      </div>

      {/* Adapter Badge */}
      <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-mono mb-4 ${ADAPTER_COLORS[adapterType] || ADAPTER_COLORS.SimulationAdapter}`}>
        <Network className="w-3 h-3" />
        {adapterType.replace('Adapter', '')}
      </div>

      {/* Telemetry */}
      {isConnected && health?.telemetry && (
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <Battery className="w-3.5 h-3.5 text-green-400 mx-auto mb-1" />
            <span className="text-[10px] font-mono text-slate-300">{health.telemetry.battery || 'N/A'}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-1" />
            <span className="text-[10px] font-mono text-slate-300">{health.telemetry.cpu || 'N/A'}</span>
          </div>
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <Thermometer className="w-3.5 h-3.5 text-amber-400 mx-auto mb-1" />
            <span className="text-[10px] font-mono text-slate-300">{health.telemetry.temperature || 'N/A'}</span>
          </div>
        </div>
      )}

      {/* Latency */}
      {isConnected && (
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mb-4">
          <Activity className="w-3 h-3 text-emerald-400" />
          <span>Latency: <span className="text-emerald-400 font-semibold">{health?.latency || 0}ms</span></span>
          <span className="ml-auto">Errors: <span className="text-rose-400">{health?.errors?.length || 0}</span></span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {!isConnected ? (
          <button
            onClick={() => onConnect(robot)}
            disabled={connecting === robot.id}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
          >
            {connecting === robot.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wifi className="w-3.5 h-3.5" />}
            CONNECT
          </button>
        ) : (
          <>
            <button
              onClick={() => onDisconnect(robot.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-300 text-xs font-mono font-semibold hover:bg-slate-800 transition-colors"
            >
              <WifiOff className="w-3.5 h-3.5" /> DISCONNECT
            </button>
            <button
              onClick={() => onEStop(robot.id)}
              className="p-2 rounded-xl bg-rose-600/20 border border-rose-500/50 text-rose-400 hover:bg-rose-600/30 transition-colors"
              title="Emergency Stop"
            >
              <ShieldAlert className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const CommunicationCenter = () => {
  const [robots, setRobots] = useState([]);
  const [health, setHealth] = useState({});
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(null);

  useEffect(() => {
    const loadRobots = async () => {
      setLoading(true);
      const fleet = await getAllRobots();
      setRobots(fleet);
      setLoading(false);
    };
    loadRobots();

    const unsubHealth = communicationManager.onHealthUpdate((statuses) => {
      const map = {};
      statuses.forEach(s => { map[s.robotId] = s; });
      setHealth(map);
    });

    return () => { unsubHealth(); };
  }, []);

  const handleConnect = async (robot) => {
    setConnecting(robot.id);
    await communicationManager.connectRobot(robot);
    setConnecting(null);
  };

  const handleDisconnect = async (robotId) => {
    await communicationManager.disconnectRobot(robotId);
    setHealth(prev => {
      const updated = { ...prev };
      delete updated[robotId];
      return updated;
    });
  };

  const handleEStop = async (robotId) => {
    await communicationManager.emergencyStop(robotId);
  };

  const handleEStopAll = async () => {
    await communicationManager.emergencyStopAll();
  };

  const connectedCount = Object.values(health).filter(h => h.connected).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-mono text-slate-100 flex items-center gap-3">
            <Network className="w-7 h-7 text-cyan-400" />
            Communication Center
          </h2>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Universal robot communication layer — adapters, telemetry, and health monitoring.
          </p>
        </div>
        <button
          onClick={handleEStopAll}
          disabled={connectedCount === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600/20 border border-rose-500/50 text-rose-400 font-mono text-sm font-bold hover:bg-rose-600/30 transition-colors disabled:opacity-40 shadow-lg shadow-rose-600/10"
        >
          <AlertTriangle className="w-4 h-4" /> E-STOP ALL ({connectedCount})
        </button>
      </div>

      {/* Stats Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Robots in Fleet', value: robots.length, icon: Network, color: 'text-cyan-400' },
          { label: 'Connected', value: connectedCount, icon: Wifi, color: 'text-emerald-400' },
          { label: 'Offline', value: robots.length - connectedCount, icon: WifiOff, color: 'text-rose-400' },
          { label: 'Avg Latency', value: `${connectedCount > 0 ? Math.round(Object.values(health).reduce((acc, h) => acc + (h.latency || 0), 0) / connectedCount) : 0}ms`, icon: Activity, color: 'text-amber-400' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-panel p-4 rounded-2xl border border-cyan-500/20 shadow-xl flex items-center gap-3">
            <Icon className={`w-5 h-5 ${color}`} />
            <div>
              <p className={`text-xl font-bold font-mono ${color}`}>{value}</p>
              <p className="text-[11px] font-mono text-slate-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Robot Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20 gap-4 text-cyan-400">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="font-mono text-sm">Scanning Fleet Registry...</span>
        </div>
      ) : robots.length === 0 ? (
        <div className="flex items-center justify-center py-20 border border-dashed border-slate-700 rounded-2xl text-slate-500 font-mono text-sm">
          No robots registered. Add robots in the Robot Manager first.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {robots.map(robot => (
            <RobotConnectionCard
              key={robot.id}
              robot={robot}
              health={health[robot.id]}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onEStop={handleEStop}
              connecting={connecting}
            />
          ))}
        </div>
      )}
    </div>
  );
};
