/**
 * RobotAdapter.js
 * Abstract base class / interface for all robot communication adapters.
 * All concrete adapters must extend this class and implement every method.
 */

export class RobotAdapter {
  constructor(robotId, config = {}) {
    this.robotId = robotId;
    this.config = config;
    this.connected = false;
    this.latency = 0;
    this.packetLoss = 0;
    this.errorLog = [];
    this._eventListeners = {};
  }

  /** Connect to the robot/simulation. */
  async connect() {
    throw new Error(`[${this.constructor.name}] connect() not implemented.`);
  }

  /** Disconnect from the robot. */
  async disconnect() {
    throw new Error(`[${this.constructor.name}] disconnect() not implemented.`);
  }

  /**
   * Send a command to the robot.
   * @param {string} command - e.g. 'FORWARD', 'STOP', 'E_STOP'
   * @param {object} payload - optional additional data
   */
  async sendCommand(command, payload = {}) {
    throw new Error(`[${this.constructor.name}] sendCommand() not implemented.`);
  }

  /** Receive latest telemetry data from robot. */
  async receiveTelemetry() {
    throw new Error(`[${this.constructor.name}] receiveTelemetry() not implemented.`);
  }

  /** Get current connection status summary. */
  getStatus() {
    return {
      robotId: this.robotId,
      connected: this.connected,
      latency: this.latency,
      packetLoss: this.packetLoss,
      adapterType: this.constructor.name,
      errors: this.errorLog.slice(-5),
    };
  }

  /** Immediately halt all robot motion. */
  async emergencyStop() {
    return await this.sendCommand('E_STOP', { priority: 'CRITICAL' });
  }

  /** Subscribe to adapter events (e.g. 'telemetry', 'error', 'disconnected'). */
  on(event, callback) {
    if (!this._eventListeners[event]) this._eventListeners[event] = [];
    this._eventListeners[event].push(callback);
  }

  /** Emit an event to all listeners. */
  _emit(event, data) {
    (this._eventListeners[event] || []).forEach(cb => cb(data));
  }

  /** Log an internal error. */
  _logError(msg) {
    const entry = { msg, time: new Date().toISOString() };
    this.errorLog.push(entry);
    console.error(`[${this.constructor.name}:${this.robotId}] ERROR: ${msg}`);
    this._emit('error', entry);
  }
}

export default RobotAdapter;
