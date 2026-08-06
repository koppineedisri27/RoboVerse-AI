// src/ros2/MultiRobotRegistry.js
/**
 * MultiRobotRegistry — central store for all robot instances in the system.
 *
 * Each robot record contains:
 *   robotId, namespace, type, connectionStatus, telemetry,
 *   missionState, capabilities, pluginId, metadata
 *
 * Emits events: 'robotAdded', 'robotRemoved', 'robotUpdated'
 * so the UI can react without polling.
 */

import { ConnectionStates } from '../constants/connectionStates';
import { Logger } from './Logger';

const log = Logger.getLogger('MultiRobotRegistry');

export class MultiRobotRegistry {
  constructor() {
    /**
     * robotId → RobotRecord
     * @private
     */
    this._robots = {};
    /** @private */
    this._listeners = {};
  }

  /* ─── CRUD ─────────────────────────────────────────────────────── */

  /**
   * Register a new robot.
   * @param {object} robot
   * @param {string} robot.robotId
   * @param {string} robot.namespace       — e.g. '/robot1'
   * @param {string} robot.type            — from RobotTypes constant
   * @param {string[]} [robot.capabilities]
   * @param {object}   [robot.metadata]
   * @returns {object} The created record.
   */
  addRobot({ robotId, namespace, type, capabilities = [], metadata = {} }) {
    if (this._robots[robotId]) {
      log.warn(`Robot '${robotId}' already registered — skipping`);
      return this._robots[robotId];
    }

    const record = {
      robotId,
      namespace: namespace || `/${robotId}`,
      type,
      connectionStatus: ConnectionStates.DISCONNECTED,
      telemetry: {
        battery: null,
        cpu: null,
        temperature: null,
        pose: null,
        velocity: null,
        jointStates: null,
      },
      missionState: null,
      capabilities: [...capabilities],
      pluginId: null,
      metadata,
      lastSeen: Date.now(),
    };

    this._robots[robotId] = record;
    log.info(`Robot added: ${robotId} (${type})`);
    this._emit('robotAdded', record);
    return record;
  }

  /**
   * Remove a robot from the registry.
   * @param {string} robotId
   */
  removeRobot(robotId) {
    const record = this._robots[robotId];
    if (!record) return;
    delete this._robots[robotId];
    log.info(`Robot removed: ${robotId}`);
    this._emit('robotRemoved', record);
  }

  /**
   * Update fields on a robot record. Only provided keys are merged.
   * @param {string} robotId
   * @param {object} updates — partial record (e.g. { connectionStatus, telemetry })
   * @returns {object|null} Updated record.
   */
  updateRobot(robotId, updates) {
    const record = this._robots[robotId];
    if (!record) { log.warn(`updateRobot: '${robotId}' not found`); return null; }

    // Shallow-merge top-level; deep-merge telemetry
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'telemetry' && typeof value === 'object') {
        record.telemetry = { ...record.telemetry, ...value };
      } else {
        record[key] = value;
      }
    });
    record.lastSeen = Date.now();

    this._emit('robotUpdated', record);
    return record;
  }

  /* ─── Queries ──────────────────────────────────────────────────── */

  /**
   * Get a single robot record.
   * @param {string} robotId
   * @returns {object|null}
   */
  getRobot(robotId) {
    return this._robots[robotId] || null;
  }

  /**
   * List all robots (optionally filtered by type).
   * @param {string} [type] — Filter by robot type.
   * @returns {object[]}
   */
  listRobots(type) {
    const all = Object.values(this._robots);
    return type ? all.filter(r => r.type === type) : all;
  }

  /**
   * Check whether a robot has a specific capability.
   * @param {string} robotId
   * @param {string} capability
   * @returns {boolean}
   */
  hasCapability(robotId, capability) {
    const record = this._robots[robotId];
    return record ? record.capabilities.includes(capability) : false;
  }

  /* ─── Events ───────────────────────────────────────────────────── */

  /**
   * Subscribe to registry events.
   * @param {'robotAdded'|'robotRemoved'|'robotUpdated'} event
   * @param {Function} callback
   * @returns {Function} Unsubscribe.
   */
  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
    return () => {
      this._listeners[event] = (this._listeners[event] || []).filter(cb => cb !== callback);
    };
  }

  /** @private */
  _emit(event, data) {
    (this._listeners[event] || []).forEach(cb => {
      try { cb(data); } catch (_) { /* swallow */ }
    });
  }
}
