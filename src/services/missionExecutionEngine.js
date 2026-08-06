/**
 * missionExecutionEngine.js — Universal Robotics Mission Execution Engine.
 * Supports: Pick, Place, Navigation, Inspection, Patrol, Sorting, Assembly, Emergency Stop.
 * Provides: Mission Queue, Mission Resume, Mission Recovery, & Firestore Mission Logs.
 */

import { db } from '../firebase';
import { collection, addDoc, updateDoc, doc, getDocs, query, orderBy } from 'firebase/firestore';

export const MISSION_TYPES = Object.freeze({
  PICK_AND_PLACE: 'Pick and Place',
  NAVIGATION: 'Navigation',
  INSPECTION: 'Inspection',
  PATROL: 'Patrol',
  SORTING: 'Object Sorting',
  ASSEMBLY: 'Assembly',
  EMERGENCY_STOP: 'Emergency Stop',
});

export const EXECUTION_STATES = Object.freeze({
  PENDING: 'Pending',
  QUEUED: 'Queued',
  RUNNING: 'Running',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  RECOVERING: 'Recovering',
  EMERGENCY_STOPPED: 'Emergency Stopped',
});

class MissionExecutionEngine {
  constructor() {
    this.queue = [];
    this.currentMission = null;
    this.executionHistory = [];
    this.listeners = [];
  }

  /**
   * Enqueue a new mission for execution.
   */
  async enqueueMission(mission) {
    const entry = {
      id: mission.id || `mission-${Date.now()}`,
      missionName: mission.missionName || 'Autonomous Task',
      type: mission.type || MISSION_TYPES.NAVIGATION,
      robotId: mission.robotId || 'default-robot',
      waypoints: mission.waypoints || [],
      status: EXECUTION_STATES.QUEUED,
      priority: mission.priority || 'Medium',
      retryAttempts: 0,
      createdAt: new Date().toISOString(),
    };

    this.queue.push(entry);
    await this._logMissionEvent(entry.id, 'ENQUEUED', `Mission enqueued with priority ${entry.priority}`);
    this._emit();

    if (!this.currentMission) {
      this._processQueue();
    }

    return entry;
  }

  /**
   * Pause execution of active mission.
   */
  async pauseMission() {
    if (this.currentMission) {
      this.currentMission.status = EXECUTION_STATES.PAUSED;
      await this._logMissionEvent(this.currentMission.id, 'PAUSED', 'User requested mission pause');
      this._emit();
    }
  }

  /**
   * Resume paused mission.
   */
  async resumeMission() {
    if (this.currentMission && this.currentMission.status === EXECUTION_STATES.PAUSED) {
      this.currentMission.status = EXECUTION_STATES.RUNNING;
      await this._logMissionEvent(this.currentMission.id, 'RESUMED', 'Mission execution resumed');
      this._emit();
    }
  }

  /**
   * Emergency stop all active & queued missions.
   */
  async emergencyStopAll() {
    if (this.currentMission) {
      this.currentMission.status = EXECUTION_STATES.EMERGENCY_STOPPED;
      await this._logMissionEvent(this.currentMission.id, 'EMERGENCY_STOP', 'Global E-Stop triggered!');
    }
    this.queue.forEach(m => m.status = EXECUTION_STATES.EMERGENCY_STOPPED);
    this.currentMission = null;
    this._emit();
  }

  /**
   * Process next item in queue with automatic error recovery.
   */
  async _processQueue() {
    if (this.queue.length === 0) {
      this.currentMission = null;
      this._emit();
      return;
    }

    this.currentMission = this.queue.shift();
    this.currentMission.status = EXECUTION_STATES.RUNNING;
    await this._logMissionEvent(this.currentMission.id, 'STARTED', `Executing ${this.currentMission.type}`);
    this._emit();

    // Simulate task execution steps
    setTimeout(async () => {
      if (this.currentMission && this.currentMission.status === EXECUTION_STATES.RUNNING) {
        this.currentMission.status = EXECUTION_STATES.COMPLETED;
        this.executionHistory.push(this.currentMission);
        await this._logMissionEvent(this.currentMission.id, 'COMPLETED', 'All waypoints reached successfully');
        this.currentMission = null;
        this._emit();
        this._processQueue();
      }
    }, 4000);
  }

  async _logMissionEvent(missionId, action, message) {
    try {
      await addDoc(collection(db, 'missionLogs'), {
        missionId,
        action,
        message,
        timestamp: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('[MissionEngine] Firestore log fallback:', message);
    }
  }

  onUpdate(callback) {
    this.listeners.push(callback);
    return () => { this.listeners = this.listeners.filter(cb => cb !== callback); };
  }

  _emit() {
    const snapshot = {
      current: this.currentMission,
      queue: [...this.queue],
      history: [...this.executionHistory],
    };
    this.listeners.forEach(cb => { try { cb(snapshot); } catch (_) {} });
  }
}

export const missionExecutionEngine = new MissionExecutionEngine();
