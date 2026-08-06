// src/ros2/ROSVersionResolver.js
/**
 * ROSVersionResolver — runtime ROS2 distribution detection.
 *
 * Queries the rosbridge_server for its ROS distribution metadata.
 * Returns a normalised string (e.g. 'humble', 'iron', 'jazzy', 'unknown').
 *
 * Zero hardcoded version strings — if a new distro is released,
 * it simply resolves to the new name. All consumers handle 'unknown' gracefully.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('ROSVersionResolver');

export class ROSVersionResolver {
  /**
   * @param {import('./ROSBridgeClient').ROSBridgeClient} bridgeClient
   */
  constructor(bridgeClient) {
    /** @private */
    this._client = bridgeClient;
    /** Detected distro string — null until resolved. */
    this.distro = null;
    /** Detected ROS version number (e.g. 2). */
    this.rosVersion = null;
  }

  /**
   * Attempt to detect the ROS2 distribution by calling a rosbridge service.
   * Falls back to 'unknown' if the server does not support this query.
   * @returns {Promise<string>} Normalised distro name.
   */
  async resolve() {
    try {
      const id = `version_${Date.now()}`;
      const result = await new Promise((res) => {
        const timeout = setTimeout(() => res(null), 3000);

        this._client.onResponse(id, (msg) => {
          clearTimeout(timeout);
          res(msg);
        });

        this._client.send({
          op: 'call_service',
          id,
          service: '/rosapi/get_param',
          args: { name: '/rosdistro', default: 'unknown' },
        });
      });

      if (result?.values?.value) {
        this.distro = String(result.values.value).trim().toLowerCase();
      } else {
        this.distro = 'unknown';
      }
    } catch (e) {
      ErrorHandler.handle(e, 'ROSVersionResolver');
      this.distro = 'unknown';
    }

    this.rosVersion = 2; // rosbridge implies ROS 2
    log.info(`Detected ROS2 distro: ${this.distro}`);
    return this.distro;
  }

  /**
   * Return the last resolved distro, or 'unknown'.
   * @returns {string}
   */
  getDistro() {
    return this.distro || 'unknown';
  }

  /**
   * Check whether a specific feature is available on this distro.
   * Override or extend as future distros introduce new capabilities.
   * @param {string} feature
   * @returns {boolean}
   */
  supportsFeature(feature) {
    // Placeholder — all features assumed available
    log.debug(`supportsFeature('${feature}') → true (default)`);
    return true;
  }
}
