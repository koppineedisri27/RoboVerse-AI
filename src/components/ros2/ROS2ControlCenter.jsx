import React, { useState, useEffect } from 'react';
import { useROS2 } from './ROS2Context';
import { Activity, Shield, Cpu, Layers, Radio, Terminal, AlertTriangle } from 'lucide-react';
import { ROS2DiagnosticsPanel } from './ROS2DiagnosticsPanel';
import { RosDistro } from '../../constants/rosDistro';

export default function ROS2ControlCenter() {
  const { manager, status } = useROS2();
  const [robots, setRobots] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDistro, setSelectedDistro] = useState(status.distro || RosDistro.HUMBLE);

  useEffect(() => {
    const updateRobots = () => {
      setRobots(manager.registry.listRobots());
    };
    updateRobots();
    const unsubAdded = manager.registry.on('robotAdded', updateRobots);
    const unsubRemoved = manager.registry.on('robotRemoved', updateRobots);
    const unsubUpdated = manager.registry.on('robotUpdated', updateRobots);

    return () => {
      unsubAdded();
      unsubRemoved();
      unsubUpdated();
    };
  }, [manager]);

  const handleConnect = async () => {
    if (status.connectionState === 'Connected') {
      manager.disconnect();
    } else {
      await manager.connect();
    }
  };

  const handleDistroChange = (e) => {
    const newDistro = e.target.value;
    setSelectedDistro(newDistro);
    if (manager.versionResolver) {
      manager.versionResolver.distro = newDistro;
    }
  };

  return (
    <div className="p-6 text-white min-h-screen bg-slate-950/80 backdrop-blur-md">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            ROS2 Control Center & Bridge
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Production-ready ROS2 hardware bridge, Digital Twin synchronizer & Multi-robot control framework
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* Distro Dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700">
            <span className="text-xs text-slate-400 font-medium">Distro:</span>
            <select
              value={selectedDistro}
              onChange={handleDistroChange}
              className="bg-transparent text-xs text-cyan-400 font-semibold border-none outline-none cursor-pointer"
            >
              <option value={RosDistro.HUMBLE} className="bg-slate-900 text-slate-200">ROS 2 Humble</option>
              <option value={RosDistro.IRON} className="bg-slate-900 text-slate-200">ROS 2 Iron</option>
              <option value={RosDistro.JAZZY} className="bg-slate-900 text-slate-200">ROS 2 Jazzy</option>
              <option value={RosDistro.ROLLING} className="bg-slate-900 text-slate-200">ROS 2 Rolling</option>
            </select>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700">
            <span className={`w-2.5 h-2.5 rounded-full ${status.connectionState === 'Connected' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            <span className="text-xs font-semibold uppercase text-slate-300">{status.connectionState}</span>
          </div>

          <button
            onClick={handleConnect}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all shadow-lg ${
              status.connectionState === 'Connected'
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/30'
            }`}
          >
            {status.connectionState === 'Connected' ? 'Disconnect Bridge' : 'Connect Bridge'}
          </button>

          <button
            onClick={() => manager.emergencyStopAll()}
            className="px-4 py-2 text-sm font-bold bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-lg shadow-lg shadow-red-950/50 flex items-center gap-2 border border-red-500/40"
          >
            <AlertTriangle className="w-4 h-4" />
            E-STOP ALL
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 mb-6">
        {[
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'robots', label: `Fleet (${robots.length})`, icon: Layers },
          { id: 'topics', label: 'Topics & Services', icon: Radio },
          { id: 'diagnostics', label: 'Diagnostics & Security', icon: Shield },
          { id: 'performance', label: 'Performance', icon: Cpu },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-cyan-400 text-cyan-400 bg-cyan-950/30'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Bridge Latency</h3>
            <div className="text-2xl font-bold text-cyan-400">{status.performance?.latency || 0} ms</div>
            <p className="text-xs text-slate-500 mt-1">Real-time WebSocket heartbeat</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Active Plugins</h3>
            <div className="text-2xl font-bold text-blue-400">{status.pluginCount} Loaded</div>
            <p className="text-xs text-slate-500 mt-1">Modular Robot Plugin SDK active</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">FPS / Telemetry Rate</h3>
            <div className="text-2xl font-bold text-emerald-400">
              {status.performance?.fps || 60} FPS / {status.performance?.telemetryRate || 0} Hz
            </div>
            <p className="text-xs text-slate-500 mt-1">Non-blocking UI execution</p>
          </div>
        </div>
      )}

      {activeTab === 'robots' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {robots.length === 0 ? (
            <div className="col-span-2 text-center p-8 bg-slate-900/40 rounded-xl border border-slate-800 text-slate-500">
              No registered robots in fleet. Add robots via Robot Manager.
            </div>
          ) : (
            robots.map(r => (
              <div key={r.robotId} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <div className="font-bold text-lg text-white">{r.robotId}</div>
                  <div className="text-xs text-cyan-400 font-mono">{r.namespace}</div>
                  <div className="flex gap-1 mt-2">
                    {r.capabilities.map(cap => (
                      <span key={cap} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2 py-1 bg-emerald-950 text-emerald-400 rounded border border-emerald-800">
                    {r.type}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'topics' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" /> Active Subscriptions
          </h3>
          <div className="text-xs font-mono text-slate-400 space-y-2">
            <div>/odom [nav_msgs/msg/Odometry]</div>
            <div>/tf [tf2_msgs/msg/TFMessage]</div>
            <div>/joint_states [sensor_msgs/msg/JointState]</div>
            <div>/battery_state [sensor_msgs/msg/BatteryState]</div>
          </div>
        </div>
      )}

      {activeTab === 'diagnostics' && (
        <ROS2DiagnosticsPanel />
      )}

      {activeTab === 'performance' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Memory & Performance Metrics</h3>
          <div className="text-xs text-slate-400 font-mono space-y-1">
            <div>Memory Usage: {status.performance?.memory || 0} MB</div>
            <div>Render Time: {status.performance?.renderTime || 0} ms</div>
          </div>
        </div>
      )}
    </div>
  );
}

