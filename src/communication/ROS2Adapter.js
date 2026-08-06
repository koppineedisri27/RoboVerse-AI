/**
 * ROS2Adapter.js
 * Placeholder architecture for ROS2 (Humble / Iron / Jazzy) communication via rosbridge_server.
 * Extends WebSocketAdapter since ROS2 bridge uses WebSocket protocol.
 * No real ROS2 hardware connected yet.
 */

import { WebSocketAdapter } from './WebSocketAdapter';

export const ROS2_DISTRIBUTIONS = {
  HUMBLE: { name: 'ROS2 Humble Hawksbill', lts: true, port: 9090 },
  IRON:   { name: 'ROS2 Iron Irwini',       lts: false, port: 9090 },
  JAZZY:  { name: 'ROS2 Jazzy Jalisco',     lts: true, port: 9090 },
};

// Standard ROS2 topic names
export const ROS2_TOPICS = {
  CMD_VEL:      '/cmd_vel',
  JOINT_STATES: '/joint_states',
  ODOM:         '/odom',
  BATTERY:      '/battery_state',
  CAMERA:       '/camera/image_raw',
  E_STOP:       '/emergency_stop',
};

export class ROS2Adapter extends WebSocketAdapter {
  constructor(robotId, config = {}) {
    const dist = config.distribution || 'JAZZY';
    const distInfo = ROS2_DISTRIBUTIONS[dist];
    super(robotId, {
      url: `ws://${config.host || 'localhost'}:${distInfo.port}`,
      ...config,
    });
    this.adapterType = 'ROS2';
    this.distribution = dist;
    this.distInfo = distInfo;
  }

  async connect() {
    console.log(`[ROS2Adapter:${this.robotId}] Connecting to ${this.distInfo.name} bridge at ${this.config.url}`);
    const result = await super.connect();
    if (result.success) {
      await this._subscribeToTopics();
    }
    return result;
  }

  async _subscribeToTopics() {
    const topics = [
      { topic: ROS2_TOPICS.ODOM,     type: 'nav_msgs/Odometry' },
      { topic: ROS2_TOPICS.BATTERY,  type: 'sensor_msgs/BatteryState' },
      { topic: ROS2_TOPICS.JOINT_STATES, type: 'sensor_msgs/JointState' },
    ];
    for (const { topic, type } of topics) {
      if (this._ws && this._ws.readyState === WebSocket.OPEN) {
        this._ws.send(JSON.stringify({ op: 'subscribe', topic, type }));
        console.log(`[ROS2Adapter:${this.robotId}] Subscribed to ${topic}`);
      }
    }
  }

  /** Publish a geometry_msgs/Twist to /cmd_vel */
  async sendVelocity(linearX = 0, angularZ = 0) {
    return this.sendCommand('VELOCITY', { linearX, angularZ });
  }

  async sendCommand(command, payload = {}) {
    if (command === 'FORWARD')  return this.sendVelocity(0.5, 0);
    if (command === 'BACKWARD') return this.sendVelocity(-0.5, 0);
    if (command === 'LEFT')     return this.sendVelocity(0, 0.5);
    if (command === 'RIGHT')    return this.sendVelocity(0, -0.5);
    if (command === 'STOP' || command === 'E_STOP') return this.sendVelocity(0, 0);
    return super.sendCommand(command, payload);
  }
}
