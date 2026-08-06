// src/marketplace/EndEffectorLibrary.js
/**
 * EndEffectorLibrary — catalogue of end-effector / tool definitions.
 */

const END_EFFECTORS = [
  {
    id: 'parallel_gripper', name: 'Parallel Gripper',     category: 'Gripper',
    description: 'Two-finger parallel jaw gripper for general pick-and-place.',
    specs: { openWidth: 85, force: 40, weight: 0.9 },
    thumbnail: '✌️', popularity: 95,
  },
  {
    id: 'vacuum_gripper', name: 'Vacuum Gripper',        category: 'Gripper',
    description: 'Suction-based gripper for flat and smooth surfaces.',
    specs: { cups: 4, liftForce: 20, weight: 0.5 },
    thumbnail: '🫧', popularity: 85,
  },
  {
    id: 'soft_gripper', name: 'Soft Gripper',            category: 'Gripper',
    description: 'Pneumatic soft fingers for delicate and irregularly shaped objects.',
    specs: { fingers: 3, payload: 2, weight: 0.3 },
    thumbnail: '🧤', popularity: 60,
  },
  {
    id: 'magnetic_gripper', name: 'Magnetic Gripper',    category: 'Gripper',
    description: 'Electromagnetic gripper for ferromagnetic parts.',
    specs: { holdForce: 50, activationTime: 0.1, weight: 1.2 },
    thumbnail: '🧲', popularity: 55,
  },
  {
    id: 'welding_torch', name: 'Welding Torch',          category: 'Tool',
    description: 'MIG/TIG welding torch end-effector.',
    specs: { weldType: 'MIG/TIG', power: 250, weight: 2.5 },
    thumbnail: '🔥', popularity: 50,
  },
  {
    id: 'spray_gun', name: 'Spray Gun',                  category: 'Tool',
    description: 'Pneumatic spray gun for painting and coating.',
    specs: { flowRate: 200, pattern: 'fan', weight: 1.0 },
    thumbnail: '🎨', popularity: 45,
  },
  {
    id: 'screwdriver', name: 'Electric Screwdriver',     category: 'Tool',
    description: 'Motorised screwdriver for assembly operations.',
    specs: { torque: 5, speed: 1000, weight: 0.8 },
    thumbnail: '🔧', popularity: 65,
  },
  {
    id: 'suction_cup', name: 'Suction Cup',              category: 'Gripper',
    description: 'Single large suction cup for heavyweight flat objects.',
    specs: { diameter: 120, liftForce: 80, weight: 0.4 },
    thumbnail: '⭕', popularity: 50,
  },
];

export class EndEffectorLibrary {
  constructor() {
    /** @type {Map<string, object>} */
    this._effectors = new Map();
    END_EFFECTORS.forEach(e => this._effectors.set(e.id, e));
  }

  listAll() { return [...this._effectors.values()]; }
  getById(id) { return this._effectors.get(id) || null; }
  getByCategory(cat) { return this.listAll().filter(e => e.category === cat); }

  getCategories() {
    const cats = {};
    this._effectors.forEach(e => { cats[e.category] = (cats[e.category] || 0) + 1; });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }

  search(query) {
    const q = query.toLowerCase();
    return this.listAll().filter(e =>
      e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
  }

  register(effector) {
    if (!effector?.id) throw new Error('EndEffector must have an id');
    this._effectors.set(effector.id, effector);
  }

  get count() { return this._effectors.size; }
}
