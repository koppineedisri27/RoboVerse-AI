// src/ros2/RobotStateSynchronizer.js
/**
 * RobotStateSynchronizer — listens to ROS2 topics (odom, joint_states,
 * battery_state, etc.) per robot and writes the state to Firestore
 * and the MultiRobotRegistry in real-time.
 *
 * Emits local events so the UI can render without polling Firestore.
 */

import { RosTopics, RosMsgTypes } from '../constants/rosTopics';
import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('RobotStateSynchronizer');

export class RobotStateSynchronizer {
  /**
   * @param {import('./TopicManager').TopicManager}             topicManager
   * @param {import('./MultiRobotRegistry').MultiRobotRegistry} registry
   * @param {object|null}                                       firestore
   */
  constructor(topicManager, registry, firestore) {
    /** @private */
    this._topicManager = topicManager;
    /** @private */
    this._registry = registry;
    /** @private */
    this._db = firestore;
    /**
     * robotId → { unsubscribers: Function[] }
     * @private
     */
    this._syncing = {};
    /** @private */
    this._listeners = [];
  }

  /* ─── Public API ───────────────────────────────────────────────── */

  /**
   * Start synchronising a specific robot's state.
   * @param {string} robotId
   * @param {string} namespace
   */
  startSync(robotId, namespace = '') {
    if (this._syncing[robotId]) return;

    const handle = this._topicManager.forRobot(robotId, namespace);
    const unsubs = [];

    // Odometry → pose + velocity
    handle.subscribe(RosTopics.ODOM, RosMsgTypes.ODOM, (msg) => {
      this._updateState(robotId, {
        pose: msg.pose?.pose || null,
        velocity: msg.twist?.twist || null,
      });
    });
    unsubs.push(() => handle.unsubscribe(RosTopics.ODOM));

    // Joint states
    handle.subscribe(RosTopics.JOINT_STATES, RosMsgTypes.JOINT_STATES, (msg) => {
      this._updateState(robotId, {
        jointStates: {
          names: msg.name || [],
          positions: msg.position || [],
          velocities: msg.velocity || [],
          efforts: msg.effort || [],
        },
      });
    });
    unsubs.push(() => handle.unsubscribe(RosTopics.JOINT_STATES));

    // Battery
    handle.subscribe(RosTopics.BATTERY_STATE, RosMsgTypes.BATTERY_STATE, (msg) => {
      this._updateState(robotId, {
        battery: typeof msg.percentage === 'number' ? Math.round(msg.percentage * 100) : null,
      });
    });
    unsubs.push(() => handle.unsubscribe(RosTopics.BATTERY_STATE));

    this._syncing[robotId] = { unsubs };
    log.info(`Syncing robot '${robotId}' (ns: ${namespace || '/'})`);
  }

  /**
   * Stop synchronising a robot.
   * @param {string} robotId
   */
  stopSync(robotId) {
    const entry = this._syncing[robotId];
    if (!entry) return;
    entry.unsubs.forEach(fn => fn());
    delete this._syncing[robotId];
    log.info(`Stopped syncing '${robotId}'`);
  }

  /**
   * Subscribe to state-change events.
   * @param {Function} callback — (robotId, telemetry) => void
   * @returns {Function} Unsubscribe.
   */
  onStateChange(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  /** Tear down all syncs. */
  destroy() {
    Object.keys(this._syncing).forEach(id => this.stopSync(id));
    this._listeners = [];
    log.info('Destroyed');
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private */
  _updateState(robotId, telemetry) {
    try {
      // Update registry
      this._registry.updateRobot(robotId, { telemetry });

      // Notify local listeners
      this._listeners.forEach(cb => {
        try { cb(robotId, telemetry); } catch (e) { ErrorHandler.handle(e, 'RobotStateSynchronizer.listener'); }
      });

      // Write to Firestore (fire-and-forget)
      this._writeToFirestore(robotId, telemetry);
    } catch (e) {
      ErrorHandler.handle(e, 'RobotStateSynchronizer._updateState');
    }
  }

  /** @private */
  async _writeToFirestore(robotId, telemetry) {
    if (!this._db) return;
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const ref = doc(this._db, 'robots', robotId);
      await updateDoc(ref, {
        telemetry,
        lastUpdated: Date.now(),
      });
    } catch (e) {
      // Swallow — Firestore write is best-effort
      ErrorHandler.handle(e, 'RobotStateSynchronizer.firestore');
    }
  }
}
