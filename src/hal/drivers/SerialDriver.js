// src/hal/drivers/SerialDriver.js
/**
 * SerialDriver — transport driver for serial (UART/USB) connections.
 *
 * Uses the Web Serial API when running in a browser, or a node-serialport
 * adapter when running in Node.js / Electron.
 *
 * Falls back to a simulated loopback when no serial hardware is detected.
 */

import { GenericDriver } from './GenericDriver';
import { ROSConfig } from '../../config/rosConfig';
import { Logger } from '../../ros2/Logger';

const log = Logger.getLogger('SerialDriver');

export class SerialDriver extends GenericDriver {
  /**
   * @param {object} opts
   * @param {string} opts.id        — Unique identifier.
   * @param {number} [opts.baudRate] — Baud rate (default from ROSConfig).
   * @param {string} [opts.portPath] — OS serial port path (e.g. '/dev/ttyUSB0').
   */
  constructor({ id, baudRate, portPath } = {}) {
    super({ id, type: 'serial' });
    this.baudRate = baudRate || ROSConfig.HAL_SERIAL_BAUD_DEFAULT;
    this.portPath = portPath || '';
    /** @private Web Serial API port handle */
    this._port = null;
    /** @private */
    this._reader = null;
    /** @private */
    this._readLoopActive = false;
    this.meta = { baudRate: this.baudRate, portPath: this.portPath };
  }

  /** @override */
  async _doConnect() {
    // Web Serial API (browser)
    if (typeof navigator !== 'undefined' && navigator.serial) {
      try {
        this._port = await navigator.serial.requestPort();
        await this._port.open({ baudRate: this.baudRate });
        this._startReadLoop();
        log.info(`[${this.id}] Serial port opened at ${this.baudRate} baud`);
        return;
      } catch (err) {
        log.warn(`[${this.id}] Web Serial unavailable or denied: ${err.message}`);
      }
    }
    // Fallback: simulated connection
    log.info(`[${this.id}] Using simulated serial (no hardware detected)`);
    this._simulateConnection();
  }

  /** @override */
  _doDisconnect() {
    this._readLoopActive = false;
    if (this._reader) {
      try { this._reader.cancel(); } catch (_) { /* ignore */ }
      this._reader = null;
    }
    if (this._port) {
      try { this._port.close(); } catch (_) { /* ignore */ }
      this._port = null;
    }
    if (this._simInterval) {
      clearInterval(this._simInterval);
      this._simInterval = null;
    }
  }

  /** @override */
  _doSend(payload) {
    if (this._port && this._port.writable) {
      const writer = this._port.writable.getWriter();
      const data = new TextEncoder().encode(JSON.stringify(payload) + '\n');
      writer.write(data).then(() => writer.releaseLock());
    } else {
      log.debug(`[${this.id}] Simulated send: ${JSON.stringify(payload).slice(0, 80)}`);
    }
  }

  /* ─── Private helpers ──────────────────────────────────────────── */

  /** @private Start reading from Web Serial readable stream. */
  async _startReadLoop() {
    if (!this._port?.readable) return;
    this._readLoopActive = true;
    const decoder = new TextDecoder();
    let buffer = '';

    while (this._readLoopActive && this._port?.readable) {
      try {
        this._reader = this._port.readable.getReader();
        while (this._readLoopActive) {
          const { value, done } = await this._reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          // Parse newline-delimited JSON
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (line.trim()) {
              try {
                this._notifyData(JSON.parse(line));
              } catch (_) {
                this._notifyData({ raw: line });
              }
            }
          }
        }
      } catch (err) {
        if (this._readLoopActive) log.warn(`[${this.id}] Read error: ${err.message}`);
      } finally {
        try { this._reader?.releaseLock(); } catch (_) { /* ignore */ }
      }
    }
  }

  /** @private Simulate periodic data for development. */
  _simulateConnection() {
    this._simInterval = setInterval(() => {
      this._notifyData({
        type: 'telemetry',
        timestamp: Date.now(),
        battery: 85 + Math.random() * 10,
        temperature: 35 + Math.random() * 5,
        motorCurrent: [0.2 + Math.random() * 0.1, 0.3 + Math.random() * 0.1],
      });
    }, 1000);
  }
}
