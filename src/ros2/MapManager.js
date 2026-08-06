// src/ros2/MapManager.js
/**
 * MapManager — placeholder for future map save/load services.
 *
 * When a real ROS2 navigation stack is available, this manager will
 * call services like /map_saver/save_map and /map_server/load_map.
 * For now it exposes the API surface and logs calls.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('MapManager');

export class MapManager {
  /**
   * @param {import('./ServiceManager').ServiceManager} serviceManager
   */
  constructor(serviceManager) {
    /** @private */
    this._serviceManager = serviceManager;
    /** @private */
    this._maps = {};
  }

  /**
   * Save the current map under a given name.
   * @param {string} name
   * @param {string} namespace — Robot namespace.
   * @returns {Promise<{success: boolean}>}
   */
  async saveMap(name, namespace = '') {
    try {
      log.info(`Saving map '${name}' (ns: ${namespace || '/'})…`);
      const result = await this._serviceManager.callService(
        `${namespace}/map_saver/save_map`,
        'nav2_msgs/srv/SaveMap',
        { map_topic: '/map', map_url: name, image_format: 'pgm', map_mode: 'trinary', free_thresh: 0.25, occupied_thresh: 0.65 }
      ).catch(() => null);

      if (result) {
        this._maps[name] = { savedAt: Date.now(), namespace };
        log.info(`Map '${name}' saved`);
        return { success: true };
      }
      log.warn(`Map save '${name}' — service unavailable (placeholder mode)`);
      return { success: false };
    } catch (e) {
      ErrorHandler.handle(e, 'MapManager.saveMap');
      return { success: false };
    }
  }

  /**
   * Load a previously saved map.
   * @param {string} name
   * @param {string} namespace
   * @returns {Promise<{success: boolean}>}
   */
  async loadMap(name, namespace = '') {
    try {
      log.info(`Loading map '${name}'…`);
      const result = await this._serviceManager.callService(
        `${namespace}/map_server/load_map`,
        'nav2_msgs/srv/LoadMap',
        { map_url: name }
      ).catch(() => null);

      if (result) {
        log.info(`Map '${name}' loaded`);
        return { success: true };
      }
      log.warn(`Map load '${name}' — service unavailable (placeholder mode)`);
      return { success: false };
    } catch (e) {
      ErrorHandler.handle(e, 'MapManager.loadMap');
      return { success: false };
    }
  }

  /**
   * List locally tracked maps.
   * @returns {object[]}
   */
  listMaps() {
    return Object.entries(this._maps).map(([name, info]) => ({ name, ...info }));
  }
}
