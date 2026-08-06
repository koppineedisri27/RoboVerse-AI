import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  Battery, 
  Wifi, 
  Cpu, 
  ArrowLeft, 
  Activity, 
  Server,
  Loader2,
  Trash2
} from 'lucide-react';
import { getRobotById, deleteRobot } from '../../services/robotService';
import { RobotControlPanel } from './RobotControlPanel';
import { ElephantTrunkControl } from './ElephantTrunkControl';

export const RobotDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [robot, setRobot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetchRobot = async () => {
      try {
        const data = await getRobotById(id);
        if (data) {
          setRobot(data);
        } else {
          setError('Robot not found.');
        }
      } catch (err) {
        setError('Failed to fetch robot details.');
      } finally {
        setLoading(false);
      }
    };
    fetchRobot();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${robot?.robotName}?`)) return;
    setDeleteLoading(true);
    try {
      await deleteRobot(id);
      navigate('/robots');
    } catch (err) {
      setError('Failed to delete robot.');
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4 text-cyan-400 font-mono text-sm">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span>Fetching Telemetry Data...</span>
      </div>
    );
  }

  if (error || !robot) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4 text-rose-400 font-mono text-sm">
        <span>{error}</span>
        <button onClick={() => navigate('/robots')} className="text-cyan-400 hover:underline">
          Return to Fleet
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/robots')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold font-mono text-slate-100 flex items-center gap-2">
              <Bot className="w-6 h-6 text-cyan-400" />
              {robot.robotName}
            </h2>
            <p className="text-xs font-mono text-cyan-400/80 uppercase tracking-widest mt-1">
              {robot.robotType} | {robot.protocol}
            </p>
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleteLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono font-semibold hover:bg-rose-500/20 transition-colors disabled:opacity-50"
        >
          {deleteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          Remove Robot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Info & Telemetry */}
        <div className="lg:col-span-2 space-y-6">
          {/* Specifications */}
          <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
            <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <Server className="w-4 h-4 text-purple-400" />
              Hardware Specifications
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block">Manufacturer</span>
                <span className="text-sm font-sans text-slate-200">{robot.manufacturer || 'Unknown'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block">ROS2 Version</span>
                <span className="text-sm font-sans text-slate-200">{robot.rosVersion || 'Not Specified'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block">IP Address</span>
                <span className="text-sm font-mono text-cyan-300">{robot.ipAddress || '192.168.x.x'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block">ID</span>
                <span className="text-sm font-mono text-slate-400">{robot.id}</span>
              </div>
            </div>
          </div>

          {/* Telemetry Stream */}
          <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
             <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <Activity className="w-4 h-4 text-emerald-400" />
              Live Telemetry
            </h3>
             <div className="grid grid-cols-2 gap-4">
               <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                 <Battery className="w-5 h-5 text-green-400" />
                 <div>
                   <span className="text-[10px] font-mono text-slate-500 block">Battery Level</span>
                   <span className="text-sm font-bold font-mono text-slate-200">{robot.battery || 'N/A'}</span>
                 </div>
               </div>
               <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                 <Wifi className="w-5 h-5 text-blue-400" />
                 <div>
                   <span className="text-[10px] font-mono text-slate-500 block">Connection</span>
                   <span className="text-sm font-bold font-mono text-slate-200">{robot.status}</span>
                 </div>
               </div>
               <div className="col-span-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                 <span className="text-[10px] font-mono text-slate-500 block mb-1">Sensors Array</span>
                 <span className="text-xs font-mono text-cyan-300">{robot.sensors || 'None registered'}</span>
               </div>
             </div>
          </div>
        </div>

        {/* Right Column: Control Panel */}
        <div className="lg:col-span-1">
          <RobotControlPanel 
            robot={robot} 
            onStatusChange={(status) => setRobot(prev => ({ ...prev, status }))}
          />
        </div>
      </div>

      {/* Special Elephant Trunk Continuum Control Section */}
      {(robot.robotType?.toLowerCase().includes('trunk') || robot.robotType?.toLowerCase().includes('elephant')) && (
        <div className="mt-8">
          <ElephantTrunkControl robotId={robot.id} namespace={`/${robot.robotName?.toLowerCase().replace(/\s+/g, '_')}`} />
        </div>
      )}
    </div>
  );
};
