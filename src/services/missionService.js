import { db } from '../firebase';
import { 
  collection, addDoc, updateDoc, deleteDoc, doc, 
  getDocs, getDoc, query, orderBy, serverTimestamp, where 
} from 'firebase/firestore';

export const MISSION_TYPES = [
  'Pick and Place',
  'Object Sorting',
  'Inspection',
  'Warehouse Delivery',
  'Patrol',
  'Mapping',
  'Custom Mission'
];

export const MISSION_STATUS = {
  PENDING: 'Pending',
  QUEUED: 'Queued',
  RUNNING: 'Running',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  EMERGENCY_STOP: 'Emergency Stopped'
};

export const MISSION_PRIORITY = ['Low', 'Normal', 'High', 'Critical'];

const MISSIONS_COLLECTION = 'missions';
const MISSION_LOGS_COLLECTION = 'missionLogs';

/**
 * Create a new mission and add it to the queue.
 */
export const createMission = async (missionData) => {
  try {
    const docRef = await addDoc(collection(db, MISSIONS_COLLECTION), {
      ...missionData,
      status: MISSION_STATUS.QUEUED,
      createdAt: serverTimestamp(),
      startedAt: null,
      completedAt: null
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('[MissionService] Error creating mission:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Update the status of an existing mission.
 */
export const updateMissionStatus = async (missionId, status) => {
  try {
    const ref = doc(db, MISSIONS_COLLECTION, missionId);
    const updates = { status, updatedAt: serverTimestamp() };
    
    if (status === MISSION_STATUS.RUNNING) updates.startedAt = serverTimestamp();
    if (status === MISSION_STATUS.COMPLETED || status === MISSION_STATUS.FAILED || status === MISSION_STATUS.EMERGENCY_STOP) {
      updates.completedAt = serverTimestamp();
    }
    
    await updateDoc(ref, updates);
    return { success: true };
  } catch (error) {
    console.error('[MissionService] Error updating mission status:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Log an execution event to missionLogs.
 */
export const logMissionEvent = async (missionId, robotId, action, result) => {
  try {
    await addDoc(collection(db, MISSION_LOGS_COLLECTION), {
      missionId,
      robotId,
      action,
      result,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('[MissionService] Error logging mission event:', error);
  }
};

/**
 * Fetch all missions, optionally filtered by status.
 */
export const fetchMissions = async (statusFilter = null) => {
  try {
    let q = query(collection(db, MISSIONS_COLLECTION), orderBy('createdAt', 'desc'));
    if (statusFilter) {
      q = query(collection(db, MISSIONS_COLLECTION), where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error('[MissionService] Error fetching missions:', error);
    return [];
  }
};

/**
 * Delete a mission.
 */
export const deleteMission = async (missionId) => {
  try {
    await deleteDoc(doc(db, MISSIONS_COLLECTION, missionId));
    return { success: true };
  } catch (error) {
    console.error('[MissionService] Error deleting mission:', error);
    return { success: false, error: error.message };
  }
};
