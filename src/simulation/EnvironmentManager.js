// src/simulation/EnvironmentManager.js
/**
 * EnvironmentManager — loads and manages simulation environment presets.
 *
 * Each environment defines:
 *   • Static geometry (walls, obstacles, ground)
 *   • Lighting / ambient conditions
 *   • Spawn points for robots
 *   • Optional waypoint graphs
 */

import { Logger } from '../ros2/Logger';

const log = Logger.getLogger('EnvironmentManager');

/**
 * @typedef {object} EnvironmentPreset
 * @property {string}  id
 * @property {string}  name
 * @property {string}  category
 * @property {string}  description
 * @property {{x:number,y:number,z:number}} size — bounding box in metres
 * @property {object[]} obstacles
 * @property {{x:number,y:number,z:number}[]} spawnPoints
 * @property {object}  lighting
 * @property {string}  groundTexture
 */

/** Built-in environment presets. */
const PRESETS = [
  {
    id: 'factory',
    name: 'Smart Factory',
    category: 'Industrial',
    description: 'Industrial manufacturing floor with conveyor belts, shelving, and assembly stations.',
    size: { x: 50, y: 30, z: 8 },
    obstacles: [
      { type: 'box', position: { x: 10, y: 5, z: 1 }, size: { x: 6, y: 1, z: 2 }, label: 'Conveyor Belt' },
      { type: 'box', position: { x: 25, y: 15, z: 2 }, size: { x: 4, y: 4, z: 4 }, label: 'Assembly Station' },
      { type: 'cylinder', position: { x: 40, y: 10, z: 1.5 }, radius: 1.5, height: 3, label: 'Storage Silo' },
    ],
    spawnPoints: [
      { x: 2, y: 2, z: 0 }, { x: 2, y: 15, z: 0 }, { x: 2, y: 28, z: 0 },
    ],
    lighting: { ambient: 0.6, directional: 0.8, color: '#ffe8c0' },
    groundTexture: 'concrete',
  },
  {
    id: 'warehouse',
    name: 'Distribution Warehouse',
    category: 'Logistics',
    description: 'Large warehouse with shelving racks and loading docks.',
    size: { x: 80, y: 40, z: 12 },
    obstacles: [
      { type: 'box', position: { x: 15, y: 10, z: 3 }, size: { x: 1, y: 30, z: 6 }, label: 'Rack Row A' },
      { type: 'box', position: { x: 30, y: 10, z: 3 }, size: { x: 1, y: 30, z: 6 }, label: 'Rack Row B' },
      { type: 'box', position: { x: 45, y: 10, z: 3 }, size: { x: 1, y: 30, z: 6 }, label: 'Rack Row C' },
      { type: 'box', position: { x: 60, y: 10, z: 3 }, size: { x: 1, y: 30, z: 6 }, label: 'Rack Row D' },
    ],
    spawnPoints: [
      { x: 5, y: 5, z: 0 }, { x: 5, y: 35, z: 0 }, { x: 75, y: 5, z: 0 },
    ],
    lighting: { ambient: 0.5, directional: 0.7, color: '#ffffff' },
    groundTexture: 'polished_concrete',
  },
  {
    id: 'laboratory',
    name: 'Research Laboratory',
    category: 'Research',
    description: 'Clean-room style lab with benches, equipment, and narrow aisles.',
    size: { x: 20, y: 15, z: 4 },
    obstacles: [
      { type: 'box', position: { x: 5, y: 3, z: 0.5 }, size: { x: 4, y: 1, z: 1 }, label: 'Lab Bench A' },
      { type: 'box', position: { x: 5, y: 8, z: 0.5 }, size: { x: 4, y: 1, z: 1 }, label: 'Lab Bench B' },
      { type: 'box', position: { x: 15, y: 7, z: 1 }, size: { x: 2, y: 2, z: 2 }, label: 'Equipment Rack' },
    ],
    spawnPoints: [
      { x: 1, y: 1, z: 0 }, { x: 1, y: 12, z: 0 },
    ],
    lighting: { ambient: 0.8, directional: 0.6, color: '#e0f0ff' },
    groundTexture: 'tile',
  },
  {
    id: 'hospital',
    name: 'Hospital Wing',
    category: 'Healthcare',
    description: 'Hospital corridor with rooms, nurses station, and elevator lobby.',
    size: { x: 40, y: 12, z: 3.5 },
    obstacles: [
      { type: 'box', position: { x: 10, y: 0, z: 1.5 }, size: { x: 0.2, y: 5, z: 3 }, label: 'Wall A' },
      { type: 'box', position: { x: 20, y: 0, z: 1.5 }, size: { x: 0.2, y: 5, z: 3 }, label: 'Wall B' },
      { type: 'box', position: { x: 30, y: 0, z: 1.5 }, size: { x: 0.2, y: 5, z: 3 }, label: 'Wall C' },
    ],
    spawnPoints: [
      { x: 2, y: 6, z: 0 }, { x: 38, y: 6, z: 0 },
    ],
    lighting: { ambient: 0.7, directional: 0.5, color: '#ffffff' },
    groundTexture: 'vinyl',
  },
  {
    id: 'agriculture',
    name: 'Agriculture Field',
    category: 'Agriculture',
    description: 'Open agricultural field with crop rows and irrigation channels.',
    size: { x: 100, y: 100, z: 2 },
    obstacles: [
      { type: 'box', position: { x: 20, y: 50, z: 0.3 }, size: { x: 60, y: 0.5, z: 0.6 }, label: 'Crop Row 1' },
      { type: 'box', position: { x: 20, y: 55, z: 0.3 }, size: { x: 60, y: 0.5, z: 0.6 }, label: 'Crop Row 2' },
      { type: 'box', position: { x: 20, y: 60, z: 0.3 }, size: { x: 60, y: 0.5, z: 0.6 }, label: 'Crop Row 3' },
    ],
    spawnPoints: [
      { x: 5, y: 5, z: 0 }, { x: 5, y: 95, z: 0 }, { x: 95, y: 50, z: 0 },
    ],
    lighting: { ambient: 0.9, directional: 1.0, color: '#fff5d0' },
    groundTexture: 'soil',
  },
  {
    id: 'office',
    name: 'Modern Office',
    category: 'Commercial',
    description: 'Open-plan office with desks, meeting rooms, and a kitchen.',
    size: { x: 30, y: 20, z: 3 },
    obstacles: [
      { type: 'box', position: { x: 8, y: 5, z: 0.4 }, size: { x: 3, y: 1.5, z: 0.8 }, label: 'Desk Cluster A' },
      { type: 'box', position: { x: 8, y: 12, z: 0.4 }, size: { x: 3, y: 1.5, z: 0.8 }, label: 'Desk Cluster B' },
      { type: 'box', position: { x: 22, y: 8, z: 1.5 }, size: { x: 5, y: 4, z: 3 }, label: 'Meeting Room' },
    ],
    spawnPoints: [
      { x: 2, y: 2, z: 0 }, { x: 28, y: 18, z: 0 },
    ],
    lighting: { ambient: 0.75, directional: 0.55, color: '#fffbe6' },
    groundTexture: 'carpet',
  },
  {
    id: 'outdoor',
    name: 'Urban Outdoor',
    category: 'Outdoor',
    description: 'City sidewalk and park area with benches, trees, and crosswalks.',
    size: { x: 60, y: 40, z: 5 },
    obstacles: [
      { type: 'cylinder', position: { x: 15, y: 10, z: 2 }, radius: 0.5, height: 4, label: 'Tree A' },
      { type: 'cylinder', position: { x: 30, y: 25, z: 2 }, radius: 0.5, height: 4, label: 'Tree B' },
      { type: 'box', position: { x: 45, y: 8, z: 0.3 }, size: { x: 2, y: 0.5, z: 0.6 }, label: 'Bench' },
    ],
    spawnPoints: [
      { x: 5, y: 20, z: 0 }, { x: 55, y: 20, z: 0 },
    ],
    lighting: { ambient: 0.85, directional: 1.0, color: '#ffe4b0' },
    groundTexture: 'asphalt',
  },
  {
    id: 'construction',
    name: 'Construction Site',
    category: 'Construction',
    description: 'Active construction site with scaffolding, debris, and heavy equipment zones.',
    size: { x: 70, y: 50, z: 15 },
    obstacles: [
      { type: 'box', position: { x: 20, y: 20, z: 4 }, size: { x: 10, y: 10, z: 8 }, label: 'Building Frame' },
      { type: 'box', position: { x: 50, y: 30, z: 1 }, size: { x: 8, y: 3, z: 2 }, label: 'Material Stack' },
      { type: 'cylinder', position: { x: 35, y: 10, z: 5 }, radius: 2, height: 10, label: 'Crane Base' },
    ],
    spawnPoints: [
      { x: 5, y: 5, z: 0 }, { x: 65, y: 45, z: 0 },
    ],
    lighting: { ambient: 0.7, directional: 0.9, color: '#ffddaa' },
    groundTexture: 'gravel',
  },
];

export class EnvironmentManager {
  constructor() {
    /** @type {Map<string, EnvironmentPreset>} */
    this._presets = new Map();
    PRESETS.forEach(p => this._presets.set(p.id, p));

    /** Currently active environment. */
    this.activeEnvironment = null;

    log.info(`EnvironmentManager initialised with ${this._presets.size} presets`);
  }

  /**
   * List all available environment presets.
   * @returns {EnvironmentPreset[]}
   */
  listPresets() {
    return [...this._presets.values()];
  }

  /**
   * Get categories with counts.
   * @returns {object[]}
   */
  getCategories() {
    const cats = {};
    this._presets.forEach(p => {
      cats[p.category] = (cats[p.category] || 0) + 1;
    });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }

  /**
   * Get a preset by ID.
   * @param {string} id
   * @returns {EnvironmentPreset|null}
   */
  getPreset(id) {
    return this._presets.get(id) || null;
  }

  /**
   * Load an environment preset as the active environment.
   * @param {string} presetId
   * @returns {EnvironmentPreset|null}
   */
  loadPreset(presetId) {
    const preset = this._presets.get(presetId);
    if (!preset) {
      log.warn(`Preset "${presetId}" not found`);
      return null;
    }
    this.activeEnvironment = { ...preset };
    log.info(`Environment loaded: ${preset.name}`);
    return this.activeEnvironment;
  }

  /**
   * Register a custom environment preset.
   * @param {EnvironmentPreset} preset
   */
  registerPreset(preset) {
    if (!preset?.id || !preset?.name) {
      throw new Error('EnvironmentManager.registerPreset: preset must have id and name');
    }
    this._presets.set(preset.id, preset);
    log.info(`Custom preset registered: ${preset.name}`);
  }

  /**
   * Get the active environment's spawn points.
   * @returns {{x:number,y:number,z:number}[]}
   */
  getSpawnPoints() {
    return this.activeEnvironment?.spawnPoints || [{ x: 0, y: 0, z: 0 }];
  }
}
