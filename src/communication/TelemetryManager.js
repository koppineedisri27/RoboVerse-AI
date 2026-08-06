/**
 * TelemetryManager.js
 * Centralized telemetry aggregation system.
 * Collects battery, CPU, temperature, joint angles, position, velocity,
 * mission status, and connection quality from all connected adapters.
 */

class TelemetryManager {
  constructor() {
    this._store = {}; // { robotId: { ...telemetryFields } }
    this._subscribers = {};
    this._historySize = 100;
    this._history = {}; // { robotId: [...recent snapshots] }
  }

  /**
   * Update telemetry for a robot.
   * @param {string} robotId
   * @param {object} data - Partial or full telemetry fields
   */
  update(robotId, data) {
    const existing = this._store[robotId] || {};
    const updated = {
      ...existing,
      ...data,
      robotId,
      lastUpdatedAt: new Date().toISOString(),
    };
    this._store[robotId] = updated;

    // Archive to history
    if (!this._history[robotId]) this._history[robotId] = [];
    this._history[robotId].push({ ...updated });
    if (this._history[robotId].length > this._historySize) {
      this._history[robotId].shift();
    }

    // Notify subscribers
    this._notify(robotId, updated);
  }

  /**
   * Get current telemetry snapshot for a robot.
   * @param {string} robotId
   */
  get(robotId) {
    return this._store[robotId] || null;
  }

  /**
   * Get all robot telemetry snapshots.
   */
  getAll() {
    return { ...this._store };
  }

  /**
   * Get telemetry history for a robot.
   * @param {string} robotId
   * @param {number} lastN - How many recent records to return
   */
  getHistory(robotId, lastN = 20) {
    const h = this._history[robotId] || [];
    return h.slice(-lastN);
  }

  /**
   * Subscribe to telemetry updates for a specific robot.
   * @param {string} robotId
   * @param {Function} callback
   * @returns {Function} unsubscribe function
   */
  subscribe(robotId, callback) {
    if (!this._subscribers[robotId]) this._subscribers[robotId] = [];
    this._subscribers[robotId].push(callback);
    return () => {
      this._subscribers[robotId] = this._subscribers[robotId].filter(cb => cb !== callback);
    };
  }

  _notify(robotId, data) {
    (this._subscribers[robotId] || []).forEach(cb => cb(data));
    (this._subscribers['*'] || []).forEach(cb => cb(data));
  }

  /**
   * Clear telemetry for a robot (on disconnect).
   */
  clear(robotId) {
    delete this._store[robotId];
  }
}

// Singleton instance
export const telemetryManager = new TelemetryManager();
