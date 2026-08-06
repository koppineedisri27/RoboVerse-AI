import React, { useState, useEffect } from 'react';
import { Bot, Sliders, Shield, Cpu, Activity, Gauge, Zap, Crosshair, Sparkles } from 'lucide-react';
import { ElephantTrunkPlugin } from '../../ros2/plugins/ElephantTrunkPlugin';

export function ElephantTrunkControl({ robotId = 'elephant-trunk-01', namespace = '/elephant1' }) {
  // Tendon control states for 3 flexible sections
  const [tendons, setTendons] = useState({
    section1: { length: 120, tension: 15 },
    section2: { length: 110, tension: 12 },
    section3: { length: 95, tension: 18 },
  });

  // Soft Gripper mode: pinch | wrap | adaptive
  const [gripperMode, setGripperMode] = useState('wrap');
  const [gripperPressure, setGripperPressure] = useState(45); // kPa
  const [fragileMode, setFragileMode] = useState(true);

  // Hardware Board: ESP32 | Jetson | ROS2 Driver
  const [hardwareBoard, setHardwareBoard] = useState('ESP32');
  const [trajectory, setTrajectory] = useState('idle');

  // Sensor telemetry
  const [force, setForce] = useState({ x: 0.12, y: 0.05, z: 2.4 }); // N
  const [pressure, setPressure] = useState(38.5); // kPa
  const [imu, setImu] = useState({ roll: 1.2, pitch: -0.8, yaw: 45.0 });

  // Safety Overload Status
  const isOverTension = tendons.section1.tension > 40 || tendons.section2.tension > 40 || tendons.section3.tension > 40;

  const handleTendonChange = (section, field, value) => {
    setTendons(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: Number(value) }
    }));
  };

  const handleExecuteTrajectory = (type) => {
    setTrajectory(type);
    setTimeout(() => setTrajectory('idle'), 4000);
  };

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 text-slate-100 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Bot className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-mono text-cyan-300 flex items-center gap-2">
              Elephant Trunk Continuum Robot
              <span className="text-xs bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
                {hardwareBoard} Enabled
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              ID: {robotId} | Namespace: {namespace} | Tendon-Driven Soft Robotics
            </p>
          </div>
        </div>

        {/* Board selector & Safety Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <select
              value={hardwareBoard}
              onChange={(e) => setHardwareBoard(e.target.value)}
              className="bg-transparent text-slate-200 outline-none cursor-pointer"
            >
              <option value="ESP32" className="bg-slate-900">ESP32 Continuum Board</option>
              <option value="Jetson" className="bg-slate-900">NVIDIA Jetson Orin Nano</option>
              <option value="ROS2" className="bg-slate-900">ROS2 Hardware Driver</option>
            </select>
          </div>

          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold ${
            isOverTension ? 'bg-red-950/80 border-red-500 text-red-400 animate-pulse' : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
          }`}>
            <Shield className="w-4 h-4" />
            {isOverTension ? 'OVER-TENSION WARNING' : 'SAFETY NORMAL'}
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Tendon Actuation Controls */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-mono font-bold text-cyan-400 flex items-center gap-2">
            <Sliders className="w-4 h-4" /> Tendon Length & Tension
          </h3>

          {['section1', 'section2', 'section3'].map((sec, idx) => (
            <div key={sec} className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-300">
                <span className="font-semibold text-cyan-300">Section {idx + 1} Continuum Joint</span>
                <span>{tendons[sec].length} mm / {tendons[sec].tension} N</span>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 flex justify-between">
                  <span>Tendon Pull Length</span>
                  <span>{tendons[sec].length}mm</span>
                </label>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={tendons[sec].length}
                  onChange={(e) => handleTendonChange(sec, 'length', e.target.value)}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-400 flex justify-between">
                  <span>Tendon Tension Force</span>
                  <span>{tendons[sec].tension}N</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={tendons[sec].tension}
                  onChange={(e) => handleTendonChange(sec, 'tension', e.target.value)}
                  className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Column 2: Soft Gripper & Grasping Modes */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-mono font-bold text-purple-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Soft Gripper & Adaptive Grasp
          </h3>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'pinch', label: 'Pinch Grasp' },
              { id: 'wrap', label: 'Enveloping Wrap' },
              { id: 'adaptive', label: 'Adaptive Flex' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setGripperMode(m.id)}
                className={`py-2 px-3 text-xs font-mono rounded-lg border transition-all ${
                  gripperMode === m.id
                    ? 'bg-purple-950/80 border-purple-500 text-purple-300 shadow-md shadow-purple-900/30'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>Pneumatic/Tendon Pressure</span>
              <span className="text-purple-400 font-bold">{gripperPressure} kPa</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={gripperPressure}
              onChange={(e) => setGripperPressure(Number(e.target.value))}
              className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div>
              <div className="text-xs font-mono font-semibold text-slate-200">Fragile Object Handling</div>
              <div className="text-[11px] text-slate-400">Limits max gripping force for delicate items</div>
            </div>
            <button
              onClick={() => setFragileMode(!fragileMode)}
              className={`w-11 h-6 rounded-full transition-colors relative ${fragileMode ? 'bg-emerald-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${fragileMode ? 'right-1' : 'left-1'}`} />
            </button>
          </div>

          {/* Trajectory buttons */}
          <div className="space-y-2 pt-2">
            <div className="text-xs font-mono text-slate-400">Automated Trajectories:</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleExecuteTrajectory('Spiral Grasp')}
                className="py-2 text-xs font-mono bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-800 text-cyan-300 rounded-lg transition-all"
              >
                Spiral Wrap Trajectory
              </button>
              <button
                onClick={() => handleExecuteTrajectory('Obstacle Avoidance Bend')}
                className="py-2 text-xs font-mono bg-blue-950/60 hover:bg-blue-900 border border-blue-800 text-blue-300 rounded-lg transition-all"
              >
                Obstacle Avoidance Curve
              </button>
            </div>
            {trajectory !== 'idle' && (
              <div className="text-xs font-mono text-amber-400 animate-pulse text-center">
                Executing Trajectory: {trajectory}...
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Live Sensor Telemetry (Force, Pressure, IMU) */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-2">
            <Activity className="w-4 h-4" /> Real-time Sensor Telemetry
          </h3>

          <div className="space-y-3">
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <div className="text-xs font-mono text-slate-400 mb-1 flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" /> End-Effector 3D Wrench Force (N)
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">Fx: {force.x}</div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">Fy: {force.y}</div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800 text-emerald-400 font-bold">Fz: {force.z}</div>
              </div>
            </div>

            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <div className="text-xs font-mono text-slate-400 mb-1">Tactile Pressure Array</div>
              <div className="flex justify-between items-center text-xs font-mono">
                <span>Avg Tip Contact Pressure:</span>
                <span className="text-cyan-400 font-bold">{pressure} kPa</span>
              </div>
            </div>

            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <div className="text-xs font-mono text-slate-400 mb-1">Embedded IMU Orientation</div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono text-slate-300">
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">R: {imu.roll}°</div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">P: {imu.pitch}°</div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">Y: {imu.yaw}°</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
