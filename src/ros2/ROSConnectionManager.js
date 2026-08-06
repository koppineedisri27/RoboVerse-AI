// src/ros2/ROSConnectionManager.js
/**
 * ROSConnectionManager — singleton orchestrator for the entire ROS2 subsystem.
 *
 * Owns and wires together:
 *   ROSBridgeClient, ROSVersionResolver, TopicManager, ServiceManager,
 *   ActionManager, TFManager, MultiRobotRegistry, PluginSystem,
 *   SecurityManager, EventLogger, DiagnosticsManager,
 *   RobotStateSynchronizer, DigitalTwinSynchronizer,
 *   MapManager, NavigationManager, PerformanceMonitor, CloudInterface.
 *
 * Uses dependency injection — every sub-manager receives only the
 * interfaces it depends on, preventing circular dependencies.
 */

import { ROSBridgeClient } from './ROSBridgeClient';
import { ROSVersionResolver } from './ROSVersionResolver';
import { TopicManager } from './TopicManager';
import { ServiceManager } from './ServiceManager';
import { ActionManager } from './ActionManager';
import { TFManager } from './TFManager';
import { MultiRobotRegistry } from './MultiRobotRegistry';
import { PluginSystem } from './PluginSystem';
import { SecurityManager } from './SecurityManager';
import { EventLogger } from './EventLogger';
import { DiagnosticsManager } from './DiagnosticsManager';
import { RobotStateSynchronizer } from './RobotStateSynchronizer';
import { DigitalTwinSynchronizer } from './DigitalTwinSynchronizer';
import { MapManager } from './MapManager';
import { NavigationManager } from './NavigationManager';
import { PerformanceMonitor } from './PerformanceMonitor';
import { CloudInterface } from './CloudInterface';
import { ROSDiscoveryManager } from './ROSDiscoveryManager';
import { NodeLifecycleManager } from './NodeLifecycleManager';
import { ConnectionStates } from '../constants/connectionStates';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

// Built-in plugins
import { ElephantTrunkPlugin } from './plugins/ElephantTrunkPlugin';
import { MobileRobotPlugin } from './plugins/MobileRobotPlugin';
import { DronePlugin } from './plugins/DronePlugin';
import { RoboticArmPlugin } from './plugins/RoboticArmPlugin';
import { AGVPlugin } from './plugins/AGVPlugin';
import { HumanoidPlugin } from './plugins/HumanoidPlugin';

const log = Logger.getLogger('ROSConnectionManager');

let _instance = null;

export class ROSConnectionManager {
  /**
   * @param {object} deps
   * @param {object} deps.auth      — Firebase Auth instance (or null).
   * @param {object} deps.firestore — Firestore instance (or null).
   */
  constructor({ auth = null, firestore = null } = {}) {
    if (_instance) return _instance;

    /* ── Core protocol layer ─────────────────────────────────────── */
    this.bridge = new ROSBridgeClient();
    this.versionResolver = new ROSVersionResolver(this.bridge);

    /* ── Managers (dependency-injected) ──────────────────────────── */
    this.topicManager   = new TopicManager(this.bridge);
    this.serviceManager = new ServiceManager(this.bridge);
    this.actionManager  = new ActionManager(this.bridge);
    this.discovery      = new ROSDiscoveryManager(this.bridge, this.serviceManager);
    this.lifecycle      = new NodeLifecycleManager(this.serviceManager);
    this.tfManager      = new TFManager(this.topicManager);
    this.registry       = new MultiRobotRegistry();
    this.pluginSystem   = new PluginSystem();
    this.eventLogger    = new EventLogger(firestore);
    this.security       = new SecurityManager(auth, this.eventLogger);
    this.diagnostics    = new DiagnosticsManager(this.registry, this.eventLogger);
    this.stateSyncer    = new RobotStateSynchronizer(this.topicManager, this.registry, firestore);
    this.twinSyncer     = new DigitalTwinSynchronizer(this.registry, firestore);
    this.mapManager     = new MapManager(this.serviceManager);
    this.navigation     = new NavigationManager(this.actionManager, this.registry);
    this.performance    = new PerformanceMonitor();
    this.cloud          = new CloudInterface();

    /* ── Connection state ────────────────────────────────────────── */
    this.connectionState = ConnectionStates.DISCONNECTED;

    /* ── Wire bridge events → performance monitor ────────────────── */
    this.bridge.onEvent('heartbeat', ({ latency }) => {
      this.performance.recordLatency(latency);
    });

    /* ── Load built-in plugins ───────────────────────────────────── */
    this.pluginSystem.loadBuiltins([
      ElephantTrunkPlugin,
      MobileRobotPlugin,
      DronePlugin,
      RoboticArmPlugin,
      AGVPlugin,
      HumanoidPlugin,
    ]);

    _instance = this;
    log.info('ROSConnectionManager initialised');
  }

  /* ─── Singleton ────────────────────────────────────────────────── */

  /**
   * Get or create the singleton instance.
   * @param {object} [deps]
   * @returns {ROSConnectionManager}
   */
  static getInstance(deps) {
    if (!_instance) new ROSConnectionManager(deps);
    return _instance;
  }

  /** Reset the singleton (for testing). */
  static reset() {
    if (_instance) _instance.destroy();
    _instance = null;
  }

  /* ─── Connection lifecycle ─────────────────────────────────────── */

  /**
   * Connect to the ROS2 bridge server.
   * @param {string} [url] — Override the default bridge URL.
   * @returns {Promise<{success: boolean}>}
   */
  async connect(url) {
    this.connectionState = ConnectionStates.CONNECTING;
    if (url) this.bridge.url = url;

    const result = await this.bridge.connect();

    if (result.success) {
      this.connectionState = ConnectionStates.CONNECTED;
      await this.versionResolver.resolve();
      this.diagnostics.start();
      this.performance.start();
      this.discovery.startDiscovery();
      this.security.startSessionMonitor();
      this.eventLogger.log('Connection', { status: 'connected', url: this.bridge.url });
      log.info('✅ Fully connected and all subsystems started');
    } else {
      this.connectionState = ConnectionStates.DISCONNECTED;
      log.warn('Connection failed:', result.error);
    }

    return result;
  }

  /**
   * Disconnect from the ROS2 bridge server.
   */
  disconnect() {
    this.bridge.disconnect();
    this.connectionState = ConnectionStates.DISCONNECTED;
    this.diagnostics.stop();
    this.performance.stop();
    this.discovery.stopDiscovery();
    this.security.stopSessionMonitor();
    this.eventLogger.log('Connection', { status: 'disconnected' });
    log.info('Disconnected');
  }

  /**
   * Get the current overall status.
   * @returns {object}
   */
  getStatus() {
    return {
      connectionState: this.connectionState,
      bridge: this.bridge.getStatus(),
      distro: this.versionResolver.getDistro(),
      robotCount: this.registry.listRobots().length,
      pluginCount: this.pluginSystem.listPlugins().length,
      performance: this.performance.getSnapshot(),
    };
  }

  /* ─── Robot management ─────────────────────────────────────────── */

  /**
   * Register a robot and optionally attach a plugin.
   * @param {object} robotData — { robotId, namespace, type, capabilities, metadata }
   * @returns {object} The created record.
   */
  registerRobot(robotData) {
    const record = this.registry.addRobot(robotData);

    // Auto-attach plugin by type
    const plugin = this.pluginSystem.findByType(robotData.type);
    if (plugin) {
      record.pluginId = plugin.id;
      record.capabilities = [...new Set([...record.capabilities, ...plugin.capabilities])];
      this.pluginSystem.attachToRobot(plugin.id, {
        robotId: record.robotId,
        namespace: record.namespace,
        topicManager: this.topicManager,
        serviceManager: this.serviceManager,
        actionManager: this.actionManager,
      });
    }

    // Start state sync
    this.stateSyncer.startSync(record.robotId, record.namespace);
    this.tfManager.startListening(record.namespace);

    this.eventLogger.log('Connection', { robotId: record.robotId, action: 'registered' });
    return record;
  }

  /**
   * Unregister a robot and detach its plugin.
   * @param {string} robotId
   */
  unregisterRobot(robotId) {
    const record = this.registry.getRobot(robotId);
    if (!record) return;

    this.stateSyncer.stopSync(robotId);
    this.tfManager.stopListening(record.namespace);

    if (record.pluginId) {
      this.pluginSystem.detachFromRobot(record.pluginId, { robotId, namespace: record.namespace });
    }

    this.registry.removeRobot(robotId);
    this.eventLogger.log('Connection', { robotId, action: 'unregistered' });
  }

  /* ─── Emergency Stop ───────────────────────────────────────────── */

  /**
   * Broadcast emergency stop to all robots.
   */
  emergencyStopAll() {
    this.registry.listRobots().forEach(r => {
      const handle = this.topicManager.forRobot(r.robotId, r.namespace);
      handle.advertise('/emergency_stop', 'std_msgs/msg/Bool');
      handle.publish('/emergency_stop', { data: true });
      handle.advertise('/cmd_vel', 'geometry_msgs/msg/Twist');
      handle.publish('/cmd_vel', { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } });
    });
    this.eventLogger.log('EmergencyStop', { scope: 'all' });
    log.warn('🚨 EMERGENCY STOP — all robots');
  }

  /* ─── Tear down ────────────────────────────────────────────────── */

  /** Destroy all subsystems. */
  destroy() {
    this.disconnect();
    this.topicManager.destroy();
    this.serviceManager.destroy();
    this.actionManager.destroy();
    this.tfManager.destroy();
    this.stateSyncer.destroy();
    this.twinSyncer.destroy();
    this.navigation.destroy();
    this.diagnostics.destroy();
    this.performance.destroy();
    this.security.destroy();
    this.eventLogger.destroy();
    _instance = null;
    log.info('Destroyed — all subsystems released');
  }
}
