// src/marketplace/EnvironmentLibrary.js
/**
 * EnvironmentLibrary — thin wrapper that re-exports the simulation
 * EnvironmentManager's presets for the Marketplace UI.
 *
 * Keeps Marketplace and Simulation layers decoupled while allowing
 * the marketplace to display and filter environment presets.
 */

import { EnvironmentManager } from '../simulation/EnvironmentManager';

export class EnvironmentLibrary {
  constructor() {
    this._envManager = new EnvironmentManager();
  }

  /** List all environment presets. */
  listAll() { return this._envManager.listPresets(); }

  /** Get preset by ID. */
  getById(id) { return this._envManager.getPreset(id); }

  /** Get unique categories. */
  getCategories() { return this._envManager.getCategories(); }

  /** Filter by category. */
  getByCategory(category) {
    return this.listAll().filter(e => e.category === category);
  }

  /** Search by name or description. */
  search(query) {
    const q = query.toLowerCase();
    return this.listAll().filter(e =>
      e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
  }

  /** Register a custom preset. */
  register(preset) { this._envManager.registerPreset(preset); }

  get count() { return this.listAll().length; }
}
