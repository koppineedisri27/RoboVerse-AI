// src/ros2/TFManager.js
/**
 * TFManager — subscribes to /tf and /tf_static for each robot namespace
 * and builds a transform tree that the UI can visualise.
 *
 * Supports multiple robots — each with its own TF subtree.
 *
 * @example
 *   tfManager.startListening('/robot1');
 *   const tree = tfManager.getTree('/robot1');
 */

import { RosTopics, RosMsgTypes } from '../constants/rosTopics';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('TFManager');

export class TFManager {
  /**
   * @param {import('./TopicManager').TopicManager} topicManager
   */
  constructor(topicManager) {
    /** @private */
    this._topicManager = topicManager;
    /**
     * Per-robot TF trees: namespace → { frames: Map<string, TFFrame> }
     * @private
     */
    this._trees = {};
  }

  /**
   * Begin listening for TF messages under the given namespace.
   * @param {string} namespace — e.g. '/robot1' or '' for global.
   */
  startListening(namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    if (this._trees[ns]) return; // already listening

    this._trees[ns] = { frames: new Map() };

    const handler = (msg) => this._processTFMessage(ns, msg);

    this._topicManager.subscribe(`${ns}${RosTopics.TF}`, RosMsgTypes.TF, handler);
    this._topicManager.subscribe(`${ns}${RosTopics.TF_STATIC}`, RosMsgTypes.TF_STATIC, handler);

    log.info(`Listening for TF on namespace '${ns || '/'}'`);
  }

  /**
   * Stop listening for TF messages under the given namespace.
   * @param {string} namespace
   */
  stopListening(namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    if (!this._trees[ns]) return;

    this._topicManager.unsubscribe(`${ns}${RosTopics.TF}`);
    this._topicManager.unsubscribe(`${ns}${RosTopics.TF_STATIC}`);

    delete this._trees[ns];
    log.info(`Stopped TF on namespace '${ns || '/'}'`);
  }

  /**
   * Get the TF tree for a given namespace.
   * @param {string} namespace
   * @returns {Array<{frameId: string, parentId: string, translation: object, rotation: object, stamp: number}>}
   */
  getTree(namespace = '') {
    const ns = namespace.replace(/\/+$/, '');
    const tree = this._trees[ns];
    if (!tree) return [];
    return Array.from(tree.frames.values());
  }

  /**
   * Get all namespaces currently being tracked.
   * @returns {string[]}
   */
  getNamespaces() {
    return Object.keys(this._trees);
  }

  /**
   * Look up a specific frame.
   * @param {string} namespace
   * @param {string} frameId
   * @returns {object|null}
   */
  getFrame(namespace, frameId) {
    const ns = namespace.replace(/\/+$/, '');
    return this._trees[ns]?.frames.get(frameId) || null;
  }

  /** Tear down all listeners. */
  destroy() {
    Object.keys(this._trees).forEach(ns => this.stopListening(ns));
    log.info('Destroyed');
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private */
  _processTFMessage(namespace, msg) {
    try {
      const transforms = msg.transforms || [];
      const tree = this._trees[namespace];
      if (!tree) return;

      transforms.forEach(tf => {
        const frameId = tf.child_frame_id || tf.childFrameId || 'unknown';
        const parentId = tf.header?.frame_id || tf.header?.frameId || '';

        tree.frames.set(frameId, {
          frameId,
          parentId,
          translation: tf.transform?.translation || { x: 0, y: 0, z: 0 },
          rotation: tf.transform?.rotation || { x: 0, y: 0, z: 0, w: 1 },
          stamp: tf.header?.stamp?.sec || Date.now() / 1000,
        });
      });
    } catch (e) {
      ErrorHandler.handle(e, 'TFManager');
    }
  }
}
