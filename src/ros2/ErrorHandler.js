// src/ros2/ErrorHandler.js
/**
 * ErrorHandler — global, non-crashing error boundary for the ROS2 subsystem.
 *
 * Every exception caught anywhere in the ros2/ package is routed through
 * ErrorHandler.handle(), which:
 *   1. Logs the error via Logger.
 *   2. Stores it in an in-memory ring buffer (accessible via getRecent()).
 *   3. Emits an 'error' event so the UI can display a toast / banner.
 *   4. NEVER re-throws — the UI must remain responsive at all times.
 *
 * @example
 *   import { ErrorHandler } from './ErrorHandler';
 *   try { dangerousThing(); } catch (e) { ErrorHandler.handle(e, 'MyModule'); }
 */

import { Logger } from './Logger';

const log = Logger.getLogger('ErrorHandler');
const MAX_HISTORY = 200;

class _ErrorHandler {
  constructor() {
    /** @type {Array<{ts: number, module: string, message: string, stack: string|undefined}>} */
    this._history = [];
    /** @type {Array<Function>} */
    this._listeners = [];
  }

  /**
   * Handle an error without crashing.
   * @param {Error|string} error
   * @param {string}       [module='Unknown'] - Originating module name.
   * @param {object}       [meta={}]          - Extra context for diagnostics.
   */
  handle(error, module = 'Unknown', meta = {}) {
    const message = error instanceof Error ? error.message : String(error);
    const stack   = error instanceof Error ? error.stack   : undefined;

    const entry = {
      ts: Date.now(),
      module,
      message,
      stack,
      ...meta,
    };

    log.error(`[${module}]`, message, meta);

    this._history.push(entry);
    if (this._history.length > MAX_HISTORY) this._history.shift();

    this._listeners.forEach(cb => {
      try { cb(entry); } catch (_) { /* swallow listener errors */ }
    });
  }

  /**
   * Subscribe to error events.
   * @param {Function} callback
   * @returns {Function} Unsubscribe function.
   */
  onError(callback) {
    this._listeners.push(callback);
    return () => {
      this._listeners = this._listeners.filter(cb => cb !== callback);
    };
  }

  /**
   * Return recent errors (newest last).
   * @param {number} [count=50]
   * @returns {Array}
   */
  getRecent(count = 50) {
    return this._history.slice(-count);
  }

  /** Clear all stored errors. */
  clear() {
    this._history = [];
  }
}

/** Singleton instance. */
export const ErrorHandler = new _ErrorHandler();
