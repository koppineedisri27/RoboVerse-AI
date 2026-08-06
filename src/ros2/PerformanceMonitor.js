// src/ros2/PerformanceMonitor.js
/**
 * PerformanceMonitor — tracks FPS, memory usage, connection latency,
 * telemetry update rate, and render time.
 *
 * Stores a rolling history (configurable via Config.PERF_HISTORY_SIZE)
 * and emits periodic snapshots for UI consumption.
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';

const log = Logger.getLogger('PerformanceMonitor');

export class PerformanceMonitor {
  constructor() {
    /** @private */
    this._fps = 0;
    /** @private */
    this._memory = 0;
    /** @private */
    this._latency = 0;
    /** @private */
    this._telemetryRate = 0;
    /** @private */
    this._renderTime = 0;
    /** @private */
    this._history = [];
    /** @private */
    this._sampleTimer = null;
    /** @private */
    this._frameCount = 0;
    /** @private */
    this._lastFrameTime = 0;
    /** @private */
    this._telemetryCount = 0;
    /** @private */
    this._listeners = [];
    /** @private */
    this._rafId = null;
  }

  /* ─── Lifecycle ────────────────────────────────────────────────── */

  /** Start monitoring. */
  start() {
    this._lastFrameTime = performance.now();
    this._startFPSCounter();

    this._sampleTimer = setInterval(() => {
      this._sample();
    }, Config.PERF_SAMPLE_MS);

    log.info('Performance monitoring started');
  }

  /** Stop monitoring. */
  stop() {
    if (this._sampleTimer) clearInterval(this._sampleTimer);
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._sampleTimer = null;
    log.info('Performance monitoring stopped');
  }

  /* ─── External feeds ───────────────────────────────────────────── */

  /** Call this when a telemetry update is received. */
  recordTelemetryUpdate() {
    this._telemetryCount++;
  }

  /** Call this with the connection latency (ms). */
  recordLatency(ms) {
    this._latency = ms;
  }

  /** Call this with the last render time (ms). */
  recordRenderTime(ms) {
    this._renderTime = ms;
  }

  /* ─── Queries ──────────────────────────────────────────────────── */

  /** Get the latest performance snapshot. */
  getSnapshot() {
    return {
      fps: this._fps,
      memory: this._memory,
      latency: this._latency,
      telemetryRate: this._telemetryRate,
      renderTime: this._renderTime,
    };
  }

  /** Get the performance history (newest last). */
  getHistory() {
    return [...this._history];
  }

  /**
   * Subscribe to periodic snapshots.
   * @param {Function} callback — (snapshot) => void
   * @returns {Function} Unsubscribe.
   */
  onSnapshot(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  /** Tear down. */
  destroy() {
    this.stop();
    this._listeners = [];
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private FPS counter via requestAnimationFrame. */
  _startFPSCounter() {
    const tick = () => {
      this._frameCount++;
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  /** @private Periodic sampling. */
  _sample() {
    // FPS
    this._fps = Math.round(this._frameCount / (Config.PERF_SAMPLE_MS / 1000));
    this._frameCount = 0;

    // Memory (if available)
    if (performance.memory) {
      this._memory = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024)); // MB
    }

    // Telemetry rate
    this._telemetryRate = Math.round(this._telemetryCount / (Config.PERF_SAMPLE_MS / 1000));
    this._telemetryCount = 0;

    const snapshot = this.getSnapshot();

    // Store in history
    this._history.push({ ...snapshot, ts: Date.now() });
    if (this._history.length > Config.PERF_HISTORY_SIZE) this._history.shift();

    // Notify
    this._listeners.forEach(cb => {
      try { cb(snapshot); } catch (_) { /* swallow */ }
    });
  }
}
