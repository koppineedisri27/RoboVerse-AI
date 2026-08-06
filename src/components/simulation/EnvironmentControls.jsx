import React from 'react';
import { Grid, Environment } from '@react-three/drei';

export const EnvironmentControls = ({ gridVisible = true }) => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} color="#06b6d4" />
      <directionalLight position={[-10, 10, -5]} intensity={1} color="#a855f7" />
      <spotLight position={[0, 15, 0]} angle={0.3} penumbra={1} intensity={2} castShadow />

      {/* Atmospheric Fog */}
      <fog attach="fog" args={['#020617', 10, 50]} />

      {/* Futuristic Grid */}
      {gridVisible && (
        <Grid
          position={[0, -0.01, 0]}
          args={[50, 50]}
          cellSize={1}
          cellThickness={1}
          cellColor="#0ea5e9"
          sectionSize={5}
          sectionThickness={1.5}
          sectionColor="#3b82f6"
          fadeDistance={30}
          fadeStrength={1}
        />
      )}

      {/* Basic Environment reflection map */}
      <Environment preset="city" />
    </>
  );
};
