import React, { useState, useEffect } from 'react';
import { Terminal, Code, Cpu, Package, Play, Layers, Search, FileText } from 'lucide-react';
import { ROSConnectionManager } from '../../ros2/ROSConnectionManager';

export function DevToolsDashboard() {
  const [activeTab, setActiveTab] = useState('console');
  const [logs, setLogs] = useState([
    { id: 1, type: 'INFO', msg: '[ROSBridgeClient] WebSocket connected on ws://localhost:9090', ts: '10:45:01' },
    { id: 2, type: 'DEBUG', msg: '[TopicManager] Subscribed -> /odom (nav_msgs/msg/Odometry)', ts: '10:45:02' },
    { id: 3, type: 'INFO', msg: '[PluginSystem] Plugin loaded: elephant-trunk (Elephant Trunk Robot)', ts: '10:45:03' },
    { id: 4, type: 'WARN', msg: '[DiagnosticsManager] High latency detected on simulated link: 12ms', ts: '10:45:10' },
  ]);

  const [plugins, setPlugins] = useState([]);
  const [emulatorStatus, setEmulatorStatus] = useState('Idle');

  useEffect(() => {
    const manager = ROSConnectionManager.getInstance();
    setPlugins(manager.pluginSystem.listPlugins());
  }, []);

  const handleEmulateRobot = () => {
    setEmulatorStatus('Emulating Simulated Robot (200Hz Mock Telemetry Stream)...');
    setTimeout(() => setEmulatorStatus('Robot Emulator Active - IP: 127.0.0.1:9090'), 1500);
  };

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 flex items-center gap-3">
            <Terminal className="w-8 h-8 text-cyan-400" /> RoboVerse Developer Tools & Emulator
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Debug Console, Log Viewer, Plugin Manager, SDK Explorer & Robot Emulator
          </p>
        </div>

        <button
          onClick={handleEmulateRobot}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white rounded-xl font-mono text-xs font-bold shadow-lg shadow-purple-900/40 cursor-pointer"
        >
          <Play className="w-4 h-4" /> Start Robot Emulator
        </button>
      </div>

      {emulatorStatus !== 'Idle' && (
        <div className="p-3 bg-purple-950/80 border border-purple-500 rounded-xl text-xs font-mono text-purple-300 text-center animate-pulse">
          {emulatorStatus}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 border-b border-slate-800 pb-2">
        {[
          { id: 'console', label: 'Debug Console & Logs', icon: Terminal },
          { id: 'plugins', label: 'Plugin & SDK Manager', icon: Package },
          { id: 'api', label: 'API Explorer', icon: Code },
        ].map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Console Tab */}
      {activeTab === 'console' && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono text-xs space-y-2">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2 text-slate-400">
            <span>Terminal Output Stream</span>
            <span>4 Log Entries</span>
          </div>

          <div className="space-y-1.5 max-h-96 overflow-y-auto pt-2">
            {logs.map(l => (
              <div key={l.id} className="flex items-start gap-2">
                <span className="text-slate-500">[{l.ts}]</span>
                <span className={`font-bold ${l.type === 'WARN' ? 'text-amber-400' : l.type === 'DEBUG' ? 'text-purple-400' : 'text-cyan-400'}`}>
                  [{l.type}]
                </span>
                <span className="text-slate-200">{l.msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plugins Tab */}
      {activeTab === 'plugins' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plugins.map(p => (
            <div key={p.id} className="glass-panel p-4 rounded-xl border border-cyan-500/20 space-y-2">
              <div className="flex justify-between items-start">
                <h3 className="font-mono font-bold text-sm text-cyan-300">{p.displayName}</h3>
                <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800 font-mono">
                  {p.robotType}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">Plugin ID: {p.id}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {p.capabilities?.map(c => (
                  <span key={c} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded border border-slate-800">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* API Explorer */}
      {activeTab === 'api' && (
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-3 font-mono text-xs">
          <h3 className="font-bold text-cyan-300">RoboVerse Extension SDK API Explorer</h3>
          <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-300 overflow-x-auto">
{`import { RobotPluginSDK } from 'roboverse-sdk';

const myCustomRobotPlugin = RobotPluginSDK.createPlugin({
  id: 'custom-rover',
  displayName: 'Martian Autonomous Rover',
  robotType: 'CustomRobot',
  capabilities: ['Navigation', 'LiDAR', 'SolarCharge'],
  topics: [
    { topic: '/cmd_vel', type: 'geometry_msgs/msg/Twist', direction: 'pub' },
    { topic: '/odom', type: 'nav_msgs/msg/Odometry', direction: 'sub' }
  ]
});`}
          </pre>
        </div>
      )}
    </div>
  );
}
