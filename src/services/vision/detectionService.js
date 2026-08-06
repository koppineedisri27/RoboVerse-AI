import { db } from '../../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';

const VISION_LOGS_COLLECTION = 'visionLogs';

/**
 * Log an AI detection event to Firestore.
 */
export const logDetection = async (detectionData) => {
  try {
    await addDoc(collection(db, VISION_LOGS_COLLECTION), {
      ...detectionData,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('[DetectionService] Failed to log detection:', error);
  }
};

/**
 * Fetch recent detection logs.
 */
export const getRecentDetections = async (maxLogs = 20) => {
  try {
    const q = query(
      collection(db, VISION_LOGS_COLLECTION),
      orderBy('timestamp', 'desc'),
      limit(maxLogs)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('[DetectionService] Failed to fetch detections:', error);
    return [];
  }
};
