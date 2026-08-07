import React, { useState, useRef } from 'react';
import { Scene3D } from './Scene3D';
import { SimulationToolbar } from './SimulationToolbar';
import { DigitalTwinTimeline } from './DigitalTwinTimeline';

export const SimulationPage = () => {
  const [gridVisible, setGridVisible] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [modelUrl, setModelUrl] = useState(null);
  const [selectedRobotType, setSelectedRobotType] = useState('arm');
  
  const cameraControlsRef = useRef(null);

  const handleResetCamera = () => {
    if (cameraControlsRef.current) {
      cameraControlsRef.current.reset();
    }
  };

  const handleToggleGrid = () => {
    setGridVisible(!gridVisible);
  };

  const handleLoadModel = () => {
    setIsConnected(!isConnected);
  };

  return (
    <div className="space-y-4">
      <div className="relative w-full h-[calc(100vh-14rem)] rounded-2xl overflow-hidden border border-cyan-500/20 shadow-2xl">
        <SimulationToolbar 
          onResetCamera={handleResetCamera}
          onToggleGrid={handleToggleGrid}
          gridVisible={gridVisible}
          onLoadModel={handleLoadModel}
          isConnected={isConnected}
          selectedRobotType={selectedRobotType}
          onSelectRobotType={setSelectedRobotType}
        />
        
        {/* The 3D Canvas */}
        <Scene3D 
          gridVisible={gridVisible} 
          cameraControlsRef={cameraControlsRef}
          modelUrl={modelUrl}
          selectedRobotType={selectedRobotType}
        />
      </div>

      <DigitalTwinTimeline />
    </div>
  );
};
