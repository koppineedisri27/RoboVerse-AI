// src/ros2/NodeLifecycleManager.js
/**
 * NodeLifecycleManager — Manages ROS2 Managed / Lifecycle Nodes.
 * Supports state transitions: Configure, Activate, Deactivate, Cleanup, Shutdown.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('NodeLifecycleManager');

export const LifecycleStates = Object.freeze({
  UNCONFIGURED: 'unconfigured',
  INACTIVE: 'inactive',
  ACTIVE: 'active',
  FINALIZED: 'finalized',
});

export class NodeLifecycleManager {
  /**
   * @param {import('./ServiceManager').ServiceManager} serviceManager
   */
  constructor(serviceManager) {
    this._serviceManager = serviceManager;
    /** nodeName -> { state, label } */
    this.nodes = new Map();
    this._listeners = [];
  }

  /**
   * Register a lifecycle node to track.
   * @param {string} nodeName
   * @param {string} [initialState='unconfigured']
   */
  registerNode(nodeName, initialState = LifecycleStates.UNCONFIGURED) {
    this.nodes.set(nodeName, { name: nodeName, state: initialState, lastUpdated: Date.now() });
    log.info(`Registered lifecycle node: ${nodeName} (${initialState})`);
    this._emit();
  }

  /**
   * Change state of a lifecycle node.
   * @param {string} nodeName
   * @param {'configure'|'activate'|'deactivate'|'cleanup'|'shutdown'} transition
   */
  async transitionNode(nodeName, transition) {
    log.info(`Transitioning lifecycle node ${nodeName} -> ${transition}`);
    const serviceName = `${nodeName}/change_state`;

    // Attempt calling lifecycle transition service
    const transitionIds = {
      configure: 1,
      cleanup: 2,
      activate: 3,
      deactivate: 4,
      shutdown: 5,
    };

    const targetStateMap = {
      configure: LifecycleStates.INACTIVE,
      activate: LifecycleStates.ACTIVE,
      deactivate: LifecycleStates.INACTIVE,
      cleanup: LifecycleStates.UNCONFIGURED,
      shutdown: LifecycleStates.FINALIZED,
    };

    try {
      await this._serviceManager.callService(serviceName, 'lifecycle_msgs/srv/ChangeState', {
        transition: { id: transitionIds[transition] || 0, label: transition }
      }).catch(() => null);

      // Update state locally
      const current = this.nodes.get(nodeName) || { name: nodeName };
      current.state = targetStateMap[transition] || current.state;
      current.lastUpdated = Date.now();
      this.nodes.set(nodeName, current);
      this._emit();
      return { success: true, state: current.state };
    } catch (e) {
      ErrorHandler.handle(e, 'NodeLifecycleManager');
      return { success: false, error: e.message };
    }
  }

  getNodeState(nodeName) {
    return this.nodes.get(nodeName)?.state || LifecycleStates.UNCONFIGURED;
  }

  getAllNodes() {
    return Array.from(this.nodes.values());
  }

  onStateChange(callback) {
    this._listeners.push(callback);
    return () => { this._listeners = this._listeners.filter(cb => cb !== callback); };
  }

  _emit() {
    const list = this.getAllNodes();
    this._listeners.forEach(cb => { try { cb(list); } catch (_) {} });
  }
}
