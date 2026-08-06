// src/ros2/TopicManager.js
/**
 * TopicManager — manages ROS2 topic subscriptions and publications.
 *
 * Supports multi-robot operation: use `forRobot(robotId)` to get a
 * namespace-scoped handle that automatically prefixes topic names.
 *
 * All topic names come from `constants/rosTopics.js` — never hardcoded.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('TopicManager');

export class TopicManager {
  /**
   * @param {import('./ROSBridgeClient').ROSBridgeClient} bridgeClient
   */
  constructor(bridgeClient) {
    /** @private */
    this._client = bridgeClient;
    /**
     * Internal map: fullTopic → { type, callbacks[] }
     * @private
     */
    this._subscriptions = {};
    /**
     * Internal map: fullTopic → { type }
     * @private
     */
    this._publishers = {};

    // Route incoming publish messages
    this._client.on('publish', (msg) => {
      const sub = this._subscriptions[msg.topic];
      if (sub) {
        sub.callbacks.forEach(cb => {
          try { cb(msg.msg); } catch (e) { ErrorHandler.handle(e, 'TopicManager.callback'); }
        });
      }
    });
  }

  /* ─── Multi-robot scoping ──────────────────────────────────────── */

  /**
   * Return a namespace-scoped handle for a specific robot.
   * @param {string} robotId
   * @param {string} namespace — e.g. '/robot1'
   * @returns {{subscribe: Function, unsubscribe: Function, advertise: Function, publish: Function, unadvertise: Function}}
   */
  forRobot(robotId, namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    const self = this;
    return {
      subscribe(topic, type, callback)  { self.subscribe(`${ns}${topic}`, type, callback); },
      unsubscribe(topic, callback)      { self.unsubscribe(`${ns}${topic}`, callback); },
      advertise(topic, type)            { self.advertise(`${ns}${topic}`, type); },
      publish(topic, message)           { self.publish(`${ns}${topic}`, message); },
      unadvertise(topic)                { self.unadvertise(`${ns}${topic}`); },
    };
  }

  /* ─── Core API ─────────────────────────────────────────────────── */

  /**
   * Subscribe to a ROS2 topic.
   * @param {string}   topic    — Full topic path (including namespace).
   * @param {string}   type     — ROS message type.
   * @param {Function} callback — Invoked with the deserialized message.
   */
  subscribe(topic, type, callback) {
    if (!this._subscriptions[topic]) {
      this._subscriptions[topic] = { type, callbacks: [] };
      this._client.send({ op: 'subscribe', topic, type });
      log.info(`Subscribed → ${topic} (${type})`);
    }
    this._subscriptions[topic].callbacks.push(callback);
  }

  /**
   * Unsubscribe from a ROS2 topic.
   * @param {string}        topic
   * @param {Function|null} callback — Specific callback to remove, or null to remove all.
   */
  unsubscribe(topic, callback = null) {
    const sub = this._subscriptions[topic];
    if (!sub) return;

    if (callback) {
      sub.callbacks = sub.callbacks.filter(cb => cb !== callback);
      if (sub.callbacks.length > 0) return;
    }

    this._client.send({ op: 'unsubscribe', topic });
    delete this._subscriptions[topic];
    log.info(`Unsubscribed ← ${topic}`);
  }

  /**
   * Advertise a publisher.
   * @param {string} topic
   * @param {string} type
   */
  advertise(topic, type) {
    if (!this._publishers[topic]) {
      this._publishers[topic] = { type };
      this._client.send({ op: 'advertise', topic, type });
      log.info(`Advertised ↑ ${topic} (${type})`);
    }
  }

  /**
   * Publish a message.
   * @param {string} topic
   * @param {object} message
   */
  publish(topic, message) {
    if (!this._publishers[topic]) {
      log.warn(`Topic ${topic} not advertised — call advertise() first`);
      return;
    }
    this._client.send({ op: 'publish', topic, msg: message });
  }

  /**
   * Unadvertise a publisher.
   * @param {string} topic
   */
  unadvertise(topic) {
    if (!this._publishers[topic]) return;
    this._client.send({ op: 'unadvertise', topic });
    delete this._publishers[topic];
    log.info(`Unadvertised ↓ ${topic}`);
  }

  /* ─── Queries ──────────────────────────────────────────────────── */

  /** List all active subscriptions. */
  getSubscriptions() {
    return Object.entries(this._subscriptions).map(([topic, info]) => ({
      topic, type: info.type, subscriberCount: info.callbacks.length,
    }));
  }

  /** List all active publishers. */
  getPublishers() {
    return Object.entries(this._publishers).map(([topic, info]) => ({ topic, type: info.type }));
  }

  /** Tear down all subscriptions and publishers. */
  destroy() {
    Object.keys(this._subscriptions).forEach(t => this.unsubscribe(t));
    Object.keys(this._publishers).forEach(t => this.unadvertise(t));
    log.info('Destroyed — all topics released');
  }
}
