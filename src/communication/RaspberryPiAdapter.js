/**
 * RaspberryPiAdapter.js
 * Communication adapter for Raspberry Pi robot controllers.
 * Connects via HTTP REST or WebSocket to a Pi-hosted RoboVerse agent.
 */

import { WebSocketAdapter } from './WebSocketAdapter';

export class RaspberryPiAdapter extends WebSocketAdapter {
  constructor(robotId, config = {}) {
    super(robotId, {
      url: `ws://${config.ip || '192.168.1.101'}:${config.port || 9000}`,
      ...config,
    });
    this.adapterType = 'RaspberryPi';
  }

  /** Control servo motor on a given GPIO pin. */
  async setServo(pin, angle) {
    return this.sendCommand('SERVO', { pin, angle });
  }

  /** Read GPIO pin value. */
  async readGPIO(pin) {
    return this.sendCommand('READ_GPIO', { pin });
  }

  /** Enable/disable camera stream on the Pi. */
  async setCameraStream(enabled) {
    return this.sendCommand('CAMERA_STREAM', { enabled });
  }
}
