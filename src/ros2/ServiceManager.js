// src/ros2/ServiceManager.js
/**
 * ServiceManager — handles ROS2 service calls via the rosbridge protocol.
 *
 * Supports multi-robot operation with per-robot namespace scoping.
 *
 * @example
 *   const result = await serviceManager.callService(
 *     '/robot1/spawn_entity',
 *     'gazebo_msgs/srv/SpawnEntity',
 *     { name: 'box', xml: '...' }
 *   );
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';
import { Config } from '../constants/config';

const log = Logger.getLogger('ServiceManager');

export class ServiceManager {
  /**
   * @param {import('./ROSBridgeClient').ROSBridgeClient} bridgeClient
   */
  constructor(bridgeClient) {
    /** @private */
    this._client = bridgeClient;
    /** @private @type {Set<string>} Advertised services */
    this._advertised = new Set();
  }

  /* ─── Multi-robot scoping ──────────────────────────────────────── */

  /**
   * Return a namespace-scoped handle for a specific robot.
   * @param {string} robotId
   * @param {string} namespace
   */
  forRobot(robotId, namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    const self = this;
    return {
      callService(name, type, request) { return self.callService(`${ns}${name}`, type, request); },
      advertiseService(name, type, handler) { return self.advertiseService(`${ns}${name}`, type, handler); },
      unadvertiseService(name) { return self.unadvertiseService(`${ns}${name}`); },
    };
  }

  /* ─── Core API ─────────────────────────────────────────────────── */

  /**
   * Call a ROS2 service and return a Promise with the response.
   * @param {string} name    — Service name (e.g. '/spawn_entity').
   * @param {string} type    — Service type (e.g. 'gazebo_msgs/srv/SpawnEntity').
   * @param {object} request — Request payload.
   * @returns {Promise<object>}
   */
  callService(name, type, request = {}) {
    return new Promise((resolve, reject) => {
      const id = `srv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const timeout = setTimeout(() => {
        reject(new Error(`Service call '${name}' timed out`));
      }, Config.NAV_GOAL_TIMEOUT_MS);

      this._client.onResponse(id, (msg) => {
        clearTimeout(timeout);
        if (msg.result !== undefined && msg.result === false) {
          reject(new Error(`Service '${name}' returned failure`));
        } else {
          resolve(msg.values || msg);
        }
      });

      this._client.send({
        op: 'call_service',
        id,
        service: name,
        type,
        args: request,
      });

      log.info(`Called service → ${name}`);
    });
  }

  /**
   * Advertise a service that can be called by ROS2 nodes.
   * @param {string}   name    — Service name.
   * @param {string}   type    — Service type.
   * @param {Function} handler — Invoked with (request) → response.
   */
  advertiseService(name, type, handler) {
    this._advertised.add(name);

    this._client.send({ op: 'advertise_service', service: name, type });

    this._client.on('call_service', (msg) => {
      if (msg.service !== name) return;
      try {
        const result = handler(msg.args || {});
        this._client.send({
          op: 'service_response',
          id: msg.id,
          service: name,
          values: result,
          result: true,
        });
      } catch (e) {
        ErrorHandler.handle(e, 'ServiceManager');
        this._client.send({
          op: 'service_response',
          id: msg.id,
          service: name,
          values: {},
          result: false,
        });
      }
    });

    log.info(`Advertised service ↑ ${name} (${type})`);
  }

  /**
   * Unadvertise a previously advertised service.
   * @param {string} name
   */
  unadvertiseService(name) {
    if (!this._advertised.has(name)) return;
    this._client.send({ op: 'unadvertise_service', service: name });
    this._advertised.delete(name);
    log.info(`Unadvertised service ↓ ${name}`);
  }

  /** List all services we have advertised. */
  getAdvertised() {
    return [...this._advertised];
  }

  /** Tear down all advertised services. */
  destroy() {
    this._advertised.forEach(name => this.unadvertiseService(name));
    log.info('Destroyed — all services released');
  }
}
