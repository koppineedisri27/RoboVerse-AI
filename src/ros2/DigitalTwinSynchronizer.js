// src/ros2/DigitalTwinSynchronizer.js
/**
 * DigitalTwinSynchronizer — bridges the 3D simulation scene with real
 * robot data via Firestore and/or direct ROS2 topics.
 *
 * Supports three synchronisation modes:
 *   • Simulation-Only  — data flows from SimulationAdapter only.
 *   • Hardware-Only    — data flows from real-robot ROS2 topics only.
 *   • Hybrid           — both sources merged; hardware telemetry wins on conflict.
 *
 * On failure, retries with exponential back-off without freezing the UI.
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('DigitalTwinSynchronizer');

/** Synchronisation modes. */
export const SyncMode = Object.freeze({
  SIMULATION_ONLY: 'SimulationOnly',
  HARDWARE_ONLY:   'HardwareOnly',
  HYBRID:          'Hybrid',
});

export class DigitalTwinSynchronizer {
  /**
   * @param {import('./MultiRobotRegistry').MultiRobotRegistry} registry
   * @param {object|null}                                       firestore
   */
  constructor(registry, firestore) {
    /** @private */
    this._registry = registry;
    /** @private */
    this._db = firestore;
    /** Current sync mode. */
    this.mode = SyncMode.SIMULATION_ONLY;
    /** @private */
    this._syncTimer = null;
    /** @private */
    this._retryCount = 0;
    /** @private */
    this._listeners = [];
    /**
     * robotId → { simulation: object|null, hardware: object|null }
     * @private
     */
    this._sources = {};
  }

  /* ─── Lifecycle ────────────────────────────────────────────────── */

  /**
   * Start the synchronisation loop.
   * @param {string} [mode] — One of SyncMode values. Defaults to current mode.
   */
  start(mode) {
    if (mode) this.mode = mode;
    this._retryCount = 0;
    this._syncTimer = setInterval(() => this._tick(), Config.SYNC_INTERVAL_MS);
    log.info(`Started in ${this.mode} mode`);
  }

  /** Stop synchronisation. */
  stop() {
    if (this._syncTimer) clearInterval(this._syncTimer);
    this._syncTimer = null;
    log.info('Stopped');
  }

  /**
   * Switch sync mode at runtime.
   * @param {string} mode — One of SyncMode values.
   */
  setMode(mode) {
    if (!Object.values(SyncMode).includes(mode)) {
      log.warn(`Invalid sync mode: ${mode}`);
      return;
    }
    this.mode = mode;
    log.info(`Mode changed → ${mode}`);
  }

  /* ─── Data Ingestion ───────────────────────────────────────────── */

  /**
   * Feed simulation-side data for a robot.
   * @param {string} robotId
   * @param {object} state — { pose, jointStates, velocity, … }
   */
  feedSimulation(robotId, state) {
    if (!this._sources[robotId]) this._sources[robotId] = { simulation: null, hardware: null };
    this._sources[robotId].simulation = state;
  }

  /**
   * Feed hardware-side (real robot) data for a robot.
   * @param {string} robotId
   * @param {object} state
   */
  feedHardware(robotId, state) {
    if (!this._sources[robotId]) this._sources[robotId] = { simulation: null, hardware: null };
    this._sources[robotId].hardware = state;
  }

  /* ─── Query ────────────────────────────────────────────────────── */

  /**
   * Get the merged state for a robot under the current mode.
   * @param {string} robotId
   * @returns {object|null}
   */
  getMergedState(robotId) {
    const src = this._sources[robotId];
    if (!src) return null;

    switch (this.mode) {
      case SyncMode.SIMULATION_ONLY:
        return src.simulation;
      case SyncMode.HARDWARE_ONLY:
        return src.hardware;
      case SyncMode.HYBRID:
        // Hardware wins on conflict
        return { ...(src.simulation || {}), ...(src.hardware || {}) };
      default:
        return src.simulation;
    }
  }

  /**
   * Subscribe to sync updates.
   * @param {Function} callback — (robotId, mergedState) => void
   * @returns {Function} Unsubscribe.
   */
  onSync(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  /** Tear down. */
  destroy() {
    this.stop();
    this._listeners = [];
    log.info('Destroyed');
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private Main sync tick. */
  _tick() {
    try {
      const robots = this._registry.listRobots();
      robots.forEach(r => {
        const merged = this.getMergedState(r.robotId);
        if (!merged) return;

        // Push merged state to registry
        this._registry.updateRobot(r.robotId, { telemetry: merged });

        // Notify UI
        this._listeners.forEach(cb => {
          try { cb(r.robotId, merged); } catch (e) { ErrorHandler.handle(e, 'DigitalTwinSynchronizer.listener'); }
        });

        // Write to Firestore (best-effort)
        this._persistToFirestore(r.robotId, merged);
      });
      this._retryCount = 0;
    } catch (e) {
      ErrorHandler.handle(e, 'DigitalTwinSynchronizer._tick');
      this._handleSyncFailure();
    }
  }

  /** @private Exponential back-off on failure. */
  _handleSyncFailure() {
    this._retryCount++;
    if (this._retryCount >= Config.SYNC_MAX_RETRIES) {
      log.warn('Max sync retries reached — stopping sync loop');
      this.stop();
      return;
    }
    const delay = Config.SYNC_RETRY_DELAY_MS * this._retryCount;
    log.info(`Sync retry in ${delay}ms (attempt ${this._retryCount}/${Config.SYNC_MAX_RETRIES})`);
    this.stop();
    setTimeout(() => this.start(), delay);
  }

  /** @private */
  async _persistToFirestore(robotId, state) {
    if (!this._db) return;
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(this._db, 'robots', robotId), {
        digitalTwin: state,
        lastTwinSync: Date.now(),
      });
    } catch (e) {
      // swallow — best-effort
    }
  }
}
