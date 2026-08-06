// src/hal/HardwareAbstractionLayer.js
/**
 * HardwareAbstractionLayer (HAL) — unified interface between RoboVerse and
 * physical hardware communication channels.
 *
 * Manages driver registration, lifecycle, and message routing so that
 * upper-layer code (ROS2 bridge, telemetry, commands) never deals with
 * protocol details (Serial, Ethernet, CAN, etc.).
 *
 * Design:
 *   • Driver-agnostic — each transport implements the IHardwareDriver interface.
 *   • Dependency-injected — drivers are registered at init time, not hardcoded.
 *   • Observable — emits events for connection state, data, and errors.
 */

import { Logger } from '../ros2/Logger';
import { ErrorHandler } from '../ros2/ErrorHandler';
import { ROSConfig } from '../config/rosConfig';

const log = Logger.getLogger('HAL');

/**
 * @typedef {object} IHardwareDriver
 * @property {string}   id          — Unique driver identifier.
 * @property {string}   type        — Driver type ('serial' | 'ethernet' | 'canbus' | 'custom').
 * @property {Function} connect     — async () => { success: boolean }
 * @property {Function} disconnect  — () => void
 * @property {Function} send        — (payload: any) => void
 * @property {Function} onData      — (callback: Function) => unsubscribe
 * @property {Function} getStatus   — () => object
 */

export class HardwareAbstractionLayer {
  constructor() {
    /** @type {Map<string, IHardwareDriver>} */
    this._drivers = new Map();
    /** @type {Map<string, Function[]>} */
    this._listeners = new Map();  // event → [callback]
    /** @type {Map<string, string>} robotId → driverId */
    this._bindings = new Map();
    log.info('HAL initialised');
  }

  /* ─── Driver registration ──────────────────────────────────────── */

  /**
   * Register a hardware driver instance.
   * @param {IHardwareDriver} driver
   */
  registerDriver(driver) {
    if (!driver?.id || !driver?.type) {
      throw new Error('HAL.registerDriver: driver must have id and type');
    }
    if (this._drivers.has(driver.id)) {
      log.warn(`Driver "${driver.id}" already registered — skipping`);
      return;
    }
    this._drivers.set(driver.id, driver);
    this._emit('driverRegistered', { driverId: driver.id, type: driver.type });
    log.info(`Driver registered: ${driver.id} (${driver.type})`);
  }

  /**
   * Unregister and disconnect a driver.
   * @param {string} driverId
   */
  unregisterDriver(driverId) {
    const driver = this._drivers.get(driverId);
    if (!driver) return;
    try { driver.disconnect(); } catch (_) { /* ignore */ }
    this._drivers.delete(driverId);
    // Remove bindings that point to this driver
    for (const [rId, dId] of this._bindings) {
      if (dId === driverId) this._bindings.delete(rId);
    }
    this._emit('driverUnregistered', { driverId });
    log.info(`Driver unregistered: ${driverId}`);
  }

  /* ─── Robot ↔ Driver binding ───────────────────────────────────── */

  /**
   * Bind a robot to a specific hardware driver.
   * @param {string} robotId
   * @param {string} driverId
   */
  bindRobot(robotId, driverId) {
    if (!this._drivers.has(driverId)) {
      throw new Error(`HAL.bindRobot: driver "${driverId}" not found`);
    }
    this._bindings.set(robotId, driverId);
    log.info(`Robot "${robotId}" bound to driver "${driverId}"`);
  }

  /**
   * Unbind a robot from its driver.
   * @param {string} robotId
   */
  unbindRobot(robotId) {
    this._bindings.delete(robotId);
  }

  /**
   * Get the driver bound to a robot.
   * @param {string} robotId
   * @returns {IHardwareDriver|null}
   */
  getDriverForRobot(robotId) {
    const driverId = this._bindings.get(robotId);
    return driverId ? this._drivers.get(driverId) || null : null;
  }

  /* ─── Connection lifecycle ─────────────────────────────────────── */

  /**
   * Connect a specific driver.
   * @param {string} driverId
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async connectDriver(driverId) {
    const driver = this._drivers.get(driverId);
    if (!driver) return { success: false, error: 'Driver not found' };
    try {
      const result = await Promise.race([
        driver.connect(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Connection timeout')), ROSConfig.HAL_DRIVER_TIMEOUT_MS)
        ),
      ]);
      this._emit('driverConnected', { driverId });
      return result;
    } catch (err) {
      ErrorHandler.handle(err, 'HAL.connectDriver');
      return { success: false, error: err.message };
    }
  }

  /**
   * Disconnect a specific driver.
   * @param {string} driverId
   */
  disconnectDriver(driverId) {
    const driver = this._drivers.get(driverId);
    if (driver) {
      try { driver.disconnect(); } catch (_) { /* ignore */ }
      this._emit('driverDisconnected', { driverId });
    }
  }

  /**
   * Connect all registered drivers.
   * @returns {Promise<object>} Map of driverId → result
   */
  async connectAll() {
    const results = {};
    for (const [id] of this._drivers) {
      results[id] = await this.connectDriver(id);
    }
    return results;
  }

  /**
   * Disconnect all registered drivers.
   */
  disconnectAll() {
    for (const [id] of this._drivers) {
      this.disconnectDriver(id);
    }
  }

  /* ─── Data routing ─────────────────────────────────────────────── */

  /**
   * Send data to a robot's bound driver.
   * @param {string} robotId
   * @param {any}    payload
   */
  sendToRobot(robotId, payload) {
    const driver = this.getDriverForRobot(robotId);
    if (!driver) {
      log.warn(`No driver bound for robot "${robotId}"`);
      return;
    }
    try {
      driver.send(payload);
    } catch (err) {
      ErrorHandler.handle(err, 'HAL.sendToRobot');
    }
  }

  /**
   * Listen for data from a robot's bound driver.
   * @param {string}   robotId
   * @param {Function} callback
   * @returns {Function} Unsubscribe function.
   */
  listenToRobot(robotId, callback) {
    const driver = this.getDriverForRobot(robotId);
    if (!driver) {
      log.warn(`No driver bound for robot "${robotId}"`);
      return () => {};
    }
    return driver.onData(callback);
  }

  /* ─── Introspection ────────────────────────────────────────────── */

  /**
   * List all registered drivers.
   * @returns {object[]}
   */
  listDrivers() {
    return [...this._drivers.values()].map(d => ({
      id: d.id,
      type: d.type,
      status: d.getStatus(),
    }));
  }

  /**
   * List all robot ↔ driver bindings.
   * @returns {object[]}
   */
  listBindings() {
    return [...this._bindings.entries()].map(([robotId, driverId]) => ({
      robotId,
      driverId,
    }));
  }

  /* ─── Event system ─────────────────────────────────────────────── */

  /**
   * Subscribe to HAL events.
   * @param {string}   event
   * @param {Function} callback
   * @returns {Function} Unsubscribe.
   */
  on(event, callback) {
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(callback);
    return () => {
      const arr = this._listeners.get(event) || [];
      this._listeners.set(event, arr.filter(cb => cb !== callback));
    };
  }

  /** @private */
  _emit(event, data) {
    (this._listeners.get(event) || []).forEach(cb => {
      try { cb(data); } catch (e) { ErrorHandler.handle(e, 'HAL.emit'); }
    });
  }

  /* ─── Cleanup ──────────────────────────────────────────────────── */

  /** Destroy all drivers and clear state. */
  destroy() {
    this.disconnectAll();
    this._drivers.clear();
    this._bindings.clear();
    this._listeners.clear();
    log.info('HAL destroyed');
  }
}
