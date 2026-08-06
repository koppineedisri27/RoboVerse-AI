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

/**
 * Register a new robot in Firestore.
 */
export const registerRobot = async (robotData) => {
  const docRef = await addDoc(collection(db, ROBOTS_COLLECTION), {
    ...robotData,
    status: 'Offline',
    battery: '100%',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Fetch all robots from Firestore.
 */
export const getAllRobots = async () => {
  const snapshot = await getDocs(collection(db, ROBOTS_COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/**
 * Fetch a single robot by ID.
 */
export const getRobotById = async (robotId) => {
  const ref = doc(db, ROBOTS_COLLECTION, robotId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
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
