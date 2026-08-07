// robotService.js
// Abstraction layer for robot communication commands.
// No real hardware connection — designed for future ROS2 / WebSocket integration.

import { db } from '../firebase';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';

const ROBOTS_COLLECTION = 'robots';

const DEFAULT_FLEET_ROBOTS = [
  {
    id: 'robot-1',
    robotName: 'ROBO-X1 (Spot Quadruped)',
    robotType: 'MobileRobot',
    status: 'Online',
    battery: '94%',
    ipAddress: '192.168.1.101',
    rosDomainId: '0',
    capabilities: ['QuadrupedalWalking', 'TerrainAdaptation', 'Balancing', 'Navigation'],
  },
  {
    id: 'robot-2',
    robotName: 'TITAN-02 (UR5 Arm)',
    robotType: 'RoboticArm',
    status: 'Online',
    battery: '100%',
    ipAddress: '192.168.1.102',
    rosDomainId: '0',
    capabilities: ['Manipulation', 'ForceControl', 'Collaborative'],
  },
  {
    id: 'robot-3',
    robotName: 'ELEPHANT-03 (Continuum Soft Robot)',
    robotType: 'ElephantTrunkRobot',
    status: 'Online',
    battery: '98%',
    ipAddress: '192.168.1.103',
    rosDomainId: '0',
    capabilities: ['ContinuumControl', 'SoftGrasping', 'Compliant'],
  },
  {
    id: 'robot-4',
    robotName: 'ARES-04 (TurtleBot3 AMR)',
    robotType: 'MobileRobot',
    status: 'Online',
    battery: '88%',
    ipAddress: '192.168.1.104',
    rosDomainId: '0',
    capabilities: ['Navigation', 'SLAM', 'ObstacleAvoidance'],
  },
  {
    id: 'robot-5',
    robotName: 'SKYHAWK-05 (Hexacopter UAV)',
    robotType: 'Drone',
    status: 'Online',
    battery: '78%',
    ipAddress: '192.168.1.105',
    rosDomainId: '1',
    capabilities: ['AerialNavigation', 'AltitudeHold', 'Camera', 'GPS'],
  },
  {
    id: 'robot-6',
    robotName: 'VALKYRIE-06 (Humanoid Biped)',
    robotType: 'HumanoidRobot',
    status: 'Online',
    battery: '85%',
    ipAddress: '192.168.1.106',
    rosDomainId: '0',
    capabilities: ['BipedalWalking', 'Balancing', 'Vision', 'Manipulation'],
  }
];

/**
 * Register a new robot in Firestore (with local memory fallback and 1s timeout guard).
 */
export const registerRobot = async (robotData) => {
  const generatedId = `robot-${Date.now()}`;
  const record = {
    id: generatedId,
    ...robotData,
    status: robotData.status || 'Online',
    battery: robotData.battery || '100%',
    createdAt: new Date().toISOString(),
  };

  // Add to local fleet registry immediately
  DEFAULT_FLEET_ROBOTS.unshift(record);

  // Attempt Firestore write with 1 second timeout
  try {
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 1000));
    const firestoreWrite = addDoc(collection(db, ROBOTS_COLLECTION), {
      ...robotData,
      status: robotData.status || 'Online',
      battery: robotData.battery || '100%',
      createdAt: serverTimestamp(),
    });
    const docRef = await Promise.race([firestoreWrite, timeout]);
    if (docRef?.id) {
      record.id = docRef.id;
    }
  } catch (err) {
    console.warn("Firestore save notice (registered to local fleet registry):", err);
  }

  return record.id;
};

/**
 * Fetch all robots from Firestore, fallback to default fleet if empty/offline.
 */
export const getAllRobots = async () => {
  try {
    const snapshot = await getDocs(collection(db, ROBOTS_COLLECTION));
    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (docs.length > 0) return docs;
  } catch (err) {
    console.warn("Firestore robot fetch warning, using default fleet:", err);
  }
  return DEFAULT_FLEET_ROBOTS;
};

/**
 * Fetch a single robot by ID.
 */
export const getRobotById = async (robotId) => {
  try {
    const ref = doc(db, ROBOTS_COLLECTION, robotId);
    const snap = await getDoc(ref);
    if (snap.exists()) return { id: snap.id, ...snap.data() };
  } catch (err) {
    console.warn("Firestore robot fetch by ID warning:", err);
  }
  return DEFAULT_FLEET_ROBOTS.find(r => r.id === robotId) || DEFAULT_FLEET_ROBOTS[0];
};

/**
 * Simulate connecting to a robot — updates status in Firestore.
 * Future: Open WebSocket / ROS2 bridge here.
 */
export const connectRobot = async (robotId) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  await updateDoc(ref, { status: 'Online', lastConnected: serverTimestamp() });
  return { success: true, message: `Robot ${robotId} connected.` };
};

/**
 * Simulate disconnecting a robot.
 */
export const disconnectRobot = async (robotId) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  await updateDoc(ref, { status: 'Offline', lastDisconnected: serverTimestamp() });
  return { success: true, message: `Robot ${robotId} disconnected.` };
};

/**
 * Send a movement/action command to a robot.
 * Future: Route this through ROSBridge WebSocket.
 * @param {string} robotId
 * @param {string} command - 'FORWARD' | 'BACKWARD' | 'LEFT' | 'RIGHT' | 'STOP' | 'START' | 'PAUSE' | 'E_STOP'
 */
export const sendCommand = async (robotId, command) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  await updateDoc(ref, {
    lastCommand: command,
    lastCommandAt: serverTimestamp(),
  });
  console.log(`[RobotService] Command "${command}" sent to robot "${robotId}"`);
  return { success: true, command, robotId };
};

/**
 * Get current robot status from Firestore.
 */
export const getRobotStatus = async (robotId) => {
  const robot = await getRobotById(robotId);
  if (!robot) return null;
  return {
    status: robot.status,
    battery: robot.battery,
    lastCommand: robot.lastCommand,
    sensors: robot.sensors,
  };
};

/**
 * Update robot fields in Firestore.
 */
export const updateRobot = async (robotId, data) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
};

/**
 * Delete a robot from the Firestore fleet registry.
 */
export const deleteRobot = async (robotId) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  await deleteDoc(ref);
  return { success: true };
};
