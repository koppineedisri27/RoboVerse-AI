import React, { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';

// 1. Procedural 6-DOF Robotic Arm (UR5 Style)
const ProceduralRoboticArm = ({ robotName = 'UR5 Industrial Arm' }) => {
  const baseRef = useRef();
  const arm1Ref = useRef();
  const arm2Ref = useRef();

  useFrame((state, delta) => {
    if (baseRef.current) baseRef.current.rotation.y += delta * 0.4;
    if (arm1Ref.current) arm1Ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.2) * 0.3;
    if (arm2Ref.current) arm2Ref.current.rotation.z = Math.cos(state.clock.elapsedTime * 1.5) * 0.4;
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Heavy Base */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.9, 0.3, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Rotating Shoulder Base */}
      <group ref={baseRef} position={[0, 0.3, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.5, 32]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Lower Arm Segment */}
        <group ref={arm1Ref} position={[0, 0.5, 0]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.25, 1.8, 16]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.3} />
          </mesh>

          {/* Joint Ring 1 */}
          <mesh position={[0, 1.8, 0]}>
            <sphereGeometry args={[0.3, 16, 16]} />
            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.5} />
          </mesh>

          {/* Upper Arm Segment */}
          <group ref={arm2Ref} position={[0, 1.8, 0]}>
            <mesh position={[0, 0.8, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.18, 1.6, 16]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
            </mesh>

            {/* Gripper Wrist & End Effector */}
            <group position={[0, 1.6, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.4, 0.15, 0.2]} />
                <meshStandardMaterial color="#0f172a" metalness={0.9} />
              </mesh>
              {/* Fingers */}
              <mesh position={[-0.12, 0.25, 0]} castShadow>
                <boxGeometry args={[0.06, 0.35, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.4} />
              </mesh>
              <mesh position={[0.12, 0.25, 0]} castShadow>
                <boxGeometry args={[0.06, 0.35, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.4} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      <Html position={[0, 4.2, 0]} center>
        <div className="bg-slate-900/90 border border-cyan-500/60 px-3 py-1 rounded-lg text-xs font-mono text-cyan-300 font-bold shadow-lg backdrop-blur-md whitespace-nowrap">
          🦾 {robotName} [ONLINE]
        </div>
      </Html>
    </group>
  );
};

// 2. Procedural AMR Mobile Rover (TurtleBot3 Style)
const ProceduralMobileRover = ({ robotName = 'TurtleBot3 AMR' }) => {
  const lidarRef = useRef();
  const wheelsRef = useRef();

  useFrame((state, delta) => {
    if (lidarRef.current) lidarRef.current.rotation.y += delta * 4;
  });

  return (
    <group position={[0, 0.4, 0]}>
      {/* Main Chassis Body */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.1, 1.2, 0.4, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Plate Accent */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[1.0, 1.0, 0.1, 32]} />
        <meshStandardMaterial color="#0284c7" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* 4 Wheels */}
      {[-0.9, 0.9].map((x, i) =>
        [-0.6, 0.6].map((z, j) => (
          <mesh key={`${i}-${j}`} position={[x, 0, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.5} />
          </mesh>
        ))
      )}

      {/* Rotating LiDAR Turret */}
      <group position={[0, 0.65, 0]}>
        <mesh ref={lidarRef} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.25, 16]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
        </mesh>
      </group>

      <Html position={[0, 1.6, 0]} center>
        <div className="bg-slate-900/90 border border-cyan-500/60 px-3 py-1 rounded-lg text-xs font-mono text-cyan-300 font-bold shadow-lg backdrop-blur-md whitespace-nowrap">
          🛞 {robotName} [SLAM ACTIVE]
        </div>
      </Html>
    </group>
  );
};

// 3. Procedural Elephant Trunk Continuum Robot
const ProceduralElephantTrunk = ({ robotName = 'Elephant Trunk Continuum' }) => {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, idx) => {
        child.rotation.z = Math.sin(state.clock.elapsedTime * 2 + idx * 0.4) * 0.12;
        child.rotation.x = Math.cos(state.clock.elapsedTime * 1.5 + idx * 0.4) * 0.12;
      });
    }
  });

  return (
    <group position={[0, 0.2, 0]}>
      {/* Pedestal */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.7, 0.8, 0.3, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* Vertebral Segments */}
      <group ref={groupRef} position={[0, 0.3, 0]}>
        {Array.from({ length: 9 }).map((_, idx) => (
          <group key={idx} position={[0, idx * 0.38, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.35 - idx * 0.025, 0.38 - idx * 0.025, 0.32, 16]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? "#0ea5e9" : "#38bdf8"}
                metalness={0.7}
                roughness={0.3}
                emissive="#0284c7"
                emissiveIntensity={0.2}
              />
            </mesh>
          </group>
        ))}
      </group>

      <Html position={[0, 4.2, 0]} center>
        <div className="bg-slate-900/90 border border-cyan-500/60 px-3 py-1 rounded-lg text-xs font-mono text-cyan-300 font-bold shadow-lg backdrop-blur-md whitespace-nowrap">
          🐘 {robotName} [TENDON FLEX]
        </div>
      </Html>
    </group>
  );
};

// 4. Procedural Drone / Hexacopter
const ProceduralDrone = ({ robotName = 'Hexacopter Aerial UAV' }) => {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.position.y = 2.5 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={[0, 2.5, 0]}>
      {/* Central Hub */}
      <mesh castShadow>
        <cylinderGeometry args={[0.6, 0.6, 0.2, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.9} />
      </mesh>

      {/* 4 Arms & Propeller Discs */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
        <group key={idx} rotation={[0, angle, 0]}>
          <mesh position={[1.2, 0, 0]} castShadow>
            <boxGeometry args={[2.4, 0.08, 0.12]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.8} />
          </mesh>
          {/* Propeller Disc */}
          <mesh position={[2.2, 0.1, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.02, 16]} />
            <meshStandardMaterial color="#38bdf8" transparent opacity={0.6} emissive="#38bdf8" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      <Html position={[0, 1.4, 0]} center>
        <div className="bg-slate-900/90 border border-cyan-500/60 px-3 py-1 rounded-lg text-xs font-mono text-cyan-300 font-bold shadow-lg backdrop-blur-md whitespace-nowrap">
          🚁 {robotName} [HOVERING]
        </div>
      </Html>
    </group>
  );
};

// External GLTF Model Component
const Model = ({ url }) => {
  const { scene } = useGLTF(url);
  return <primitive object={scene} castShadow receiveShadow />;
};

export const RobotViewer = ({ modelUrl, selectedRobotType = 'arm' }) => {
  const renderRobot = () => {
    if (modelUrl) return <Model url={modelUrl} />;
    
    switch (selectedRobotType?.toLowerCase()) {
      case 'rover':
      case 'mobilerobot':
      case 'amr':
      case 'agv':
        return <ProceduralMobileRover />;
      case 'trunk':
      case 'elephanttrunkrobot':
      case 'continuum':
        return <ProceduralElephantTrunk />;
      case 'drone':
      case 'uav':
      case 'hexacopter':
        return <ProceduralDrone />;
      case 'arm':
      case 'roboticarm':
      default:
        return <ProceduralRoboticArm />;
    }
  };

  return (
    <Suspense fallback={
      <Html center>
        <div className="text-cyan-400 font-mono text-sm animate-pulse">Loading 3D Visual Mesh...</div>
      </Html>
    }>
      <group>
        {renderRobot()}
      </group>
    </Suspense>
  );
};
