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
import { RobotManager } from './components/robotManager/RobotManager';
import { SimulationPage } from './components/simulation/SimulationPage';
import { VisionPage } from './components/vision/VisionPage';
import { MissionDashboard } from './components/missions/MissionDashboard';
import { CommunicationCenter } from './components/communication/CommunicationCenter';
import { ROS2Provider } from './components/ros2/ROS2Context';

const ROS2ControlCenter = React.lazy(() => import('./components/ros2/ROS2ControlCenter'));
const RobotMarketplace = React.lazy(() => import('./components/marketplace/RobotMarketplace').then(m => ({ default: m.RobotMarketplace })));
const FleetDashboard = React.lazy(() => import('./components/fleet/FleetDashboard').then(m => ({ default: m.FleetDashboard })));
const CloudDashboard = React.lazy(() => import('./components/cloud/CloudDashboard').then(m => ({ default: m.CloudDashboard })));
const PerformanceDashboard = React.lazy(() => import('./components/performance/PerformanceDashboard').then(m => ({ default: m.PerformanceDashboard })));
const DevToolsDashboard = React.lazy(() => import('./components/devtools/DevToolsDashboard').then(m => ({ default: m.DevToolsDashboard })));
const DocumentationHub = React.lazy(() => import('./components/docs/DocumentationHub').then(m => ({ default: m.DocumentationHub })));
const SettingsPage = React.lazy(() => import('./components/settings/SettingsPage').then(m => ({ default: m.SettingsPage })));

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
            path="robots/*"
            element={<RobotManager />}
          />
          <Route
            path="simulation"
            element={<SimulationPage />}
          />
          <Route
            path="vision"
            element={<VisionPage />}
          />
          <Route
            path="missions"
            element={<MissionDashboard />}
          />
          <Route
            path="analytics"
            element={<CommunicationCenter />}
          />
          <Route
            path="ros2"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading ROS2 Control Center...</div>}>
                <ROS2Provider>
                  <ROS2ControlCenter />
                </ROS2Provider>
              </React.Suspense>
            }
          />
          <Route
            path="marketplace"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Marketplace...</div>}>
                <RobotMarketplace />
              </React.Suspense>
            }
          />
          <Route
            path="fleet"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Fleet Dashboard...</div>}>
                <FleetDashboard />
              </React.Suspense>
            }
          />
          <Route
            path="cloud"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Cloud Platform...</div>}>
                <CloudDashboard />
              </React.Suspense>
            }
          />
          <Route
            path="performance"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Performance Dashboard...</div>}>
                <PerformanceDashboard />
              </React.Suspense>
            }
          />
          <Route
            path="devtools"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Developer Tools...</div>}>
                <DevToolsDashboard />
              </React.Suspense>
            }
          />
          <Route
            path="docs"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Documentation Hub...</div>}>
                <DocumentationHub />
              </React.Suspense>
            }
          />
          <Route
            path="settings"
            element={
              <React.Suspense fallback={<div className="p-8 text-cyan-400 font-mono">Loading Platform Settings...</div>}>
                <SettingsPage />
              </React.Suspense>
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
