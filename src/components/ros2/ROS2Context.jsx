import React, { createContext, useContext, useEffect, useState } from 'react';
import { ROSConnectionManager } from '../../ros2/ROSConnectionManager';

const ROS2Context = createContext(null);

export const ROS2Provider = ({ children, auth = null, firestore = null }) => {
  const [manager] = useState(() => ROSConnectionManager.getInstance({ auth, firestore }));
  const [status, setStatus] = useState(() => manager.getStatus());

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(manager.getStatus());
    }, 1000);

    return () => clearInterval(interval);
  }, [manager]);

  return (
    <ROS2Context.Provider value={{ manager, status }}>
      {children}
    </ROS2Context.Provider>
  );
};

export const useROS2 = () => {
  const context = useContext(ROS2Context);
  if (!context) {
    throw new Error('useROS2 must be used within a ROS2Provider');
  }
  return context;
};
