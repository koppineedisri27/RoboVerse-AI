/**
 * SimulationAdapter.js
 * Adapter for connecting to the in-browser 3D simulation (React Three Fiber scene).
 * Syncs robot pose, mission execution state, and telemetry with the SimulationPage.
 */

import { RobotAdapter } from './RobotAdapter';
import { updateRobot } from '../services/robotService';

export class SimulationAdapter extends RobotAdapter {
  constructor(robotId, config = {}) {
    super(robotId, config);
    this.adapterType = 'Simulation';
    this._telemetryInterval = null;
    this._mockBattery = 100;
    this._mockCPU = Math.random() * 40 + 20;
    this._mockTemp = Math.random() * 20 + 35;
    this._pose = { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 };
    this._velocity = { linear: 0, angular: 0 };
  }

  async connect() {
    console.log(`[SimulationAdapter:${this.robotId}] Connecting to simulation...`);
    await this._delay(200); // Simulate handshake
    this.connected = true;
    this.latency = Math.floor(Math.random() * 5) + 1;
    this._startTelemetryLoop();
    this._emit('connected', this.getStatus());
    await updateRobot(this.robotId, { status: 'Online' });
    return { success: true };
  }

  async disconnect() {
    this._stopTelemetryLoop();
    this.connected = false;
    await updateRobot(this.robotId, { status: 'Offline' });
    this._emit('disconnected', this.getStatus());
    return { success: true };
  }

  async sendCommand(command, payload = {}) {
    if (!this.connected) {
      this._logError(`Cannot send command "${command}" - not connected.`);
      return { success: false };
    }

    console.log(`[SimulationAdapter:${this.robotId}] CMD: ${command}`, payload);

    const speed = payload.speed || 0.5;
    switch (command) {
      case 'FORWARD':   this._velocity = { linear: speed, angular: 0 }; break;
      case 'BACKWARD':  this._velocity = { linear: -speed, angular: 0 }; break;
      case 'LEFT':      this._velocity = { linear: 0, angular: speed }; break;
      case 'RIGHT':     this._velocity = { linear: 0, angular: -speed }; break;
      case 'STOP':
      case 'E_STOP':    this._velocity = { linear: 0, angular: 0 }; break;
      default: console.warn(`[SimulationAdapter] Unknown command: ${command}`);
    }

    // Update pose based on velocity (simple dead-reckoning)
    this._pose.x += this._velocity.linear * Math.cos(this._pose.yaw) * 0.1;
    this._pose.z += this._velocity.linear * Math.sin(this._pose.yaw) * 0.1;
    this._pose.yaw += this._velocity.angular * 0.1;

    this._emit('commandSent', { command, payload });
    return { success: true, command, acknowledged: true };
  }

  async receiveTelemetry() {
    this._mockBattery = Math.max(0, this._mockBattery - 0.01);
    this._mockCPU = Math.min(100, Math.max(0, this._mockCPU + (Math.random() - 0.5) * 2));
    this._mockTemp = Math.min(90, Math.max(20, this._mockTemp + (Math.random() - 0.5) * 0.5));

    return {
      battery: `${this._mockBattery.toFixed(1)}%`,
      cpu: `${this._mockCPU.toFixed(1)}%`,
      temperature: `${this._mockTemp.toFixed(1)}°C`,
      pose: { ...this._pose },
      velocity: { ...this._velocity },
      connectionQuality: 'Excellent',
      timestamp: new Date().toISOString(),
    };
  }

  _startTelemetryLoop() {
    this._telemetryInterval = setInterval(async () => {
      const telemetry = await this.receiveTelemetry();
      this._emit('telemetry', telemetry);
    }, 1000);
  }

  _stopTelemetryLoop() {
    if (this._telemetryInterval) {
      clearInterval(this._telemetryInterval);
      this._telemetryInterval = null;
    }
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
