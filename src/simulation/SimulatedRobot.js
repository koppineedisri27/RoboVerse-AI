// src/simulation/SimulatedRobot.js
/**
 * SimulatedRobot — virtual robot instance running inside the SimulationEngine.
 *
 * Each SimulatedRobot:
 *   • Has a PhysicsWorld body for kinematics / dynamics.
 *   • Owns a set of SimulatedSensors that produce synthetic data every tick.
 *   • Accepts velocity commands (cmd_vel) and joint commands.
 *   • Exposes the same telemetry interface as a real robot so the rest of
 *     the stack (RobotStateSynchronizer, DigitalTwinSynchronizer) cannot
 *     distinguish between simulated and physical hardware.
 */

import { Logger } from '../ros2/Logger';
import { ErrorHandler } from '../ros2/ErrorHandler';

const log = Logger.getLogger('SimulatedRobot');

export class SimulatedRobot {
  /**
   * @param {object} opts
   * @param {string} opts.id         — Unique robot identifier.
   * @param {string} opts.type       — Robot type (matches RobotTypes enum).
   * @param {string} [opts.namespace] — ROS2 namespace.
   * @param {{x:number,y:number,z:number}} [opts.position]
   * @param {string[]} [opts.capabilities]
   * @param {object}   [opts.metadata]
   */
  constructor({
    id,
    type = 'MobileRobot',
    namespace = '',
    position = { x: 0, y: 0, z: 0 },
    capabilities = [],
    metadata = {},
  } = {}) {
    if (!id) throw new Error('SimulatedRobot requires an id');

    this.id = id;
    this.type = type;
    this.namespace = namespace || `/${id}`;

    /** Kinematic state */
    this.position = { ...position };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.orientation = { x: 0, y: 0, z: 0, w: 1 }; // quaternion
    this.heading = 0; // radians

    /** Joint state (for arms / manipulators) */
    this.joints = {};

    /** Capabilities declared by the robot */
    this.capabilities = [...capabilities];

    /** Arbitrary metadata */
    this.metadata = { ...metadata };

    /** @type {import('./SimulatedSensor').SimulatedSensor[]} */
    this.sensors = [];

    /** End-effector state */
    this.endEffector = { type: null, state: 'open' };

    /** Battery simulation */
    this.battery = { percentage: 100, voltage: 24.0, charging: false };

    /** Health / diagnostics */
    this.health = { cpu: 15, ram: 30, temperature: 35, errors: 0 };

    /** Whether the robot has been emergency-stopped */
    this.eStopped = false;

    /** Commanded velocity (set by external command, consumed by update()) */
    this._cmdVel = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };

    /** @private */
    this._initialPosition = { ...position };

    log.info(`SimulatedRobot created: ${id} (${type})`);
  }

  /* ─── Commands ─────────────────────────────────────────────────── */

  /**
   * Set commanded velocity (Twist).
   * @param {{linear:{x:number,y:number,z:number}, angular:{x:number,y:number,z:number}}} twist
   */
  setCmdVel(twist) {
    if (this.eStopped) return;
    this._cmdVel = {
      linear: { x: 0, y: 0, z: 0, ...twist?.linear },
      angular: { x: 0, y: 0, z: 0, ...twist?.angular },
    };
  }

  /**
   * Set joint position targets.
   * @param {object} jointTargets — { jointName: targetAngle }
   */
  setJointTargets(jointTargets) {
    if (this.eStopped) return;
    for (const [name, target] of Object.entries(jointTargets)) {
      if (!this.joints[name]) {
        this.joints[name] = { position: 0, velocity: 0, effort: 0, target: 0 };
      }
      this.joints[name].target = target;
    }
  }

  /** Trigger emergency stop. */
  emergencyStop() {
    this.eStopped = true;
    this._cmdVel = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
    this.velocity = { x: 0, y: 0, z: 0 };
    log.warn(`[${this.id}] EMERGENCY STOP`);
  }

  /** Release emergency stop. */
  releaseEStop() {
    this.eStopped = false;
    log.info(`[${this.id}] E-Stop released`);
  }

  /* ─── Sensor management ────────────────────────────────────────── */

  /**
   * Attach a sensor.
   * @param {import('./SimulatedSensor').SimulatedSensor} sensor
   */
  addSensor(sensor) {
    this.sensors.push(sensor);
  }

  /**
   * Remove a sensor by id.
   * @param {string} sensorId
   */
  removeSensor(sensorId) {
    this.sensors = this.sensors.filter(s => s.id !== sensorId);
  }

  /* ─── Simulation tick ──────────────────────────────────────────── */

  /**
   * Called by SimulationEngine each physics step.
   * @param {number} dt      — time step (seconds)
   * @param {number} simTime — total elapsed sim time
   * @param {{x:number,y:number,z:number}} gravity
   */
  update(dt, simTime, gravity) {
    if (this.eStopped) return;

    // Apply commanded velocity
    const lin = this._cmdVel.linear;
    const ang = this._cmdVel.angular;

    // Update heading from angular velocity
    this.heading += ang.z * dt;

    // Move in the direction of heading
    this.velocity.x = lin.x * Math.cos(this.heading) - lin.y * Math.sin(this.heading);
    this.velocity.y = lin.x * Math.sin(this.heading) + lin.y * Math.cos(this.heading);
    this.velocity.z = lin.z;

    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    // Ground constraint
    if (this.position.z < 0 && this.type !== 'Drone') {
      this.position.z = 0;
      this.velocity.z = 0;
    }

    // Update orientation quaternion from heading
    this.orientation = {
      x: 0, y: 0,
      z: Math.sin(this.heading / 2),
      w: Math.cos(this.heading / 2),
    };

    // Joint interpolation (simple P-controller)
    for (const jt of Object.values(this.joints)) {
      const error = (jt.target || 0) - jt.position;
      jt.velocity = error * 5; // gain
      jt.position += jt.velocity * dt;
      jt.effort = Math.abs(error) * 10;
    }

    // Battery drain
    const drain = 0.001 * dt * (1 + Math.abs(lin.x) + Math.abs(ang.z));
    this.battery.percentage = Math.max(0, this.battery.percentage - drain);
    this.battery.voltage = 20 + (this.battery.percentage / 100) * 4;

    // Health jitter
    this.health.cpu = 10 + Math.random() * 20;
    this.health.ram = 25 + Math.random() * 15;
    this.health.temperature = 33 + Math.random() * 8;

    // Update sensors
    this.sensors.forEach(s => {
      try { s.update(dt, simTime, this); } catch (e) {
        ErrorHandler.handle(e, `SimulatedRobot.${this.id}.sensor.${s.id}`);
      }
    });
  }

  /* ─── Telemetry snapshot ───────────────────────────────────────── */

  /**
   * Return a telemetry snapshot compatible with the real robot telemetry format.
   * @returns {object}
   */
  getTelemetry() {
    return {
      robotId: this.id,
      type: this.type,
      namespace: this.namespace,
      timestamp: Date.now(),
      position: { ...this.position },
      velocity: { ...this.velocity },
      orientation: { ...this.orientation },
      heading: this.heading,
      joints: { ...this.joints },
      battery: { ...this.battery },
      health: { ...this.health },
      eStopped: this.eStopped,
      capabilities: [...this.capabilities],
      sensors: this.sensors.map(s => s.getReading()),
      endEffector: { ...this.endEffector },
    };
  }

  /* ─── Reset ────────────────────────────────────────────────────── */

  /** Reset robot to initial state. */
  reset() {
    this.position = { ...this._initialPosition };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.heading = 0;
    this.orientation = { x: 0, y: 0, z: 0, w: 1 };
    this._cmdVel = { linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } };
    this.battery = { percentage: 100, voltage: 24.0, charging: false };
    this.eStopped = false;
    for (const jt of Object.values(this.joints)) {
      jt.position = 0; jt.velocity = 0; jt.effort = 0; jt.target = 0;
    }
    this.sensors.forEach(s => s.reset?.());
    log.info(`[${this.id}] Reset`);
  }
}
