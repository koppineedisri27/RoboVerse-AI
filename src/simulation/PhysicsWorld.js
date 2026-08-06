// src/simulation/PhysicsWorld.js
/**
 * PhysicsWorld — lightweight rigid-body physics for the built-in simulator.
 *
 * Implements simplified Euler integration for position, velocity, and
 * orientation of rigid bodies. Intended as a quick-start physics layer;
 * for production fidelity, plug in MuJoCo/Bullet via WASM.
 *
 * Features:
 *   • Gravity
 *   • Collision detection (AABB)
 *   • Ground plane constraint
 *   • Damping
 */

import { Logger } from '../ros2/Logger';

const log = Logger.getLogger('PhysicsWorld');

/**
 * @typedef {object} RigidBody
 * @property {string}  id
 * @property {{x:number,y:number,z:number}} position
 * @property {{x:number,y:number,z:number}} velocity
 * @property {{x:number,y:number,z:number}} rotation  — Euler angles (rad)
 * @property {{x:number,y:number,z:number}} angularVelocity
 * @property {number}  mass
 * @property {{x:number,y:number,z:number}} size — AABB half-extents
 * @property {boolean} isStatic
 * @property {number}  damping — linear damping [0,1]
 */

export class PhysicsWorld {
  constructor() {
    /** @type {Map<string, RigidBody>} */
    this.bodies = new Map();
    /** Ground plane height. */
    this.groundZ = 0;
    /** Coefficient of restitution (bounce). */
    this.restitution = 0.3;
    /** Global gravity (m/s²). */
    this.gravity = { x: 0, y: 0, z: -9.81 };
    log.info('PhysicsWorld created');
  }

  /**
   * Add a rigid body.
   * @param {RigidBody} body
   */
  addBody(body) {
    const b = {
      id: body.id,
      position: { x: 0, y: 0, z: 0, ...body.position },
      velocity: { x: 0, y: 0, z: 0, ...body.velocity },
      rotation: { x: 0, y: 0, z: 0, ...body.rotation },
      angularVelocity: { x: 0, y: 0, z: 0, ...body.angularVelocity },
      mass: body.mass ?? 1,
      size: { x: 0.5, y: 0.5, z: 0.5, ...body.size },
      isStatic: body.isStatic ?? false,
      damping: body.damping ?? 0.01,
    };
    this.bodies.set(b.id, b);
  }

  /**
   * Remove a rigid body.
   * @param {string} id
   */
  removeBody(id) {
    this.bodies.delete(id);
  }

  /**
   * Step the physics world forward by dt seconds.
   * @param {number} dt — time step in seconds.
   * @param {{x:number,y:number,z:number}} [gravity]
   */
  step(dt, gravity) {
    const g = gravity || this.gravity;

    this.bodies.forEach(body => {
      if (body.isStatic) return;

      // Apply gravity
      body.velocity.x += g.x * dt;
      body.velocity.y += g.y * dt;
      body.velocity.z += g.z * dt;

      // Apply damping
      const d = 1 - body.damping;
      body.velocity.x *= d;
      body.velocity.y *= d;
      body.velocity.z *= d;

      // Integrate position
      body.position.x += body.velocity.x * dt;
      body.position.y += body.velocity.y * dt;
      body.position.z += body.velocity.z * dt;

      // Integrate rotation
      body.rotation.x += body.angularVelocity.x * dt;
      body.rotation.y += body.angularVelocity.y * dt;
      body.rotation.z += body.angularVelocity.z * dt;

      // Ground constraint
      const minZ = this.groundZ + body.size.z;
      if (body.position.z < minZ) {
        body.position.z = minZ;
        body.velocity.z = -body.velocity.z * this.restitution;
      }
    });

    // Simple AABB collision detection between dynamic bodies
    this._resolveCollisions();
  }

  /**
   * Get a body by ID.
   * @param {string} id
   * @returns {RigidBody|undefined}
   */
  getBody(id) {
    return this.bodies.get(id);
  }

  /** List all bodies. */
  listBodies() {
    return [...this.bodies.values()];
  }

  /** Reset all bodies to zero velocity/angular velocity. */
  resetVelocities() {
    this.bodies.forEach(b => {
      b.velocity = { x: 0, y: 0, z: 0 };
      b.angularVelocity = { x: 0, y: 0, z: 0 };
    });
  }

  /** @private AABB collision resolution. */
  _resolveCollisions() {
    const arr = [...this.bodies.values()].filter(b => !b.isStatic);
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i];
        const b = arr[j];
        if (this._aabbOverlap(a, b)) {
          // Simple elastic response: swap velocity components
          const tmp = { ...a.velocity };
          a.velocity = { ...b.velocity };
          b.velocity = tmp;
          // Separate by pushing apart along z
          const sep = (a.size.z + b.size.z) * 0.01;
          a.position.z += sep;
          b.position.z -= sep;
        }
      }
    }
  }

  /** @private */
  _aabbOverlap(a, b) {
    return (
      Math.abs(a.position.x - b.position.x) < (a.size.x + b.size.x) &&
      Math.abs(a.position.y - b.position.y) < (a.size.y + b.size.y) &&
      Math.abs(a.position.z - b.position.z) < (a.size.z + b.size.z)
    );
  }

  /** Clear all bodies. */
  destroy() {
    this.bodies.clear();
  }
}
