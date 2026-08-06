// src/hal/drivers/EthernetDriver.js
/**
 * EthernetDriver — transport driver for TCP/UDP Ethernet connections.
 *
 * In a browser environment it falls back to WebSocket transport.
 * In Node/Electron it can use raw TCP/UDP sockets.
 */

import { GenericDriver } from './GenericDriver';
import { ROSConfig } from '../../config/rosConfig';
import { Logger } from '../../ros2/Logger';

const log = Logger.getLogger('EthernetDriver');

export class EthernetDriver extends GenericDriver {
  /**
   * @param {object} opts
   * @param {string} opts.id     — Unique identifier.
   * @param {string} [opts.host] — Remote host (default 'localhost').
   * @param {number} [opts.port] — Remote port.
   * @param {string} [opts.protocol] — 'tcp' | 'udp' | 'ws' (default 'ws').
   */
  constructor({ id, host = 'localhost', port, protocol = 'ws' } = {}) {
    super({ id, type: 'ethernet' });
    this.host = host;
    this.port = port || ROSConfig.HAL_ETHERNET_PORT_DEFAULT;
    this.protocol = protocol;
    /** @private */
    this._socket = null;
    /** @private */
    this._simInterval = null;
    this.meta = { host: this.host, port: this.port, protocol: this.protocol };
  }

  /** @override */
  async _doConnect() {
    if (this.protocol === 'ws' || typeof WebSocket !== 'undefined') {
      return this._connectWebSocket();
    }
    // Fallback: simulated
    log.info(`[${this.id}] Using simulated ethernet (browser — no raw TCP)`);
    this._simulateConnection();
  }

  /** @override */
  _doDisconnect() {
    if (this._socket) {
      try { this._socket.close(); } catch (_) { /* ignore */ }
      this._socket = null;
    }
    if (this._simInterval) {
      clearInterval(this._simInterval);
      this._simInterval = null;
    }
  }

  /** @override */
  _doSend(payload) {
    if (this._socket && this._socket.readyState === WebSocket.OPEN) {
      this._socket.send(JSON.stringify(payload));
    } else {
      log.debug(`[${this.id}] Simulated send: ${JSON.stringify(payload).slice(0, 80)}`);
    }
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private Connect via WebSocket. */
  _connectWebSocket() {
    return new Promise((resolve, reject) => {
      const url = `ws://${this.host}:${this.port}`;
      try {
        this._socket = new WebSocket(url);

        this._socket.onopen = () => {
          log.info(`[${this.id}] WebSocket connected to ${url}`);
          resolve();
        };
        this._socket.onmessage = (evt) => {
          try {
            this._notifyData(JSON.parse(evt.data));
          } catch (_) {
            this._notifyData({ raw: evt.data });
          }
        };
        this._socket.onerror = (err) => {
          log.warn(`[${this.id}] WebSocket error`);
          reject(err);
        };
        this._socket.onclose = () => {
          log.info(`[${this.id}] WebSocket closed`);
        };

        // Timeout
        setTimeout(() => {
          if (this._socket?.readyState !== WebSocket.OPEN) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, ROSConfig.HAL_DRIVER_TIMEOUT_MS);
      } catch (err) {
        // WebSocket constructor failure — fallback to simulation
        log.warn(`[${this.id}] WebSocket unavailable, simulating`);
        this._simulateConnection();
        resolve();
      }
    });
  }

  /** @private Simulate periodic data for development. */
  _simulateConnection() {
    this._simInterval = setInterval(() => {
      this._notifyData({
        type: 'ethernet_telemetry',
        timestamp: Date.now(),
        packetLoss: Math.random() * 0.5,
        rtt: 1 + Math.random() * 5,
        throughput: 900 + Math.random() * 100,
      });
    }, 1000);
  }
}
