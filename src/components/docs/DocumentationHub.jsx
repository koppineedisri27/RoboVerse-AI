import React, { useState } from 'react';
import { BookOpen, FileText, Layers, Code, Server, Bot, Cpu } from 'lucide-react';

export function DocumentationHub() {
  const [activeDoc, setActiveDoc] = useState('arch');

  return (
    <div className="p-6 text-white min-h-screen space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-cyan-500/20 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-cyan-400" /> RoboVerse Platform Documentation Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            System Architecture, ROS2 API References, Plugin SDK Guide & Deployment Instructions
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="space-y-2">
          {[
            { id: 'arch', label: '1. Architecture Overview', icon: Layers },
            { id: 'api', label: '2. ROS2 API Docs', icon: Code },
            { id: 'plugin', label: '3. Robot Plugin Guide', icon: Bot },
            { id: 'trunk', label: '4. Elephant Trunk SDK', icon: Cpu },
            { id: 'deploy', label: '5. Deployment Guide', icon: Server },
          ].map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveDoc(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-xs font-medium transition-all text-left cursor-pointer ${
                  activeDoc === item.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-md'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/60 border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Viewer */}
        <div className="md:col-span-3 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4 font-mono text-xs text-slate-200">

          {activeDoc === 'arch' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-cyan-300 border-b border-slate-800 pb-2">
                System Architecture
              </h2>
              <p className="text-slate-400 leading-relaxed">
                RoboVerse AI is built on a hardware-independent, plugin-driven modular architecture. Communication adapters extend the <code className="text-cyan-400">RobotAdapter</code> base interface and are managed centrally via <code className="text-cyan-400">CommunicationManager</code> and <code className="text-cyan-400">ROSConnectionManager</code>.
              </p>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 space-y-1">
                <div>• Core Protocol Layer: WebSocket rosbridge v2.0</div>
                <div>• Middleware Compatibility: ROS2 Humble, Iron, Jazzy</div>
                <div>• State Persistence: Firebase Firestore / IndexedDB</div>
                <div>• AI Perception: YOLOv11 TensorRT & MediaPipe Pose Engine</div>
              </div>
            </div>
          )}

          {activeDoc === 'api' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-cyan-300 border-b border-slate-800 pb-2">
                ROS2 API Reference
              </h2>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-cyan-300 overflow-x-auto">
{`// Subscribe to ROS2 topics
manager.topicManager.subscribe('/odom', 'nav_msgs/msg/Odometry', callback);

// Call ROS2 service
const res = await manager.serviceManager.callService('/spawn_entity', 'gazebo_msgs/srv/SpawnEntity', payload);

// Send Action Goal
const goal = manager.actionManager.sendGoal('/navigate_to_pose', 'nav2_msgs/action/NavigateToPose', pose);`}
              </pre>
            </div>
          )}

          {activeDoc === 'plugin' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-purple-300 border-b border-slate-800 pb-2">
                Robot Plugin SDK Guide
              </h2>
              <p className="text-slate-400">
                To integrate a custom robot type without modifying core source code, export a plugin object conforming to the <code className="text-purple-400">RobotPlugin</code> interface:
              </p>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-purple-300 overflow-x-auto">
{`export const MyPlugin = {
  id: 'my-robot-id',
  displayName: 'My Autonomous Robot',
  robotType: 'CustomRobot',
  capabilities: ['Navigation', 'Camera'],
  onAttach(context) { /* Initialize topics & publishers */ }
};`}
              </pre>
            </div>
          )}

          {activeDoc === 'trunk' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-emerald-300 border-b border-slate-800 pb-2">
                Elephant Trunk Continuum SDK
              </h2>
              <p className="text-slate-400">
                The Elephant Trunk continuum plugin controls multi-section tendon-driven soft manipulators over ESP32 or NVIDIA Jetson hardware boards.
              </p>
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-slate-300 space-y-1">
                <div>• Topics: /trunk_joint_states, /trunk_force, /trunk_cmd</div>
                <div>• Soft Gripping Modes: Enveloping Wrap, Pinch, Adaptive Flex</div>
                <div>• Over-Tension Guard: Automatic torque rollback &gt; 40 N</div>
              </div>
            </div>
          )}

          {activeDoc === 'deploy' && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-amber-300 border-b border-slate-800 pb-2">
                Deployment Guide
              </h2>
              <p className="text-slate-400">
                To deploy RoboVerse AI into production environments:
              </p>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-amber-300 overflow-x-auto">
{`# 1. Install dependencies
npm install

# 2. Execute production build with zero errors
npm run build

# 3. Serve production dist
npx vite preview --port 4173`}
              </pre>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
