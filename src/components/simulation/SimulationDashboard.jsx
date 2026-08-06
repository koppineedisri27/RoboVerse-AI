import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Box, Globe, Cpu, Sliders } from 'lucide-react';
import { SimulationEngine } from '../../simulation/SimulationEngine';
import { EnvironmentManager } from '../../simulation/EnvironmentManager';

export function SimulationDashboard() {
  const [engine] = useState(() => new SimulationEngine());
  const [envManager] = useState(() => new EnvironmentManager());

  const [simStatus, setSimStatus] = useState(engine.getStatus());
  const [environments] = useState(() => envManager.listPresets());
  const [selectedEnv, setSelectedEnv] = useState('factory');

  const toggleRun = () => {
    if (simStatus.running) {
      engine.pause();
    } else {
      engine.start();
    }
    setSimStatus(engine.getStatus());
  };

  const handleReset = () => {
    engine.reset();
    setSimStatus(engine.getStatus());
  };

  const handleStep = () => {
    engine.step();
    setSimStatus(engine.getStatus());
  };

  const handleEnvChange = (envId) => {
    setSelectedEnv(envId);
    engine.loadEnvironment(envId);
    setSimStatus(engine.getStatus());
  };

  return (
    <div className="p-6 bg-slate-950 text-white min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
            Simulation Control Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Physics-based multi-robot simulation, environment presets & synthetic sensor generation
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleRun}
            className={`px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 transition-all ${
              simStatus.running ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {simStatus.running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {simStatus.running ? 'Pause Sim' : 'Start Sim'}
          </button>

          <button
            onClick={handleStep}
            disabled={simStatus.running}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-semibold rounded-lg flex items-center gap-1 border border-slate-700"
          >
            Step
          </button>

          <button
            onClick={handleReset}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold rounded-lg flex items-center gap-1 border border-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">SIMULATION TIME</div>
          <div className="text-2xl font-bold text-cyan-400">{simStatus.simTime.toFixed(2)}s</div>
          <div className="text-xs text-slate-500 mt-1">Steps: {simStatus.stepCount}</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">ACTIVE ENVIRONMENT</div>
          <div className="text-xl font-bold text-indigo-400 capitalize">{simStatus.environment}</div>
          <div className="text-xs text-slate-500 mt-1">Preset Loaded</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">SIMULATED ROBOTS</div>
          <div className="text-2xl font-bold text-emerald-400">{simStatus.robotCount}</div>
          <div className="text-xs text-slate-500 mt-1">Active Instances</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-semibold mb-1">PHYSICS TIME SCALE</div>
          <div className="text-2xl font-bold text-amber-400">{simStatus.timeScale}x</div>
          <div className="text-xs text-slate-500 mt-1">Real-time Ratio</div>
        </div>
      </div>

      {/* Environment Selector */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold mb-4 text-slate-200 flex items-center gap-2">
          <Globe className="w-5 h-5 text-cyan-400" /> Select Environment Preset
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {environments.map(env => (
            <button
              key={env.id}
              onClick={() => handleEnvChange(env.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedEnv === env.id
                  ? 'border-cyan-400 bg-cyan-950/30'
                  : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
              }`}
            >
              <div className="font-bold text-cyan-300 mb-1">{env.name}</div>
              <div className="text-xs text-slate-400 line-clamp-2">{env.description}</div>
              <div className="text-[10px] text-slate-500 mt-3 uppercase font-mono">{env.category}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
