// src/ros2/DiagnosticsManager.js
/**
 * DiagnosticsManager — monitors per-robot health metrics and generates
 * health scores with warnings.
 *
 * Monitored metrics:
 *   CPU, RAM, Battery, Network, Sensor Status, Motor Status,
 *   Camera Status, ROS2 Health, Communication Errors
 *
 * Health score: 0–100 (100 = perfect health).
 * Thresholds come from constants/config.js.
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('DiagnosticsManager');

/**
 * @typedef {object} DiagnosticSnapshot
 * @property {number} cpu           — 0–100 %
 * @property {number} ram           — 0–100 %
 * @property {number} battery       — 0–100 %
 * @property {number} networkMs     — Latency in ms
 * @property {string} sensorStatus  — 'OK' | 'WARN' | 'ERROR'
 * @property {string} motorStatus   — 'OK' | 'WARN' | 'ERROR'
 * @property {string} cameraStatus  — 'OK' | 'WARN' | 'ERROR'
 * @property {string} ros2Health    — 'OK' | 'WARN' | 'ERROR'
 * @property {number} commErrors    — Total communication errors.
 * @property {number} healthScore   — Computed 0–100.
 * @property {string[]} warnings    — Human-readable warning strings.
 */

export class DiagnosticsManager {
  /**
   * @param {import('./MultiRobotRegistry').MultiRobotRegistry} registry
   * @param {import('./EventLogger').EventLogger}               eventLogger
   */
  constructor(registry, eventLogger) {
    /** @private */
    this._registry = registry;
    /** @private */
    this._logger = eventLogger;
    /**
     * robotId → DiagnosticSnapshot
     * @private
     */
    this._snapshots = {};
    /** @private */
    this._pollTimer = null;
    /** @private */
    this._listeners = [];
  }

  /* ─── Lifecycle ────────────────────────────────────────────────── */

  /** Start periodic diagnostic polling. */
  start() {
    this._pollTimer = setInterval(() => {
      this._poll();
    }, Config.DIAGNOSTICS_POLL_MS);
    log.info('Diagnostics polling started');
  }

  /** Stop polling. */
  stop() {
    if (this._pollTimer) clearInterval(this._pollTimer);
    this._pollTimer = null;
  }

  /* ─── Public API ───────────────────────────────────────────────── */

  /**
   * Get the latest diagnostic snapshot for a robot.
   * @param {string} robotId
   * @returns {DiagnosticSnapshot|null}
   */
  getSnapshot(robotId) {
    return this._snapshots[robotId] || null;
  }

  /**
   * Get snapshots for all robots.
   * @returns {Object<string, DiagnosticSnapshot>}
   */
  getAllSnapshots() {
    return { ...this._snapshots };
  }

  /**
   * Manually feed a diagnostic update (e.g. from a telemetry callback).
   * @param {string} robotId
   * @param {Partial<DiagnosticSnapshot>} metrics
   */
  update(robotId, metrics) {
    const prev = this._snapshots[robotId] || this._defaultSnapshot();
    const merged = { ...prev, ...metrics };
    const { score, warnings } = this._computeHealth(merged);
    merged.healthScore = score;
    merged.warnings = warnings;
    this._snapshots[robotId] = merged;

    // Notify UI listeners
    this._listeners.forEach(cb => {
      try { cb(robotId, merged); } catch (e) { ErrorHandler.handle(e, 'DiagnosticsManager.listener'); }
    });

    // Log warnings
    if (score < Config.HEALTH_SCORE_CRITICAL) {
      this._logger?.log('RobotError', { robotId, healthScore: score, warnings });
    }
  }

  /**
   * Subscribe to diagnostic updates.
   * @param {Function} callback — (robotId, snapshot) => void
   * @returns {Function} Unsubscribe.
   */
  onUpdate(callback) {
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

  /** @private */
  _poll() {
    const robots = this._registry.listRobots();
    robots.forEach(r => {
      // Derive diagnostic data from whatever telemetry the registry holds
      const t = r.telemetry || {};
      this.update(r.robotId, {
        battery: t.battery ?? null,
        cpu: t.cpu ?? null,
        networkMs: t.latency ?? null,
      });
    });
  }

  /** @private Compute a health score and warning list. */
  _computeHealth(snap) {
    let score = 100;
    const warnings = [];

    if (snap.battery !== null && snap.battery < 20) { score -= 30; warnings.push(`Low battery (${snap.battery}%)`); }
    else if (snap.battery !== null && snap.battery < 40) { score -= 10; }

    if (snap.cpu !== null && snap.cpu > 90) { score -= 20; warnings.push(`High CPU (${snap.cpu}%)`); }
    else if (snap.cpu !== null && snap.cpu > 70) { score -= 10; }

    if (snap.ram !== null && snap.ram > 90) { score -= 15; warnings.push(`High RAM (${snap.ram}%)`); }

    if (snap.networkMs !== null && snap.networkMs > 500) { score -= 15; warnings.push(`High latency (${snap.networkMs}ms)`); }

    if (snap.sensorStatus === 'ERROR')  { score -= 15; warnings.push('Sensor error'); }
    if (snap.motorStatus === 'ERROR')   { score -= 15; warnings.push('Motor error'); }
    if (snap.cameraStatus === 'ERROR')  { score -= 10; warnings.push('Camera error'); }
    if (snap.ros2Health === 'ERROR')     { score -= 20; warnings.push('ROS2 health error'); }

    if (snap.commErrors > 10)  { score -= 10; warnings.push(`${snap.commErrors} communication errors`); }

    return { score: Math.max(0, score), warnings };
  }

  /** @private */
  _defaultSnapshot() {
    return {
      cpu: null, ram: null, battery: null, networkMs: null,
      sensorStatus: 'OK', motorStatus: 'OK', cameraStatus: 'OK',
      ros2Health: 'OK', commErrors: 0, healthScore: 100, warnings: [],
    };
  }
}
