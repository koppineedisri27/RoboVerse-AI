import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MarketplaceManager } from '../../marketplace/MarketplaceManager';
import { registerRobot } from '../../services/robotService';
import { ShoppingBag, Bot, Camera, Wrench, Globe, Search, Filter, CheckCircle2 } from 'lucide-react';

export function RobotMarketplace() {
  const navigate = useNavigate();
  const [manager] = useState(() => new MarketplaceManager());
  const [activeTab, setActiveTab] = useState('robots');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedItems, setAddedItems] = useState({});

  const summary = manager.getSummary();

  const robots = manager.robots.search(searchQuery);
  const sensors = manager.sensors.search(searchQuery);
  const effectors = manager.effectors.search(searchQuery);
  const environments = manager.environments.search(searchQuery);

  const handleAddRobot = async (r) => {
    try {
      const newId = await registerRobot({
        robotName: `${r.name}`,
        robotType: r.type || 'CustomRobot',
        protocol: 'ROS2 Bridge',
        rosVersion: 'ROS2 Humble',
        ipAddress: `192.168.1.${Math.floor(100 + Math.random() * 150)}`,
        status: 'Online',
        battery: '100%',
        capabilities: r.capabilities || ['Navigation'],
        sensors: r.defaultSensors?.join(', ') || 'Camera, LiDAR',
      });
      setAddedItems(prev => ({ ...prev, [r.id]: true }));
      setTimeout(() => {
        navigate(`/robots/${newId}`);
      }, 500);
    } catch (err) {
      console.error("Deploy error:", err);
    }
  };

  return (
    <div className="p-6 bg-slate-950 text-white min-h-screen">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-slate-800 pb-4 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-cyan-400" /> Robot Marketplace
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Isaac Sim style asset store — Industrial arms, mobile platforms, sensors, end-effectors & environment presets
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 mb-6">
        {[
          { id: 'robots', label: `Robots (${robots.length})`, icon: Bot },
          { id: 'sensors', label: `Sensors (${sensors.length})`, icon: Camera },
          { id: 'effectors', label: `End-Effectors (${effectors.length})`, icon: Wrench },
          { id: 'environments', label: `Environments (${environments.length})`, icon: Globe },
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

      {/* Content Grid */}
      {activeTab === 'robots' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {robots.map(r => (
            <div key={r.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-3xl">{r.thumbnail}</span>
                  <span className="text-[10px] bg-slate-800 text-cyan-400 px-2 py-0.5 rounded font-mono border border-slate-700">
                    {r.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{r.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{r.description}</p>
              </div>

              <button 
                onClick={() => handleAddRobot(r)}
                className={`w-full py-2 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  addedItems[r.id]
                    ? 'bg-emerald-600 text-white'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                }`}
              >
                {addedItems[r.id] ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Added to Fleet!
                  </>
                ) : (
                  'Deploy to Fleet & Open'
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'sensors' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sensors.map(s => (
            <div key={s.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-3xl">{s.thumbnail}</span>
                  <span className="text-[10px] bg-slate-800 text-indigo-400 px-2 py-0.5 rounded font-mono border border-slate-700">
                    {s.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{s.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{s.description}</p>
              </div>

              <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs rounded-lg transition-colors">
                Attach Sensor
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'effectors' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {effectors.map(e => (
            <div key={e.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-3xl">{e.thumbnail}</span>
                  <span className="text-[10px] bg-slate-800 text-emerald-400 px-2 py-0.5 rounded font-mono border border-slate-700">
                    {e.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{e.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{e.description}</p>
              </div>

              <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs rounded-lg transition-colors">
                Attach End-Effector
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'environments' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {environments.map(env => (
            <div key={env.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-cyan-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-cyan-400 uppercase font-mono">{env.category}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{env.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{env.description}</p>
              </div>

              <button className="w-full py-2 bg-purple-600 hover:bg-purple-500 font-semibold text-xs rounded-lg transition-colors">
                Load Environment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
