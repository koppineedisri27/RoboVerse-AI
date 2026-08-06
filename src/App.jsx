import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatedRoboticsBackground } from './components/AnimatedRoboticsBackground';
import { WelcomeHeader } from './components/WelcomeHeader';
import { LoginForm } from './components/LoginForm';
import { StatusCard } from './components/StatusCard';
import { Footer } from './components/Footer';

import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { DashboardHome } from './components/dashboard/DashboardHome';
import { SubModulePlaceholder } from './components/dashboard/SubModulePlaceholder';
import { ProtectedRoute } from './components/ProtectedRoute';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Login Route */}
        <Route
          path="/login"
          element={
            <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans">
              <AnimatedRoboticsBackground />

              <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 gap-6">
                <WelcomeHeader />
                <LoginForm />
                <StatusCard />
              </main>

              <Footer />
            </div>
          }
        />

        {/* Protected Dashboard Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardHome />} />
          <Route
            path="robots"
            element={
              <SubModulePlaceholder
                title="Robot Manager"
                description="Manage live robot hardware profiles, telemetry streaming nodes, and fleet connection states."
              />
            }
          />
          <Route
            path="simulation"
            element={
              <SubModulePlaceholder
                title="Simulation Engine"
                description="NVIDIA Isaac Sim & Gazebo physics simulation environment control matrix."
              />
            }
          />
          <Route
            path="vision"
            element={
              <SubModulePlaceholder
                title="AI Vision Subsystem"
                description="Real-time Object Detection, Point Cloud SLAM, and Neural Camera Feeds."
              />
            }
          />
          <Route
            path="missions"
            element={
              <SubModulePlaceholder
                title="Missions & Waypoints"
                description="Autonomous navigation mission creation, waypoint execution, and trajectory optimization."
              />
            }
          />
          <Route
            path="analytics"
            element={
              <SubModulePlaceholder
                title="Telemetry Analytics"
                description="Historical fleet analytics, motor thermal trends, battery life cycles, and network latency."
              />
            }
          />
          <Route
            path="settings"
            element={
              <SubModulePlaceholder
                title="System Settings"
                description="Configure Firebase Firestore collections, ROS2 Domain IDs, and encryption protocols."
              />
            }
          />
        </Route>

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
