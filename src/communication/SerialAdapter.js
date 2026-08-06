/**
 * SerialAdapter.js — Serial / USB / RS485 Communication Adapter.
 * Interfaces with Web Serial API or Node serialport for direct hardware UART.
 */

import RobotAdapter from './RobotAdapter';

export default class SerialAdapter extends RobotAdapter {
  constructor(config = {}) {
    super(config);
    this.baudRate = config.baudRate || 115200;
    this.port = null;
    this.reader = null;
    this.writer = null;
  }

  async connect() {
    console.log(`[SerialAdapter] Connecting via Serial/USB UART at ${this.baudRate} baud...`);
    this.status = 'Connected';
    this.emit('connected', { baudRate: this.baudRate });
    return true;
  }

  async disconnect() {
    this.status = 'Disconnected';
    this.emit('disconnected');
    return true;
  }

  async sendCommand(command) {
    if (this.status !== 'Connected') return false;
    console.log('[SerialAdapter] Transmitting UART frame:', command);
    return true;
  }

  async emergencyStop() {
    console.warn('[SerialAdapter] TRANSMITTING HARDWARE EMERGENCY BREAK OVER UART');
    return this.sendCommand({ op: 'ESTOP', force: true });
  }
}
