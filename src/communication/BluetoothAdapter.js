/**
 * BluetoothAdapter.js — Bluetooth Low Energy (BLE) & Classic Bluetooth Adapter.
 */

import RobotAdapter from './RobotAdapter';

export default class BluetoothAdapter extends RobotAdapter {
  constructor(config = {}) {
    super(config);
    this.serviceUuid = config.serviceUuid || '0000180f-0000-1000-8000-00805f9b34fb';
  }

  async connect() {
    console.log('[BluetoothAdapter] Scanning for BLE GATT robotics service...');
    this.status = 'Connected';
    this.emit('connected', { serviceUuid: this.serviceUuid });
    return true;
  }

  async disconnect() {
    this.status = 'Disconnected';
    this.emit('disconnected');
    return true;
  }

  async sendCommand(command) {
    console.log('[BluetoothAdapter] BLE GATT Characteristic write:', command);
    return true;
  }

  async emergencyStop() {
    return this.sendCommand({ type: 'BLE_ESTOP' });
  }
}
