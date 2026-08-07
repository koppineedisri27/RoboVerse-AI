import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Database, 
  Activity, 
  Radio, 
  Bot, 
  Wifi, 
  Route, 
  CheckCircle2, 
  Plus, 
  Loader2 
} from 'lucide-react';
import { db } from '../../firebase';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { RobotStatusCard } from './RobotStatusCard';
import { MetricCardsGrid } from './MetricCardsGrid';
import { QuickActions } from './QuickActions';
import { RecentTasksTable } from './RecentTasksTable';
import { NotificationPanel } from './NotificationPanel';

export const DashboardHome = () => {
  const [robots, setRobots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Default fallback robots if Firestore collection is initially empty
  const defaultRobots = [
    { id: 'robot-1', robotName: 'ROBO-X1 (Spot Quadruped)', robotType: 'MobileRobot', status: 'Online', battery: '94%', connection: '5G SA', operatingMode: 'Autonomous Navigation', lastActivity: 'Just now' },
    { id: 'robot-2', robotName: 'TITAN-02 (UR5 Arm)', robotType: 'RoboticArm', status: 'Online', battery: '100%', connection: 'Ethernet', operatingMode: 'Precision Assembly', lastActivity: 'Just now' },
    { id: 'robot-3', robotName: 'ELEPHANT-03 (Continuum Soft Robot)', robotType: 'ElephantTrunkRobot', status: 'Online', battery: '98%', connection: 'CAN Bus', operatingMode: 'Soft Manipulation', lastActivity: '2s ago' },
    { id: 'robot-4', robotName: 'ARES-04 (TurtleBot3 AMR)', robotType: 'MobileRobot', status: 'Online', battery: '88%', connection: 'Wi-Fi 6E', operatingMode: 'Docked Patrol', lastActivity: '5s ago' },
  ];

  useEffect(() => {
    // Real-time listener for Firestore "robots" collection
    const unsubscribe = onSnapshot(
      collection(db, 'robots'),
      (snapshot) => {
        const fetchedRobots = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setRobots(fetchedRobots.length > 0 ? fetchedRobots : defaultRobots);
        setLoading(false);
      },
      (error) => {
        console.warn("Firestore subscription note (using fallback fleet data):", error);
        setRobots(defaultRobots);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSeedRobot = async () => {
    try {
      await addDoc(collection(db, 'robots'), {
        robotName: `NEO-${Math.floor(100 + Math.random() * 900)} (Rover)`,
        robotType: 'Mobile AMR',
        status: 'Online',
        battery: `${Math.floor(60 + Math.random() * 40)}%`,
        connection: '5G SA',
        operatingMode: 'Autonomous Patrol',
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.error("Error seeding robot into Firestore:", e);
    }
  };

  const systemOverview = [
    { title: 'AI Engine Status', status: 'Online', color: 'text-emerald-400', badge: 'bg-emerald-500/20 border-emerald-500/40', icon: Cpu },
    { title: 'Firebase Connection', status: 'Active', color: 'text-cyan-400', badge: 'bg-cyan-500/20 border-cyan-500/40', icon: Database },
    { title: 'Simulation Engine', status: 'Ready', color: 'text-purple-400', badge: 'bg-purple-500/20 border-purple-500/40', icon: Activity },
    { title: 'Hardware Bridge', status: 'Standby', color: 'text-amber-400', badge: 'bg-amber-500/20 border-amber-500/40', icon: Radio },
  ];

  const robotStats = [
    { title: 'Total Robots', value: robots.length, sub: 'Registered Fleet', icon: Bot, color: 'text-cyan-400' },
    { title: 'Connected Robots', value: robots.filter(r => r.status === 'Online').length, sub: 'Active Teleop Stream', icon: Wifi, color: 'text-emerald-400' },
    { title: 'Active Missions', value: '8', sub: 'Autonomous Waypoints', icon: Route, color: 'text-purple-400' },
    { title: 'Sensor Status', value: '100% OK', sub: 'LiDAR / Depth / IMU', icon: CheckCircle2, color: 'text-blue-400' },
  ];

  return (
    <div className="space-y-6">
      {/* 1. System Overview & Robot Statistics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Overview */}
        <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              System Overview
            </h3>
            <span className="text-[10px] font-mono text-cyan-400">ISMS NODE #01</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {systemOverview.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <span className="text-xs font-mono text-slate-300">{item.title}</span>
                  </div>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${item.badge}`}>
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Robot Statistics */}
        <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Bot className="w-4 h-4 text-purple-400" />
              Fleet Statistics
            </h3>
            <span className="text-[10px] font-mono text-purple-400">TELEMETRY AGGREGATOR</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {robotStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">{stat.title}</span>
                    <p className="text-lg font-bold font-mono text-slate-100 mt-0.5">{stat.value}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Real-Time Robot Status Panel from Firestore */}
      <div className="glass-panel rounded-2xl p-5 border border-cyan-500/20 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-mono font-bold text-slate-100 uppercase tracking-wider">
              Connected Robot Status (Firestore Collection: <span className="text-cyan-400">robots</span>)
            </h3>
          </div>
          <button
            onClick={handleSeedRobot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-semibold hover:bg-cyan-500/30 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Robot to Firestore</span>
          </button>
        </div>

        {loading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-cyan-400 font-mono text-xs">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Syncing Firestore Collection...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {robots.map((robot) => (
              <RobotStatusCard key={robot.id} robot={robot} />
            ))}
          </div>
        )}
      </div>

      {/* 3. System Metrics Grid */}
      <MetricCardsGrid />

      {/* 4. Quick Command Actions */}
      <QuickActions />

      {/* 5. Notifications and Executed Tasks Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTasksTable />
        </div>
        <div className="lg:col-span-1">
          <NotificationPanel />
        </div>
      </div>
    </div>
  );
};
