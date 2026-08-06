// src/ros2/PluginSystem.js
/**
 * PluginSystem — extensible robot-type plugin architecture.
 *
 * Plugins are plain JS objects conforming to the RobotPlugin interface.
 * They declare their own topics, services, actions, telemetry extractors,
 * and capabilities — the core never needs to know about specific robot types.
 *
 * Plugins are registered via `registerPlugin()` or loaded from
 * the `src/ros2/plugins/` directory at startup.
 *
 * @typedef {object} RobotPlugin
 * @property {string}   id            — Unique plugin identifier.
 * @property {string}   displayName   — Human-readable name.
 * @property {string}   robotType     — From RobotTypes constant.
 * @property {string[]} capabilities  — List of capability strings.
 * @property {Array<{topic: string, type: string, direction: 'sub'|'pub'}>} topics
 * @property {Array<{name: string, type: string}>}                          services
 * @property {Array<{name: string, type: string}>}                          actions
 * @property {Function} [onAttach]    — Called when the plugin is attached to a robot.
 * @property {Function} [onDetach]    — Called when the plugin is detached.
 * @property {Function} [extractTelemetry] — Given raw topic data, returns a telemetry object.
 */

import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('PluginSystem');

export class PluginSystem {
  constructor() {
    /**
     * pluginId → RobotPlugin
     * @private
     */
    this._plugins = {};
  }

  /**
   * Register a plugin.
   * @param {RobotPlugin} plugin
   */
  registerPlugin(plugin) {
    if (!plugin.id) {
      ErrorHandler.handle('Plugin missing "id"', 'PluginSystem');
      return;
    }
    if (this._plugins[plugin.id]) {
      log.warn(`Plugin '${plugin.id}' already registered — replacing`);
    }
    this._plugins[plugin.id] = {
      id: plugin.id,
      displayName: plugin.displayName || plugin.id,
      robotType: plugin.robotType || 'Custom',
      capabilities: plugin.capabilities || [],
      topics: plugin.topics || [],
      services: plugin.services || [],
      actions: plugin.actions || [],
      onAttach: plugin.onAttach || null,
      onDetach: plugin.onDetach || null,
      extractTelemetry: plugin.extractTelemetry || null,
    };
    log.info(`Plugin registered: ${plugin.id} (${plugin.displayName})`);
  }

  /**
   * Unregister a plugin.
   * @param {string} pluginId
   */
  unregisterPlugin(pluginId) {
    if (!this._plugins[pluginId]) return;
    delete this._plugins[pluginId];
    log.info(`Plugin unregistered: ${pluginId}`);
  }

  /**
   * Get a registered plugin by ID.
   * @param {string} pluginId
   * @returns {RobotPlugin|null}
   */
  getPlugin(pluginId) {
    return this._plugins[pluginId] || null;
  }

  /**
   * Find a plugin by robot type.
   * @param {string} robotType
   * @returns {RobotPlugin|null}
   */
  findByType(robotType) {
    return Object.values(this._plugins).find(p => p.robotType === robotType) || null;
  }

  /**
   * List all registered plugins.
   * @returns {RobotPlugin[]}
   */
  listPlugins() {
    return Object.values(this._plugins);
  }

  /**
   * Attach a plugin to a robot — sets up the plugin's topics, services, etc.
   * @param {string} pluginId
   * @param {object} context — { robotId, namespace, topicManager, serviceManager, actionManager }
   */
  attachToRobot(pluginId, context) {
    const plugin = this._plugins[pluginId];
    if (!plugin) {
      ErrorHandler.handle(`Plugin '${pluginId}' not found`, 'PluginSystem');
      return;
    }
    try {
      if (plugin.onAttach) plugin.onAttach(context);
      log.info(`Plugin '${pluginId}' attached to robot '${context.robotId}'`);
    } catch (e) {
      ErrorHandler.handle(e, 'PluginSystem.attachToRobot');
    }
  }

  /**
   * Detach a plugin from a robot.
   * @param {string} pluginId
   * @param {object} context
   */
  detachFromRobot(pluginId, context) {
    const plugin = this._plugins[pluginId];
    if (!plugin) return;
    try {
      if (plugin.onDetach) plugin.onDetach(context);
      log.info(`Plugin '${pluginId}' detached from robot '${context.robotId}'`);
    } catch (e) {
      ErrorHandler.handle(e, 'PluginSystem.detachFromRobot');
    }
  }

  /**
   * Load built-in plugins from the plugins directory.
   * Each plugin module must export a default RobotPlugin object.
   * @param {Array<RobotPlugin>} pluginModules — Array of imported plugin objects.
   */
  loadBuiltins(pluginModules) {
    pluginModules.forEach(mod => {
      try {
        this.registerPlugin(mod);
      } catch (e) {
        ErrorHandler.handle(e, 'PluginSystem.loadBuiltins');
      }
    });
    log.info(`Loaded ${pluginModules.length} built-in plugins`);
  }
}
