// src/hal/drivers/CANBusDriver.js
/**
 * CANBusDriver — transport driver for CAN Bus communication.
 *
 * In a browser environment this simulates CAN frames.
 * In Node/Electron environments it can interface with socketcan or
 * USB-to-CAN adapters via a native addon.
 */

import { GenericDriver } from './GenericDriver';
import { ROSConfig } from '../../config/rosConfig';
import { Logger } from '../../ros2/Logger';

const log = Logger.getLogger('CANBusDriver');

export class CANBusDriver extends GenericDriver {
  /**
   * @param {object} opts
   * @param {string} opts.id        — Unique identifier.
   * @param {string} [opts.channel]  — CAN channel (e.g. 'can0').
   * @param {number} [opts.bitrate]  — Bitrate in bps.
   */
  constructor({ id, channel = 'can0', bitrate } = {}) {
    super({ id, type: 'canbus' });
    this.channel = channel;
    this.bitrate = bitrate || ROSConfig.HAL_CAN_BITRATE_DEFAULT;
    /** @private */
    this._simInterval = null;
    /** @private Simulated CAN frame counter */
    this._frameId = 0;
    this.meta = { channel: this.channel, bitrate: this.bitrate };
  }

  /** @override */
  async _doConnect() {
    // Check for native CAN support (Node/Electron only)
    if (typeof process !== 'undefined' && process.versions?.node) {
      log.info(`[${this.id}] Node environment detected — would init socketcan on ${this.channel}`);
      // In production: const can = require('socketcan'); this._socket = can.createRawChannel(this.channel);
    }
    // Browser: simulated
    log.info(`[${this.id}] Using simulated CAN bus (${this.channel} @ ${this.bitrate} bps)`);
    this._simulateConnection();
  }

  /** @override */
  _doDisconnect() {
    if (this._simInterval) {
      clearInterval(this._simInterval);
      this._simInterval = null;
    }
  }

  /** @override */
  _doSend(payload) {
    const frame = this._encodeFrame(payload);
    log.debug(`[${this.id}] TX CAN frame: ID=0x${frame.id.toString(16)} DLC=${frame.dlc}`);
    // In production: this._socket.send(frame);
  }

  /* ─── CAN frame helpers ────────────────────────────────────────── */

  /**
   * Encode a payload into a CAN-like frame object.
   * @param {any} payload
   * @returns {{id: number, dlc: number, data: number[], timestamp: number}}
   */
  _encodeFrame(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    return {
      id: 0x100 + (this._frameId++ % 0x700),
      dlc: Math.min(bytes.length, 8),
      data: Array.from(bytes.slice(0, 8)),
      timestamp: Date.now(),
    };
  }

  /**
   * Decode a CAN frame into a JS object.
   * @param {{id: number, dlc: number, data: number[], timestamp: number}} frame
   * @returns {object}
   */
  _decodeFrame(frame) {
    return {
      canId: `0x${frame.id.toString(16).toUpperCase()}`,
      dlc: frame.dlc,
      data: frame.data,
      timestamp: frame.timestamp,
    };
  }

  /** @private Simulate incoming CAN frames. */
  _simulateConnection() {
    this._simInterval = setInterval(() => {
      const frame = {
        id: 0x200 + Math.floor(Math.random() * 0x100),
        dlc: 8,
        data: Array.from({ length: 8 }, () => Math.floor(Math.random() * 256)),
        timestamp: Date.now(),
      };
      this._notifyData(this._decodeFrame(frame));
    }, 500);
  }
}
