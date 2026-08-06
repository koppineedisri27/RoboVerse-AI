// src/ros2/ROSBridgeClient.js
/**
 * ROSBridgeClient — low-level WebSocket client for the rosbridge_server protocol.
 *
 * Implements rosbridge v2.0 JSON protocol over WebSocket.
 * Handles heartbeat (ping/pong), auto-reconnect with exponential back-off,
 * a pending-message queue, and event broadcasting.
 *
 * This is a pure protocol layer — it knows nothing about ROS2 distributions,
 * robot types, or application logic.
 *
 * @example
 *   const client = new ROSBridgeClient('ws://192.168.1.10:9090');
 *   await client.connect();
 *   client.on('publish', msg => console.log(msg));
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('ROSBridgeClient');

export const ROSBRIDGE_PROTOCOL = '2.0';

export class ROSBridgeClient {
  /**
   * @param {string} [url] - WebSocket URL of the rosbridge server.
   */
  constructor(url) {
    this.url = url || Config.ROS_BRIDGE_URL;
    /** @type {WebSocket|null} */
    this.ws = null;
    this.isConnected = false;
    this.latency = 0;
    this.reconnectAttempts = 0;

    /** @private */
    this._messageHandlers = {};   // op → [callback]
    /** @private */
    this._idHandlers = {};        // request-id → callback
    /** @private */
    this._pingInterval = null;
    /** @private */
    this._reconnectTimer = null;
    /** @private */
    this._eventListeners = {};
    /** @private */
    this._pendingSends = [];
    /** @private */
    this._userDisconnected = false;
  }

  /* ─── Public API ───────────────────────────────────────────────── */

  /**
   * Establish WebSocket connection to rosbridge_server.
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  connect() {
    return new Promise((resolve) => {
      this._userDisconnected = false;
      log.info(`Connecting to ${this.url} …`);

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          log.info('✅ Connected');
          this._startHeartbeat();
          this._flushPendingQueue();
          this._emit('connected', { url: this.url });
          resolve({ success: true });
        };

        this.ws.onmessage = (event) => {
          try {
            this._route(JSON.parse(event.data));
          } catch (e) {
            ErrorHandler.handle(e, 'ROSBridgeClient', { raw: event.data });
          }
        };

        this.ws.onerror = (err) => {
          ErrorHandler.handle(err, 'ROSBridgeClient');
          this._emit('error', { error: err });
          resolve({ success: false, error: 'WebSocket error' });
        };

        this.ws.onclose = () => {
          const wasConnected = this.isConnected;
          this.isConnected = false;
          this._stopHeartbeat();
          if (wasConnected) log.warn('Connection closed');
          this._emit('disconnected', {});
          if (!this._userDisconnected) this._scheduleReconnect();
        };

        // Timeout guard
        setTimeout(() => {
          if (!this.isConnected) {
            log.warn('Connection timeout');
            resolve({ success: false, error: 'Timeout' });
          }
        }, Config.ROS_BRIDGE_TIMEOUT_MS);

      } catch (err) {
        ErrorHandler.handle(err, 'ROSBridgeClient');
        resolve({ success: false, error: err.message, simulated: true });
      }
    });
  }

  /**
   * Gracefully disconnect. Suppresses auto-reconnect.
   */
  disconnect() {
    this._userDisconnected = true;
    clearTimeout(this._reconnectTimer);
    this._stopHeartbeat();
    if (this.ws) {
      try { this.ws.close(); } catch (_) { /* ignore */ }
    }
    this.isConnected = false;
    log.info('Disconnected by user');
  }

  /**
   * Send a rosbridge protocol message object.
   * If not connected, the message is queued and flushed on reconnect.
   * @param {object} message
   */
  send(message) {
    const payload = JSON.stringify(message);
    if (this.isConnected && this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(payload);
    } else {
      this._pendingSends.push(payload);
    }
  }

  /**
   * Register a handler for a specific rosbridge op type (e.g. 'publish').
   * @param {string}   op
   * @param {Function} callback
   */
  on(op, callback) {
    if (!this._messageHandlers[op]) this._messageHandlers[op] = [];
    this._messageHandlers[op].push(callback);
  }

  /**
   * Remove a previously registered op handler.
   * @param {string}   op
   * @param {Function} callback
   */
  off(op, callback) {
    if (!this._messageHandlers[op]) return;
    this._messageHandlers[op] = this._messageHandlers[op].filter(cb => cb !== callback);
  }

  /**
   * Register a one-time ID-based response handler (for service call results).
   * @param {string}   id
   * @param {Function} callback
   */
  onResponse(id, callback) {
    this._idHandlers[id] = callback;
  }

  /**
   * Subscribe to lifecycle events: 'connected', 'disconnected', 'error', 'heartbeat'.
   * @param {string}   event
   * @param {Function} callback
   * @returns {Function} Unsubscribe function.
   */
  onEvent(event, callback) {
    if (!this._eventListeners[event]) this._eventListeners[event] = [];
    this._eventListeners[event].push(callback);
    return () => {
      this._eventListeners[event] = (this._eventListeners[event] || []).filter(cb => cb !== callback);
    };
  }

  /**
   * Return current connection status snapshot.
   * @returns {{url: string, connected: boolean, latency: number, reconnectAttempts: number, pendingMessages: number}}
   */
  getStatus() {
    return {
      url: this.url,
      connected: this.isConnected,
      latency: this.latency,
      reconnectAttempts: this.reconnectAttempts,
      pendingMessages: this._pendingSends.length,
    };
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** Route an incoming rosbridge message. */
  _route(msg) {
    // ID-based one-shot responses
    if (msg.id && this._idHandlers[msg.id]) {
      this._idHandlers[msg.id](msg);
      delete this._idHandlers[msg.id];
      return;
    }
    // Op-based routing
    if (msg.op && this._messageHandlers[msg.op]) {
      this._messageHandlers[msg.op].forEach(cb => {
        try { cb(msg); } catch (e) { ErrorHandler.handle(e, 'ROSBridgeClient.route'); }
      });
    }
    // Heartbeat pong
    if (msg.op === 'pong') {
      this.latency = Date.now() - (msg.sentAt || Date.now());
      this._emit('heartbeat', { latency: this.latency });
    }
  }

  _startHeartbeat() {
    this._pingInterval = setInterval(() => {
      this.send({ op: 'ping', sentAt: Date.now() });
    }, Config.ROS_BRIDGE_HEARTBEAT_MS);
  }

  _stopHeartbeat() {
    if (this._pingInterval) { clearInterval(this._pingInterval); this._pingInterval = null; }
  }

  _scheduleReconnect() {
    if (this.reconnectAttempts >= Config.ROS_BRIDGE_MAX_RECONNECTS) {
      log.warn('Max reconnect attempts reached');
      return;
    }
    this.reconnectAttempts++;
    const delay = Config.ROS_BRIDGE_RECONNECT_DELAY * this.reconnectAttempts;
    log.info(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${Config.ROS_BRIDGE_MAX_RECONNECTS})…`);
    this._reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  _flushPendingQueue() {
    while (this._pendingSends.length > 0 && this.isConnected) {
      try { this.ws.send(this._pendingSends.shift()); } catch (e) { ErrorHandler.handle(e, 'ROSBridgeClient.flush'); break; }
    }
  }

  _emit(event, data) {
    (this._eventListeners[event] || []).forEach(cb => {
      try { cb(data); } catch (e) { ErrorHandler.handle(e, 'ROSBridgeClient.emit'); }
    });
  }
}
