import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Bot, Plus, Search, Loader2, SignalHigh, Server, Battery } from 'lucide-react';
import { getAllRobots } from '../../services/robotService';
import { AddRobotModal } from './AddRobotModal';
import { RobotDetail } from './RobotDetail';

const RobotList = () => {
  const navigate = useNavigate();
  const [robots, setRobots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchRobots = async () => {
    setLoading(true);
    try {
      const data = await getAllRobots();
      setRobots(data);
    } catch (error) {
      console.error("Error fetching robots:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRobots();
  }, []);

  const filteredRobots = robots.filter(r => 
    r.robotName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.robotType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-mono text-slate-100 flex items-center gap-3">
            <Bot className="w-7 h-7 text-cyan-400" />
            Fleet Manager
          </h2>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Manage your autonomous robots and connect to ROS2 bridges.
          </p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search fleet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm font-sans text-slate-100 placeholder-slate-500 bg-slate-900/50 border border-slate-700 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all"
            />
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-sm font-semibold hover:bg-cyan-500/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Robot</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-cyan-400">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p className="font-mono text-sm">Scanning Network...</p>
        </div>
      ) : filteredRobots.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500 border border-dashed border-slate-700 rounded-2xl bg-slate-900/30">
          <Bot className="w-12 h-12 opacity-50" />
          <p className="font-sans text-sm">No robots found in fleet registry.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRobots.map(robot => (
            <div 
              key={robot.id} 
              onClick={() => navigate(`/robots/${robot.id}`)}
              className="glass-panel p-5 rounded-2xl border border-cyan-500/20 hover:border-cyan-400/60 transition-all cursor-pointer group hover:-translate-y-1 shadow-xl hover:shadow-cyan-500/10"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold font-mono text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {robot.robotName}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                    {robot.robotType}
                  </p>
                </div>
                <div className={`p-1.5 rounded-lg border ${robot.status === 'Online' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800/50 border-slate-700 text-slate-500'}`}>
                  {robot.status === 'Online' ? <SignalHigh className="w-4 h-4" /> : <Server className="w-4 h-4" />}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 block mb-1">Status</span>
                  <span className={`text-xs font-mono font-semibold ${robot.status === 'Online' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {robot.status}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] font-mono text-slate-500 block mb-1">Battery</span>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400">
                    <Battery className="w-3.5 h-3.5" />
                    {robot.battery}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isAddModalOpen && (
        <AddRobotModal 
          onClose={() => setIsAddModalOpen(false)} 
          onSuccess={fetchRobots} 
        />
      )}
    </div>
  );
};

export const RobotManager = () => {
  return (
    <Routes>
      <Route index element={<RobotList />} />
      <Route path=":id" element={<RobotDetail />} />
    </Routes>
  );
};
