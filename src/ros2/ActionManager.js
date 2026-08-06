// src/ros2/ActionManager.js
/**
 * ActionManager — handles ROS2 action goals, feedback, and results
 * via the rosbridge protocol.
 *
 * Supports multi-robot operation with per-robot namespace scoping.
 * Action names follow the convention: /<namespace>/<action_server>
 *
 * @example
 *   const handle = actionManager.sendGoal(
 *     '/robot1/navigate_to_pose',
 *     'nav2_msgs/action/NavigateToPose',
 *     { pose: { position: { x: 1, y: 2, z: 0 } } },
 *     { onFeedback: fb => console.log(fb), onResult: r => console.log(r) }
 *   );
 *   // Cancel later:
 *   actionManager.cancelGoal(handle.goalId);
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('ActionManager');

export class ActionManager {
  /**
   * @param {import('./ROSBridgeClient').ROSBridgeClient} bridgeClient
   */
  constructor(bridgeClient) {
    /** @private */
    this._client = bridgeClient;
    /**
     * Active goals: goalId → { action, onFeedback, onResult }
     * @private
     */
    this._activeGoals = {};

    // Listen for action feedback and results
    this._client.on('action_feedback', (msg) => this._handleFeedback(msg));
    this._client.on('action_result', (msg) => this._handleResult(msg));
  }

  /* ─── Multi-robot scoping ──────────────────────────────────────── */

  /**
   * Return a namespace-scoped handle.
   * @param {string} robotId
   * @param {string} namespace
   */
  forRobot(robotId, namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    const self = this;
    return {
      sendGoal(action, type, goal, cbs) { return self.sendGoal(`${ns}${action}`, type, goal, cbs); },
      cancelGoal(goalId) { return self.cancelGoal(goalId); },
    };
  }

  /* ─── Core API ─────────────────────────────────────────────────── */

  /**
   * Send an action goal.
   * @param {string} action       — Action server name (e.g. '/navigate_to_pose').
   * @param {string} type         — Action type (e.g. 'nav2_msgs/action/NavigateToPose').
   * @param {object} goal         — Goal payload.
   * @param {object} [callbacks]  — { onFeedback?: Function, onResult?: Function }
   * @returns {{ goalId: string }}
   */
  sendGoal(action, type, goal, callbacks = {}) {
    const goalId = `goal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    this._activeGoals[goalId] = {
      action,
      type,
      onFeedback: callbacks.onFeedback || null,
      onResult: callbacks.onResult || null,
      status: 'pending',
    };

    this._client.send({
      op: 'send_action_goal',
      id: goalId,
      action,
      action_type: type,
      args: goal,
    });

    log.info(`Goal sent → ${action} (${goalId})`);
    return { goalId };
  }

  /**
   * Cancel an active action goal.
   * @param {string} goalId
   */
  cancelGoal(goalId) {
    const entry = this._activeGoals[goalId];
    if (!entry) {
      log.warn(`Cannot cancel unknown goal: ${goalId}`);
      return;
    }

    this._client.send({
      op: 'cancel_action_goal',
      id: goalId,
      action: entry.action,
    });

    entry.status = 'cancelling';
    log.info(`Goal cancel requested → ${goalId}`);
  }

  /**
   * Get all active goal IDs.
   * @returns {string[]}
   */
  getActiveGoals() {
    return Object.keys(this._activeGoals);
  }

  /** Tear down — cancel all active goals. */
  destroy() {
    Object.keys(this._activeGoals).forEach(id => this.cancelGoal(id));
    this._activeGoals = {};
    log.info('Destroyed — all goals cancelled');
  }

  /* ─── Private handlers ─────────────────────────────────────────── */

  /** @private */
  _handleFeedback(msg) {
    const entry = this._activeGoals[msg.id];
    if (!entry) return;
    entry.status = 'active';
    if (entry.onFeedback) {
      try { entry.onFeedback(msg.values || msg); } catch (e) { ErrorHandler.handle(e, 'ActionManager.feedback'); }
    }
  }

  /** @private */
  _handleResult(msg) {
    const entry = this._activeGoals[msg.id];
    if (!entry) return;
    entry.status = 'completed';
    if (entry.onResult) {
      try { entry.onResult(msg.values || msg); } catch (e) { ErrorHandler.handle(e, 'ActionManager.result'); }
    }
    delete this._activeGoals[msg.id];
    log.info(`Goal completed ← ${msg.id}`);
  }
}
