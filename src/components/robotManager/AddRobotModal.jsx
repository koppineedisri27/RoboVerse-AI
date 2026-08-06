import React, { useState } from 'react';
import { X, Bot, Loader2, ChevronDown } from 'lucide-react';
import { registerRobot } from '../../services/robotService';

const ROBOT_TYPES = [
  'Robotic Arm',
  'Mobile Robot',
  'Drone',
  'Humanoid Robot',
  'Custom Robot',
  'Elephant Trunk Robot',
];

const PROTOCOLS = ['ROS2 / WebSocket', 'MQTT', 'TCP/IP', 'HTTP REST', 'OPC-UA', 'CAN Bus'];
const ROS_VERSIONS = ['ROS2 Jazzy (LTS)', 'ROS2 Iron', 'ROS2 Humble (LTS)', 'ROS1 Noetic'];

const INITIAL_FORM = {
  robotName: '',
  robotType: ROBOT_TYPES[0],
  manufacturer: '',
  protocol: PROTOCOLS[0],
  ipAddress: '',
  rosVersion: ROS_VERSIONS[0],
  status: 'Offline',
  battery: '100%',
  sensors: 'LiDAR, IMU, RGB-D Camera',
};

export const AddRobotModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.robotName.trim()) {
      setError('Robot Name is required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await registerRobot(form);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError('Failed to register robot: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl glass-panel rounded-2xl border border-cyan-500/30 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40">
              <Bot className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">Register New Robot</h2>
              <p className="text-[11px] font-mono text-slate-400">Add robot to Firestore fleet registry</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Accent Line */}
        <div className="h-0.5 bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Robot Name */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Robot Name *
              </label>
              <input
                type="text"
                name="robotName"
                value={form.robotName}
                onChange={handleChange}
                placeholder="e.g., ROBO-X1 / TITAN-02"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            {/* Manufacturer */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Manufacturer
              </label>
              <input
                type="text"
                name="manufacturer"
                value={form.manufacturer}
                onChange={handleChange}
                placeholder="e.g., Boston Dynamics, Unitree"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            {/* Robot Type */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Robot Type
              </label>
              <div className="relative">
                <select
                  name="robotType"
                  value={form.robotType}
                  onChange={handleChange}
                  className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer"
                >
                  {ROBOT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Communication Protocol */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Communication Protocol
              </label>
              <div className="relative">
                <select
                  name="protocol"
                  value={form.protocol}
                  onChange={handleChange}
                  className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer"
                >
                  {PROTOCOLS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* IP Address */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                IP Address
              </label>
              <input
                type="text"
                name="ipAddress"
                value={form.ipAddress}
                onChange={handleChange}
                placeholder="e.g., 192.168.1.101"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            {/* ROS2 Version */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                ROS2 Version
              </label>
              <div className="relative">
                <select
                  name="rosVersion"
                  value={form.rosVersion}
                  onChange={handleChange}
                  className="w-full appearance-none px-3.5 py-2.5 pr-8 rounded-xl text-sm font-sans text-slate-100 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400 cursor-pointer"
                >
                  {ROS_VERSIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Sensors */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-[11px] font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Sensors
              </label>
              <input
                type="text"
                name="sensors"
                value={form.sensors}
                onChange={handleChange}
                placeholder="e.g., LiDAR, IMU, RGB-D Camera, GPS"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 glass-input focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-700 bg-slate-900/50 text-slate-300 font-mono text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 p-[1px] font-mono text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-cyan-500/40 disabled:opacity-70 cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  REGISTERING...
                </span>
              ) : (
                'REGISTER ROBOT'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
