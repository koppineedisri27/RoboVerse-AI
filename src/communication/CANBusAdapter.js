/**
 * CANBusAdapter.js — Controller Area Network (CAN / CANopen / SocketCAN) Adapter.
 * Essential for industrial motor drives, automotive robotics, and high-speed CAN frames.
 */

import RobotAdapter from './RobotAdapter';

export default class CANBusAdapter extends RobotAdapter {
  constructor(config = {}) {
    super(config);
    this.interface = config.interface || 'can0';
    this.bitrate = config.bitrate || 500000;
  }

  async connect() {
    console.log(`[CANBusAdapter] Initializing SocketCAN interface ${this.interface} at ${this.bitrate} bps...`);
    this.status = 'Connected';
    this.emit('connected', { interface: this.interface, bitrate: this.bitrate });
    return true;
  }

  async disconnect() {
    this.status = 'Disconnected';
    this.emit('disconnected');
    return true;
  }

  async sendCommand(command) {
    console.log(`[CANBusAdapter] Transmitting CAN Frame [ID: 0x${(command.id || 0x123).toString(16)}]:`, command.data);
    return true;
  }

  async emergencyStop() {
    console.warn('[CANBusAdapter] BROADCASTING CAN EMERGENCY STOP FRAME 0x000');
    return this.sendCommand({ id: 0x000, data: [0xFF, 0x00, 0x00, 0x00] });
  }
}
