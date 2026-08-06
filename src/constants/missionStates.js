// src/constants/missionStates.js
/**
 * Mission lifecycle states used throughout the Mission Planner and ROS2 bridge.
 */
export const MissionStates = Object.freeze({
  PENDING: 'Pending',
  QUEUED: 'Queued',
  RUNNING: 'Running',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  EMERGENCY_STOPPED: 'EmergencyStopped',
});
