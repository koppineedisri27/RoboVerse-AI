import React, { useState } from 'react';
import { Cloud, UploadCloud, RefreshCw, Cpu, Server, ShieldCheck, Database, Radio } from 'lucide-react';
import { cloudPlatform } from '../../cloud/CloudPlatform';

export function CloudDashboard() {
  const [otaStatus, setOtaStatus] = useState('Idle');
  const [syncLoading, setSyncLoading] = useState(false);
  const [targetVersion, setTargetVersion] = useState('2.4.0-patch1');
  const [selectedModel, setSelectedModel] = useState('YOLOv11-TensorRT-v3');

  const handleOTA = async () => {
    setOtaStatus('Transmitting Firmware Package...');
    await cloudPlatform.deployOTAUpdate('ALL_ROBOTS', targetVersion);
    setOtaStatus(`Firmware v${targetVersion} Deployed Successfully!`);
    setTimeout(() => setOtaStatus('Idle'), 4000);
  };

  const handleSync = async () => {
    setSyncLoading(true);
    await cloudPlatform.triggerCloudBackup();
    setTimeout(() => setSyncLoading(false), 1500);
  };

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center gap-3">
            <Cloud className="w-8 h-8 text-cyan-400" /> RoboVerse Cloud & Remote Operations
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Over-The-Air (OTA) firmware updates, remote telemetry streaming & AI model edge deployment
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSync}
            disabled={syncLoading}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-xl font-mono text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncLoading ? 'animate-spin' : ''}`} />
            {syncLoading ? 'Syncing...' : 'Sync Cloud Backup'}
          </button>
        </div>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* OTA Firmware Update Card */}
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="font-mono font-bold text-sm text-cyan-300 flex items-center gap-2 border-b border-slate-800 pb-2">
            <UploadCloud className="w-4 h-4 text-cyan-400" /> OTA Firmware Deployment
          </h3>
          <p className="text-xs text-slate-400">
            Push signed binary firmware packages to ESP32, Jetson & ROS2 microcontrollers.
          </p>

          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">Firmware Release Tag:</label>
            <input
              type="text"
              value={targetVersion}
              onChange={(e) => setTargetVersion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300"
            />
          </div>

          <button
            onClick={handleOTA}
            className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-mono font-bold shadow-lg shadow-cyan-900/40"
          >
            Broadcast OTA Update
          </button>

          {otaStatus !== 'Idle' && (
            <div className="text-xs font-mono text-emerald-400 text-center animate-pulse">
              {otaStatus}
            </div>
          )}
        </div>

        {/* AI Model Deployment Card */}
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="font-mono font-bold text-sm text-purple-300 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Cpu className="w-4 h-4 text-purple-400" /> Cloud AI Model Push
          </h3>
          <p className="text-xs text-slate-400">
            Deploy cloud-trained TensorRT & ONNX neural networks to robot vision nodes.
          </p>

          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-300">Target Model Weight:</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-purple-300"
            >
              <option value="YOLOv11-TensorRT-v3">YOLOv11 (TensorRT FP16)</option>
              <option value="MediaPipe-Pose3D">MediaPipe Pose 3D Model</option>
              <option value="DepthAnything-V2">DepthAnything V2 Monocular</option>
            </select>
          </div>

          <button
            onClick={async () => {
              await cloudPlatform.deployAIModel('ALL_FLEET', selectedModel);
              alert(`AI Model '${selectedModel}' deployed to fleet inference engines.`);
            }}
            className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-mono font-bold shadow-lg shadow-purple-900/40"
          >
            Deploy AI Weights
          </button>
        </div>

        {/* Cloud Status Card */}
        <div className="glass-panel p-5 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="font-mono font-bold text-sm text-emerald-300 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Server className="w-4 h-4 text-emerald-400" /> Global Cloud Connection
          </h3>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Cloud Provider:</span>
              <span className="text-cyan-300 font-bold">{cloudPlatform.cloudRegion}</span>
            </div>
            <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Encrypted Tunnel:</span>
              <span className="text-emerald-400 font-bold">TLS 1.3 Active</span>
            </div>
            <div className="flex justify-between p-2 bg-slate-950 rounded-lg">
              <span className="text-slate-400">Last Telemetry Backup:</span>
              <span className="text-slate-300">{new Date(cloudPlatform.lastSync).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
