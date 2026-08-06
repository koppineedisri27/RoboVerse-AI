// src/marketplace/MarketplaceManager.js
/**
 * MarketplaceManager — Unified orchestrator for the Robot Marketplace.
 * Combines Robot, Sensor, EndEffector, and Environment libraries into a single access point.
 */

import { RobotLibrary } from './RobotLibrary';
import { SensorLibrary } from './SensorLibrary';
import { EndEffectorLibrary } from './EndEffectorLibrary';
import { EnvironmentLibrary } from './EnvironmentLibrary';

export class MarketplaceManager {
  constructor() {
    this.robots = new RobotLibrary();
    this.sensors = new SensorLibrary();
    this.effectors = new EndEffectorLibrary();
    this.environments = new EnvironmentLibrary();
  }

  /**
   * Global search across all libraries.
   * @param {string} query
   * @returns {object}
   */
  searchAll(query) {
    return {
      robots: this.robots.search(query),
      sensors: this.sensors.search(query),
      effectors: this.effectors.search(query),
      environments: this.environments.search(query),
    };
  }

  /**
   * Get summary counts for all assets.
   * @returns {object}
   */
  getSummary() {
    return {
      robots: this.robots.count,
      sensors: this.sensors.count,
      effectors: this.effectors.count,
      environments: this.environments.count,
    };
  }
}
