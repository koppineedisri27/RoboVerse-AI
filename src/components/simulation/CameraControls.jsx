import React, { useRef, useImperativeHandle, forwardRef } from 'react';
import { OrbitControls } from '@react-three/drei';

export const CameraControls = forwardRef((props, ref) => {
  const controlsRef = useRef();

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (controlsRef.current) {
        controlsRef.current.reset();
      }
    }
  }));

  return (
    <OrbitControls 
      ref={controlsRef}
      makeDefault 
      minDistance={2} 
      maxDistance={20} 
      maxPolarAngle={Math.PI / 2 + 0.1} // Allow slightly below ground
      enableDamping 
      dampingFactor={0.05}
    />
  );
});

CameraControls.displayName = 'CameraControls';
