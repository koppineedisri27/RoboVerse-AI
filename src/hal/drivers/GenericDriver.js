// src/hal/drivers/GenericDriver.js
/**
 * GenericDriver — base driver class implementing the IHardwareDriver contract.
 *
 * Concrete transports (Serial, Ethernet, CAN) extend this class, overriding
 * `_doConnect()`, `_doDisconnect()`, and `_doSend()`.
 *
 * Provides shared event plumbing, status tracking, and error handling.
 */

import { Logger } from '../../ros2/Logger';
import { ErrorHandler } from '../../ros2/ErrorHandler';

const log = Logger.getLogger('GenericDriver');

export class GenericDriver {
  /**
   * @param {object} opts
   * @param {string} opts.id   — Unique driver identifier.
   * @param {string} opts.type — Transport type label.
   */
  constructor({ id, type = 'generic' } = {}) {
    if (!id) throw new Error('GenericDriver requires an id');
    this.id = id;
    this.type = type;

    /** @type {'disconnected'|'connecting'|'connected'|'error'} */
    this.state = 'disconnected';
    /** Connection metadata (varies by subclass). */
    this.meta = {};
    /** @private */
    this._dataCallbacks = [];
    /** Bytes sent/received counters. */
    this.stats = { bytesSent: 0, bytesReceived: 0, errors: 0 };
  }

  /* ─── IHardwareDriver contract ─────────────────────────────────── */

  /**
   * Open the transport connection.
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async connect() {
    if (this.state === 'connected') return { success: true };
    this.state = 'connecting';
    try {
      await this._doConnect();
      this.state = 'connected';
      log.info(`[${this.id}] Connected`);
      return { success: true };
    } catch (err) {
      this.state = 'error';
      this.stats.errors++;
      ErrorHandler.handle(err, `GenericDriver.${this.id}`);
      return { success: false, error: err.message };
    }
  }

  /** Close the transport. */
  disconnect() {
    try { this._doDisconnect(); } catch (_) { /* ignore */ }
    this.state = 'disconnected';
    log.info(`[${this.id}] Disconnected`);
  }

  /**
   * Send data through the transport.
   * @param {any} payload
   */
  send(payload) {
    if (this.state !== 'connected') {
      log.warn(`[${this.id}] Cannot send — not connected`);
      return;
    }
    try {
      this._doSend(payload);
      this.stats.bytesSent += JSON.stringify(payload).length;
    } catch (err) {
      this.stats.errors++;
      ErrorHandler.handle(err, `GenericDriver.${this.id}.send`);
    }
  }

  /**
   * Register a data callback.
   * @param {Function} callback
   * @returns {Function} Unsubscribe.
   */
  onData(callback) {
    this._dataCallbacks.push(callback);
    return () => {
      this._dataCallbacks = this._dataCallbacks.filter(cb => cb !== callback);
    };
  }

  /** Return current status snapshot. */
  getStatus() {
    return {
      id: this.id,
      type: this.type,
      state: this.state,
      stats: { ...this.stats },
      meta: { ...this.meta },
    };
  }

  /* ─── Protected (override in subclasses) ───────────────────────── */

  /** @protected */
  async _doConnect() {
    log.debug(`[${this.id}] Generic _doConnect (no-op)`);
  }

  /** @protected */
  _doDisconnect() {
    log.debug(`[${this.id}] Generic _doDisconnect (no-op)`);
  }

  /** @protected */
  _doSend(/* payload */) {
    log.debug(`[${this.id}] Generic _doSend (no-op)`);
  }

  /**
   * Called by subclasses when data arrives from the hardware.
   * @protected
   * @param {any} data
   */
  _notifyData(data) {
    this.stats.bytesReceived += JSON.stringify(data).length;
    this._dataCallbacks.forEach(cb => {
      try { cb(data); } catch (e) { ErrorHandler.handle(e, `GenericDriver.${this.id}.onData`); }
    });
  }
}
