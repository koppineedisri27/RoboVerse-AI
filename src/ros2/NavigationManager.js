// src/ros2/NavigationManager.js
/**
 * NavigationManager — high-level navigation wrapper around the
 * navigate_to_pose action (or distro-specific equivalents).
 *
 * Exposes a simple `goTo(robotId, pose)` API and emits navigation
 * state events (navigating, arrived, failed, cancelled).
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('NavigationManager');

/** Navigation states. */
export const NavState = Object.freeze({
  IDLE:       'Idle',
  NAVIGATING: 'Navigating',
  ARRIVED:    'Arrived',
  FAILED:     'Failed',
  CANCELLED:  'Cancelled',
});

export class NavigationManager {
  /**
   * @param {import('./ActionManager').ActionManager}           actionManager
   * @param {import('./MultiRobotRegistry').MultiRobotRegistry} registry
   */
  constructor(actionManager, registry) {
    /** @private */
    this._actionManager = actionManager;
    /** @private */
    this._registry = registry;
    /**
     * robotId → { goalId, state, goal }
     * @private
     */
    this._navState = {};
    /** @private */
    this._listeners = [];
  }

  /* ─── Public API ───────────────────────────────────────────────── */

  /**
   * Send a robot to a target pose.
   * @param {string} robotId
   * @param {{ x: number, y: number, z?: number, yaw?: number }} pose
   * @returns {{ goalId: string }}
   */
  goTo(robotId, pose) {
    const robot = this._registry.getRobot(robotId);
    const ns = robot?.namespace || '';

    const goalPose = {
      pose: {
        header: { frame_id: 'map' },
        pose: {
          position: { x: pose.x, y: pose.y, z: pose.z || 0 },
          orientation: this._yawToQuaternion(pose.yaw || 0),
        },
      },
    };

    const handle = this._actionManager.sendGoal(
      `${ns}/navigate_to_pose`,
      'nav2_msgs/action/NavigateToPose',
      goalPose,
      {
        onFeedback: (fb) => this._onFeedback(robotId, fb),
        onResult:   (res) => this._onResult(robotId, res),
      }
    );

    this._navState[robotId] = { goalId: handle.goalId, state: NavState.NAVIGATING, goal: pose };
    this._emitChange(robotId);
    log.info(`Navigation started → robot '${robotId}' to (${pose.x}, ${pose.y})`);
    return handle;
  }

  /**
   * Cancel the current navigation goal for a robot.
   * @param {string} robotId
   */
  cancel(robotId) {
    const entry = this._navState[robotId];
    if (!entry) return;
    this._actionManager.cancelGoal(entry.goalId);
    entry.state = NavState.CANCELLED;
    this._emitChange(robotId);
    log.info(`Navigation cancelled → robot '${robotId}'`);
  }

  /**
   * Get the current navigation state for a robot.
   * @param {string} robotId
   * @returns {{ state: string, goal: object|null, goalId: string|null }}
   */
  getNavState(robotId) {
    return this._navState[robotId] || { state: NavState.IDLE, goal: null, goalId: null };
  }

  /**
   * Subscribe to navigation state changes.
   * @param {Function} callback — (robotId, navState) => void
   * @returns {Function} Unsubscribe.
   */
  onNavChange(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  /** Tear down. */
  destroy() {
    Object.keys(this._navState).forEach(id => this.cancel(id));
    this._listeners = [];
    log.info('Destroyed');
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private */
  _onFeedback(robotId, fb) {
    const entry = this._navState[robotId];
    if (entry) entry.feedback = fb;
  }

  /** @private */
  _onResult(robotId, res) {
    const entry = this._navState[robotId];
    if (!entry) return;

    if (res?.result === true || res?.status === 'SUCCEEDED') {
      entry.state = NavState.ARRIVED;
      log.info(`Robot '${robotId}' arrived`);
    } else {
      entry.state = NavState.FAILED;
      log.warn(`Robot '${robotId}' navigation failed`);
    }
    this._emitChange(robotId);
  }

  /** @private Convert yaw (radians) to quaternion. */
  _yawToQuaternion(yaw) {
    return { x: 0, y: 0, z: Math.sin(yaw / 2), w: Math.cos(yaw / 2) };
  }

  /** @private */
  _emitChange(robotId) {
    const state = this._navState[robotId];
    this._listeners.forEach(cb => {
      try { cb(robotId, state); } catch (e) { ErrorHandler.handle(e, 'NavigationManager.listener'); }
    });
  }
}
