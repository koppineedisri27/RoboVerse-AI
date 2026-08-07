import React from 'react';
import { Canvas } from '@react-three/fiber';
import { EnvironmentControls } from './EnvironmentControls';
import { CameraControls } from './CameraControls';
import { RobotViewer } from './RobotViewer';

export const Scene3D = ({ gridVisible, cameraControlsRef, modelUrl, selectedRobotType = 'arm' }) => {
  return (
    <Canvas
      shadows
      camera={{ position: [5, 5, 5], fov: 50 }}
      gl={{ antialias: true, alpha: false }}
      className="w-full h-full bg-slate-950"
    >
      <EnvironmentControls gridVisible={gridVisible} />
      <CameraControls ref={cameraControlsRef} />
      
      {/* Center Axis Helper for orientation */}
      <axesHelper args={[2]} />
      
      <RobotViewer modelUrl={modelUrl} selectedRobotType={selectedRobotType} />
    </Canvas>
  );
};
