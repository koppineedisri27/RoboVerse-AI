import React, { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';

// Fallback Box if no model is provided
const FallbackRobot = () => {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 1, 0]} castShadow>
      <boxGeometry args={[1, 2, 1]} />
      <meshStandardMaterial 
        color="#0ea5e9" 
        metalness={0.8} 
        roughness={0.2} 
        emissive="#0284c7"
        emissiveIntensity={0.2}
      />
      <Html position={[0, 1.5, 0]} center>
        <div className="bg-slate-900/80 border border-cyan-500/50 px-2 py-1 rounded text-[10px] font-mono text-cyan-400 whitespace-nowrap backdrop-blur-sm">
          No Model Loaded
        </div>
      </Html>
    </mesh>
  );
};

// Component to load actual 3D models (GLTF/GLB)
const Model = ({ url }) => {
  const { scene } = useGLTF(url);
  
  // Optional: Add some ambient animation if needed
  
  return <primitive object={scene} castShadow receiveShadow />;
};

export const RobotViewer = ({ modelUrl }) => {
  return (
    <Suspense fallback={
      <Html center>
        <div className="text-cyan-400 font-mono text-sm animate-pulse">Loading Asset...</div>
      </Html>
    }>
      <group>
        {modelUrl ? <Model url={modelUrl} /> : <FallbackRobot />}
      </group>
    </Suspense>
  );
};
