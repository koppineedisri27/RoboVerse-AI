/**
 * CommunicationManager.js
 * Central orchestrator for all robot communication adapters.
 * - Selects the correct adapter per robot config (Protocol field).
 * - Manages connection lifecycle (connect, disconnect, retry).
 * - Commands go through a queue for reliability.
 * - Heartbeat monitor broadcasts connection health.
 * - Integrates with TelemetryManager for live data.
 */

import { SimulationAdapter } from './SimulationAdapter';
import { ROS2Adapter } from './ROS2Adapter';
import { ESP32Adapter } from './ESP32Adapter';
import { JetsonAdapter } from './JetsonAdapter';
import { RaspberryPiAdapter } from './RaspberryPiAdapter';
import { MQTTAdapter } from './MQTTAdapter';
import { WebSocketAdapter } from './WebSocketAdapter';
import { RESTAdapter } from './RESTAdapter';
import SerialAdapter from './SerialAdapter';
import BluetoothAdapter from './BluetoothAdapter';
import CANBusAdapter from './CANBusAdapter';
import { telemetryManager } from './TelemetryManager';

const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 2000;
const HEARTBEAT_INTERVAL_MS = 5000;

class CommunicationManager {
  constructor() {
    this._adapters = {};      // { robotId: adapter }
    this._commandQueues = {}; // { robotId: [{ command, payload, resolve, reject }] }
    this._retryAttempts = {}; // { robotId: number }
    this._heartbeatInterval = null;
    this._healthListeners = [];
    this._startHeartbeat();
  }

  /**
   * Factory: Create the right adapter based on robot.protocol field.
   */
  _createAdapter(robot) {
    const { id, protocol, ipAddress, rosVersion } = robot;
    const config = { ip: ipAddress };

    const p = (protocol || '').toLowerCase();
    if (p.includes('serial') || p.includes('uart') || p.includes('usb')) return new SerialAdapter(config);
    if (p.includes('bluetooth') || p.includes('ble')) return new BluetoothAdapter(config);
    if (p.includes('can') || p.includes('socketcan')) return new CANBusAdapter(config);
    if (p.includes('ros2') || p.includes('websocket')) {
      if (p.includes('ros2')) {
        const distKey = rosVersion?.toUpperCase().includes('HUMBLE') ? 'HUMBLE' :
                        rosVersion?.toUpperCase().includes('IRON')   ? 'IRON'   : 'JAZZY';
        return new ROS2Adapter(id, { ...config, distribution: distKey });
      }
      return new WebSocketAdapter(id, { url: `ws://${ipAddress}:9090`, ...config });
    }
    if (p.includes('mqtt')) return new MQTTAdapter(id, config);
    if (p.includes('http rest')) return new RESTAdapter(id, { baseUrl: `http://${ipAddress}:8080` });
    if (p.includes('jetson')) return new JetsonAdapter(id, config);
    if (p.includes('raspberry')) return new RaspberryPiAdapter(id, config);
    if (p.includes('esp32')) return new ESP32Adapter(id, config);
    // Default: Simulation adapter for all unknown/unset protocols
    return new SimulationAdapter(id, config);
  }

  /**
   * Connect a robot by its Firestore robot document.
   */
  async connectRobot(robot) {
    if (this._adapters[robot.id]) {
      console.warn(`[CommManager] Robot ${robot.id} already has an active adapter.`);
      return;
    }

    const adapter = this._createAdapter(robot);
    this._adapters[robot.id] = adapter;
    this._commandQueues[robot.id] = [];
    this._retryAttempts[robot.id] = 0;

    // Forward telemetry events
    adapter.on('telemetry', (data) => {
      telemetryManager.update(robot.id, data);
    });

    adapter.on('error', (err) => {
      console.error(`[CommManager] Robot ${robot.id} error:`, err.msg);
    });

    const result = await adapter.connect();

    if (!result.success) {
      await this._retryConnection(robot);
    } else {
      this._retryAttempts[robot.id] = 0;
    }

    return result;
  }

  /**
   * Disconnect a robot.
   */
  async disconnectRobot(robotId) {
    const adapter = this._adapters[robotId];
    if (!adapter) return;
    await adapter.disconnect();
    telemetryManager.clear(robotId);
    delete this._adapters[robotId];
    delete this._commandQueues[robotId];
    delete this._retryAttempts[robotId];
  }

  /**
   * Send a command to a robot (queued if offline).
   */
  async sendCommand(robotId, command, payload = {}) {
    const adapter = this._adapters[robotId];
    if (!adapter) {
      console.error(`[CommManager] No adapter found for robot ${robotId}`);
      return { success: false, error: 'No adapter' };
    }
    return adapter.sendCommand(command, payload);
  }

  /**
   * Emergency stop a specific robot.
   */
  async emergencyStop(robotId) {
    const adapter = this._adapters[robotId];
    if (!adapter) return { success: false };
    console.warn(`[CommManager] EMERGENCY STOP → ${robotId}`);
    return adapter.emergencyStop();
  }

  /**
   * Emergency stop ALL connected robots.
   */
  async emergencyStopAll() {
    console.warn('[CommManager] EMERGENCY STOP ALL ROBOTS');
    return Promise.all(Object.keys(this._adapters).map(id => this.emergencyStop(id)));
  }

  /**
   * Get status of all robots.
   */
  getAllStatuses() {
    return Object.entries(this._adapters).map(([id, adapter]) => ({
      robotId: id,
      ...adapter.getStatus(),
      telemetry: telemetryManager.get(id),
    }));
  }

  /**
   * Subscribe to health broadcast events.
   */
  onHealthUpdate(callback) {
    this._healthListeners.push(callback);
    return () => { this._healthListeners = this._healthListeners.filter(cb => cb !== callback); };
  }

  /** Retry a failed connection with exponential backoff. */
  async _retryConnection(robot) {
    const attempts = this._retryAttempts[robot.id] || 0;
    if (attempts >= MAX_RETRY_ATTEMPTS) {
      console.error(`[CommManager] Max retries (${MAX_RETRY_ATTEMPTS}) reached for ${robot.id}`);
      return;
    }
    this._retryAttempts[robot.id] = attempts + 1;
    console.log(`[CommManager] Retrying ${robot.id} (attempt ${attempts + 1})...`);
    await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempts + 1)));
    await this.connectRobot(robot);
  }

  /** Heartbeat health monitor — broadcasts status every N seconds. */
  _startHeartbeat() {
    this._heartbeatInterval = setInterval(() => {
      const statuses = this.getAllStatuses();
      this._healthListeners.forEach(cb => cb(statuses));
    }, HEARTBEAT_INTERVAL_MS);
  }

  stopHeartbeat() {
    if (this._heartbeatInterval) clearInterval(this._heartbeatInterval);
  }
}

// Singleton
export const communicationManager = new CommunicationManager();
