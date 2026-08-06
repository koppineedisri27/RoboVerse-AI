import React, { useState, useRef } from 'react';
import { Scene3D } from './Scene3D';
import { SimulationToolbar } from './SimulationToolbar';

export const SimulationPage = () => {
  const [gridVisible, setGridVisible] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [modelUrl, setModelUrl] = useState(null);
  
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
    // In a real scenario, this might open a file picker or a modal to select a model from Firestore.
    // For now, we'll just toggle the connection state to simulate a loaded active twin.
    setIsConnected(!isConnected);
    alert("Model loading functionality will be integrated with the Robot Fleet Registry.");
  };

  return (
    <div className="relative w-full h-[calc(100vh-8rem)] rounded-2xl overflow-hidden border border-cyan-500/20 shadow-2xl">
      <SimulationToolbar 
        onResetCamera={handleResetCamera}
        onToggleGrid={handleToggleGrid}
        gridVisible={gridVisible}
        onLoadModel={handleLoadModel}
        isConnected={isConnected}
      />
      
      {/* The 3D Canvas */}
      <Scene3D 
        gridVisible={gridVisible} 
        cameraControlsRef={cameraControlsRef}
        modelUrl={modelUrl}
      />
    </div>
  );
};
