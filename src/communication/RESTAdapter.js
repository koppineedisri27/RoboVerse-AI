/**
 * RESTAdapter.js
 * HTTP REST API communication adapter.
 * Sends commands via HTTP and polls telemetry.
 */

import { RobotAdapter } from './RobotAdapter';

export class RESTAdapter extends RobotAdapter {
  constructor(robotId, config = {}) {
    super(robotId, { baseUrl: 'http://localhost:8080', ...config });
    this.adapterType = 'REST';
    this._pollInterval = null;
  }

  async connect() {
    try {
      const res = await fetch(`${this.config.baseUrl}/api/robot/${this.robotId}/ping`, {
        signal: AbortSignal.timeout(this.config.timeout || 3000),
      });
      if (res.ok) {
        this.connected = true;
        this._startPolling();
        this._emit('connected', this.getStatus());
        return { success: true };
      }
      this._logError(`Ping failed with status ${res.status}`);
      return { success: false };
    } catch (err) {
      this._logError(`Connection failed: ${err.message}`);
      this.connected = false;
      return { success: false, error: err.message };
    }
  }

  async disconnect() {
    this._stopPolling();
    this.connected = false;
    this._emit('disconnected', this.getStatus());
    return { success: true };
  }

  async sendCommand(command, payload = {}) {
    try {
      const before = Date.now();
      const res = await fetch(`${this.config.baseUrl}/api/robot/${this.robotId}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, payload }),
        signal: AbortSignal.timeout(3000),
      });
      this.latency = Date.now() - before;
      const data = await res.json();
      this._emit('commandSent', { command, payload });
      return { success: res.ok, ...data };
    } catch (err) {
      this._logError(`sendCommand failed: ${err.message}`);
      return { success: false, error: err.message };
    }
  }

  async receiveTelemetry() {
    try {
      const res = await fetch(`${this.config.baseUrl}/api/robot/${this.robotId}/telemetry`, {
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      this._logError(`receiveTelemetry failed: ${err.message}`);
      return null;
    }
  }

  _startPolling(intervalMs = 2000) {
    this._pollInterval = setInterval(async () => {
      const data = await this.receiveTelemetry();
      if (data) this._emit('telemetry', data);
    }, intervalMs);
  }

  _stopPolling() {
    if (this._pollInterval) clearInterval(this._pollInterval);
  }
}
