/**
 * WebSocketAdapter.js
 * Generic WebSocket communication adapter.
 * Can be reused by ROS2, Jetson, and custom robot bridges.
 */

import { RobotAdapter } from './RobotAdapter';

export class WebSocketAdapter extends RobotAdapter {
  constructor(robotId, config = {}) {
    super(robotId, { url: 'ws://localhost:9090', ...config });
    this.adapterType = 'WebSocket';
    this._ws = null;
    this._pingInterval = null;
    this._messageQueue = [];
  }

  async connect() {
    const url = this.config.url;
    console.log(`[WebSocketAdapter:${this.robotId}] Connecting to ${url}...`);

    return new Promise((resolve) => {
      try {
        this._ws = new WebSocket(url);

        this._ws.onopen = () => {
          this.connected = true;
          this._startPing();
          this._flushQueue();
          this._emit('connected', this.getStatus());
          console.log(`[WebSocketAdapter:${this.robotId}] Connected.`);
          resolve({ success: true });
        };

        this._ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            this._handleMessage(msg);
          } catch (_) {}
        };

        this._ws.onerror = (err) => {
          this._logError(`WebSocket error: ${err.message || 'Unknown'}`);
          resolve({ success: false, error: err.message });
        };

        this._ws.onclose = () => {
          this.connected = false;
          this._stopPing();
          this._emit('disconnected', this.getStatus());
          console.log(`[WebSocketAdapter:${this.robotId}] Disconnected.`);
        };

        // Timeout fallback
        setTimeout(() => {
          if (!this.connected) {
            this._logError('Connection timeout.');
            resolve({ success: false, error: 'Connection timeout' });
          }
        }, this.config.timeout || 5000);
      } catch (err) {
        this._logError(`Failed to create WebSocket: ${err.message}`);
        resolve({ success: false, error: err.message });
      }
    });
  }

  async disconnect() {
    this._stopPing();
    if (this._ws) this._ws.close();
    this.connected = false;
    return { success: true };
  }

  async sendCommand(command, payload = {}) {
    const msg = JSON.stringify({ op: 'command', command, payload, robotId: this.robotId });

    if (!this.connected || !this._ws || this._ws.readyState !== WebSocket.OPEN) {
      this._messageQueue.push(msg);
      console.warn(`[WebSocketAdapter:${this.robotId}] Queued: ${command}`);
      return { success: false, queued: true };
    }

    this._ws.send(msg);
    this._emit('commandSent', { command, payload });
    return { success: true, command, acknowledged: false };
  }

  async receiveTelemetry() {
    // Telemetry arrives via onmessage callback, pushed via events
    return null;
  }

  _handleMessage(msg) {
    if (msg.op === 'telemetry') {
      this.latency = msg.latency || this.latency;
      this._emit('telemetry', msg.data);
    } else if (msg.op === 'ack') {
      this._emit('ack', msg);
    } else if (msg.op === 'pong') {
      const now = Date.now();
      this.latency = now - (msg.sentAt || now);
    }
  }

  _startPing() {
    this._pingInterval = setInterval(() => {
      if (this._ws && this._ws.readyState === WebSocket.OPEN) {
        this._ws.send(JSON.stringify({ op: 'ping', sentAt: Date.now() }));
      }
    }, 2000);
  }

  _stopPing() {
    if (this._pingInterval) clearInterval(this._pingInterval);
  }

  _flushQueue() {
    while (this._messageQueue.length > 0 && this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._ws.send(this._messageQueue.shift());
    }
  }
}
