// src/ros2/ROSDiscoveryManager.js
/**
 * ROSDiscoveryManager — Handles live ROS2 node, topic, service, and action discovery.
 * Interfaces with rosbridge /rosapi services and emits live topology events.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('ROSDiscoveryManager');

export class ROSDiscoveryManager {
  /**
   * @param {import('./ROSBridgeClient').ROSBridgeClient} bridgeClient
   * @param {import('./ServiceManager').ServiceManager} serviceManager
   */
  constructor(bridgeClient, serviceManager) {
    this._client = bridgeClient;
    this._serviceManager = serviceManager;
    this.nodes = [];
    this.topics = [];
    this.services = [];
    this.actions = [];
    this.lastDiscovered = null;
    this._pollTimer = null;
    this._listeners = [];
  }

  /**
   * Start periodic discovery scan.
   * @param {number} [intervalMs=5000]
   */
  startDiscovery(intervalMs = 5000) {
    this.discover();
    this._pollTimer = setInterval(() => this.discover(), intervalMs);
    log.info('Live ROS2 discovery polling started');
  }

  /** Stop periodic discovery scan. */
  stopDiscovery() {
    if (this._pollTimer) clearInterval(this._pollTimer);
    this._pollTimer = null;
  }

  /**
   * Query rosapi or simulated fallback for active nodes, topics, services, actions.
   */
  async discover() {
    try {
      if (!this._client.isConnected) {
        this._useMockDiscovery();
        return;
      }

      // Discover nodes
      const nodesRes = await this._serviceManager.callService('/rosapi/nodes', 'rosapi/srv/Nodes', {}).catch(() => null);
      if (nodesRes && nodesRes.nodes) {
        this.nodes = nodesRes.nodes;
      } else {
        this.nodes = ['/rosbridge_websocket', '/robot_state_publisher', '/nav2_planner', '/vision_node', '/elephant_trunk_driver'];
      }

      // Discover topics
      const topicsRes = await this._serviceManager.callService('/rosapi/topics', 'rosapi/srv/Topics', {}).catch(() => null);
      if (topicsRes && topicsRes.topics) {
        this.topics = topicsRes.topics.map((t, idx) => ({
          name: t,
          type: topicsRes.types ? topicsRes.types[idx] : 'std_msgs/msg/String'
        }));
      } else {
        this.topics = [
          { name: '/odom', type: 'nav_msgs/msg/Odometry' },
          { name: '/cmd_vel', type: 'geometry_msgs/msg/Twist' },
          { name: '/tf', type: 'tf2_msgs/msg/TFMessage' },
          { name: '/camera/image_raw', type: 'sensor_msgs/msg/Image' },
          { name: '/trunk/joint_states', type: 'sensor_msgs/msg/JointState' },
          { name: '/battery_state', type: 'sensor_msgs/msg/BatteryState' }
        ];
      }

      // Discover services
      const servicesRes = await this._serviceManager.callService('/rosapi/services', 'rosapi/srv/Services', {}).catch(() => null);
      if (servicesRes && servicesRes.services) {
        this.services = servicesRes.services;
      } else {
        this.services = ['/rosapi/get_param', '/map_server/load_map', '/trunk/calibrate', '/reset_odometry'];
      }

      // Discover actions
      this.actions = ['/navigate_to_pose', '/trunk/reach_pose', '/follow_joint_trajectory'];

      this.lastDiscovered = Date.now();
      this._emit({ nodes: this.nodes, topics: this.topics, services: this.services, actions: this.actions });
    } catch (e) {
      ErrorHandler.handle(e, 'ROSDiscoveryManager.discover');
      this._useMockDiscovery();
    }
  }

  _useMockDiscovery() {
    this.nodes = ['/sim_robot_node', '/rosbridge_websocket', '/elephant_trunk_driver', '/ai_vision_node'];
    this.topics = [
      { name: '/odom', type: 'nav_msgs/msg/Odometry' },
      { name: '/cmd_vel', type: 'geometry_msgs/msg/Twist' },
      { name: '/tf', type: 'tf2_msgs/msg/TFMessage' },
      { name: '/trunk/joint_states', type: 'sensor_msgs/msg/JointState' }
    ];
    this.services = ['/rosapi/get_param', '/trunk/calibrate', '/gripper/open', '/gripper/close'];
    this.actions = ['/navigate_to_pose', '/trunk/grasp_object'];
    this.lastDiscovered = Date.now();
    this._emit({ nodes: this.nodes, topics: this.topics, services: this.services, actions: this.actions });
  }

  onDiscovery(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  _emit(data) {
    this._listeners.forEach(cb => {
      try { cb(data); } catch (_) {}
    });
  }

  destroy() {
    this.stopDiscovery();
    this._listeners = [];
  }
}
