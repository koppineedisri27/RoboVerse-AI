/**
 * ESP32Adapter.js
 * Communication adapter for ESP32 microcontrollers via HTTP REST or WebSocket.
 * Supports OTA updates, GPIO, motor control, and sensor polling.
 */

import { RESTAdapter } from './RESTAdapter';

export class ESP32Adapter extends RESTAdapter {
  constructor(robotId, config = {}) {
    super(robotId, {
      baseUrl: `http://${config.ip || '192.168.4.1'}`,
      timeout: 3000,
      ...config,
    });
    this.adapterType = 'ESP32';
  }

  /** Toggle ESP32 GPIO pin. */
  async setGPIO(pin, value) {
    return this.sendCommand('GPIO', { pin, value });
  }

  /** Set PWM motor speed (-100 to 100). */
  async setMotorSpeed(channel, speed) {
    return this.sendCommand('MOTOR', { channel, speed });
  }

  /** Trigger OTA firmware update from given URL. */
  async triggerOTA(firmwareUrl) {
    return this.sendCommand('OTA', { url: firmwareUrl });
  }

  /** Read all sensor values from ESP32. */
  async readSensors() {
    return this.receiveTelemetry();
  }
}
