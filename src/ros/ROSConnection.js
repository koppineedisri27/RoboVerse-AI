// ROSConnection.js
// ROS2 Connection Manager — manages multiple robot ROS2 bridge connections.
// Supports ROS2 Humble, Iron, and Jazzy distributions.
// No real hardware in Phase 4 — simulation/placeholder mode.

import { ROSBridge } from './ROSBridge';

/**
 * Supported ROS2 distributions
 */
export const ROS2_DISTRIBUTIONS = {
  HUMBLE: 'ROS2 Humble Hawksbill (LTS)',
  IRON: 'ROS2 Iron Irwini',
  JAZZY: 'ROS2 Jazzy Jalisco (LTS)',
};

/**
 * Default command velocity topic
 */
export const CMD_VEL_TOPIC = '/cmd_vel';
export const JOINT_STATES_TOPIC = '/joint_states';
export const BATTERY_TOPIC = '/battery_state';
export const ODOM_TOPIC = '/odom';
export const CAMERA_TOPIC = '/camera/image_raw';

/**
 * ROSConnection class manages a single robot's ROS2 bridge connection.
 */
export class ROSConnection {
  constructor(robotId, bridgeUrl, rosVersion = 'JAZZY') {
    this.robotId = robotId;
    this.bridgeUrl = bridgeUrl || 'ws://localhost:9090';
    this.rosVersion = rosVersion;
    this.bridge = new ROSBridge(bridgeUrl);
    this.connected = false;
    this.subscribers = {};
  }

  /**
   * Establish ROS2 bridge connection for this robot.
   */
  connect(onConnect, onError) {
    console.log(`[ROSConnection] Connecting robot "${this.robotId}" via ${this.bridgeUrl} [${ROS2_DISTRIBUTIONS[this.rosVersion]}]`);
    this.bridge.connect(
      () => {
        this.connected = true;
        console.log(`[ROSConnection] Robot "${this.robotId}" ROS2 bridge connected.`);
        if (onConnect) onConnect();
      },
      (err) => {
        this.connected = false;
        console.error(`[ROSConnection] Robot "${this.robotId}" connection failed:`, err);
        if (onError) onError(err);
      },
      () => {
        this.connected = false;
        console.log(`[ROSConnection] Robot "${this.robotId}" bridge closed.`);
      }
    );
  }

  /**
   * Disconnect this robot's ROS2 bridge.
   */
  disconnect() {
    this.bridge.disconnect();
    this.connected = false;
  }

  /**
   * Send movement command via /cmd_vel topic.
   * @param {number} linearX - Linear velocity (m/s)
   * @param {number} angularZ - Angular velocity (rad/s)
   */
  sendVelocity(linearX = 0, angularZ = 0) {
    this.bridge.publish(CMD_VEL_TOPIC, 'geometry_msgs/Twist', {
      linear: { x: linearX, y: 0, z: 0 },
      angular: { x: 0, y: 0, z: angularZ },
    });
  }

  /** Move Forward */
  moveForward(speed = 0.5) {
    this.sendVelocity(speed, 0);
  }

  /** Move Backward */
  moveBackward(speed = 0.5) {
    this.sendVelocity(-speed, 0);
  }

  /** Turn Left */
  turnLeft(speed = 0.5) {
    this.sendVelocity(0, speed);
  }

  /** Turn Right */
  turnRight(speed = 0.5) {
    this.sendVelocity(0, -speed);
  }

  /** Stop all motion */
  stop() {
    this.sendVelocity(0, 0);
  }

  /**
   * Emergency Stop — immediately halt all actuators.
   */
  emergencyStop() {
    this.sendVelocity(0, 0);
    console.warn(`[ROSConnection] EMERGENCY STOP sent to robot "${this.robotId}"`);
    // Future: Also publish to /emergency_stop std_msgs/Bool
    this.bridge.publish('/emergency_stop', 'std_msgs/Bool', { data: true });
  }

  /**
   * Subscribe to battery state updates.
   */
  subscribeBattery(callback) {
    this.bridge.subscribe(BATTERY_TOPIC, 'sensor_msgs/BatteryState', callback);
  }

  /**
   * Subscribe to odometry data.
   */
  subscribeOdometry(callback) {
    this.bridge.subscribe(ODOM_TOPIC, 'nav_msgs/Odometry', callback);
  }

  /**
   * Subscribe to joint states (for robotic arms).
   */
  subscribeJointStates(callback) {
    this.bridge.subscribe(JOINT_STATES_TOPIC, 'sensor_msgs/JointState', callback);
  }

  isConnected() {
    return this.connected;
  }
}

/**
 * ROSConnectionManager — Manages multiple robot connections.
 */
export class ROSConnectionManager {
  constructor() {
    this.connections = {};
  }

  /**
   * Add a new robot connection.
   * @param {string} robotId
   * @param {string} bridgeUrl
   * @param {string} rosVersion - 'HUMBLE' | 'IRON' | 'JAZZY'
   */
  addRobot(robotId, bridgeUrl, rosVersion = 'JAZZY') {
    if (this.connections[robotId]) {
      console.warn(`[ROSConnectionManager] Robot "${robotId}" already registered.`);
      return this.connections[robotId];
    }
    const conn = new ROSConnection(robotId, bridgeUrl, rosVersion);
    this.connections[robotId] = conn;
    return conn;
  }

  getConnection(robotId) {
    return this.connections[robotId] || null;
  }

  disconnectAll() {
    Object.values(this.connections).forEach((c) => c.disconnect());
    this.connections = {};
  }
}

// Singleton
export const rosManager = new ROSConnectionManager();
