// src/sdk/RobotPluginSDK.js
/**
 * RobotPluginSDK — Public SDK for 3rd-party developers to extend RoboVerse.
 *
 * Provides helper utilities, base templates, and validator functions
 * for creating custom robot plugins without modifying core codebase.
 *
 * @example
 *   import { RobotPluginSDK } from 'roboverse-sdk';
 *   const myPlugin = RobotPluginSDK.createPlugin({ ... });
 */

export class RobotPluginSDK {
  /**
   * Helper factory to define a valid RobotPlugin.
   * @param {object} definition
   * @returns {object}
   */
  static createPlugin(definition) {
    const errors = RobotPluginSDK.validatePlugin(definition);
    if (errors.length > 0) {
      throw new Error(`[RobotPluginSDK] Invalid plugin definition: ${errors.join(', ')}`);
    }

    return {
      id: definition.id,
      displayName: definition.displayName || definition.id,
      robotType: definition.robotType || 'CustomRobot',
      capabilities: definition.capabilities || [],
      topics: definition.topics || [],
      services: definition.services || [],
      actions: definition.actions || [],
      onAttach: definition.onAttach || null,
      onDetach: definition.onDetach || null,
      extractTelemetry: definition.extractTelemetry || null,
    };
  }

  /**
   * Validate a plugin object against standard requirements.
   * @param {object} plugin
   * @returns {string[]} List of validation error strings (empty if valid).
   */
  static validatePlugin(plugin) {
    const errors = [];
    if (!plugin) return ['Plugin definition cannot be null or undefined'];
    if (!plugin.id || typeof plugin.id !== 'string') errors.push('Missing string property "id"');
    if (plugin.topics && !Array.isArray(plugin.topics)) errors.push('"topics" must be an array');
    if (plugin.services && !Array.isArray(plugin.services)) errors.push('"services" must be an array');
    if (plugin.actions && !Array.isArray(plugin.actions)) errors.push('"actions" must be an array');
    return errors;
  }
}
