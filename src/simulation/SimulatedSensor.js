// src/simulation/SimulatedSensor.js
/**
 * SimulatedSensor — produces synthetic sensor data each simulation tick.
 *
 * Supported sensor types:
 *   • 'lidar'      — 360° range scan
 *   • 'camera'     — simulated frame metadata (no pixel data)
 *   • 'depth'      — depth image metadata
 *   • 'imu'        — accelerometer + gyroscope
 *   • 'gps'        — lat/lon/alt
 *   • 'force'      — force/torque readings
 *   • 'ultrasonic' — single-beam range
 *   • 'tactile'    — contact pressure array
 *   • 'stereo'     — stereo camera pair metadata
 *
 * Each sensor is attached to a SimulatedRobot and reads the robot's state
 * to generate plausible readings with configurable noise.
 */

import { Logger } from '../ros2/Logger';

const log = Logger.getLogger('SimulatedSensor');

export class SimulatedSensor {
  /**
   * @param {object} opts
   * @param {string} opts.id       — Unique sensor identifier.
   * @param {string} opts.type     — Sensor type (see list above).
   * @param {number} [opts.rate]   — Update rate in Hz (default 10).
   * @param {number} [opts.noise]  — Noise magnitude [0,1] (default 0.02).
   * @param {object} [opts.config] — Type-specific configuration.
   */
  constructor({ id, type = 'lidar', rate = 10, noise = 0.02, config = {} } = {}) {
    if (!id) throw new Error('SimulatedSensor requires an id');
    this.id = id;
    this.type = type;
    this.rate = rate;
    this.noise = noise;
    this.config = { ...config };

    /** Last reading produced. */
    this.reading = null;
    /** @private Accumulator for rate limiting. */
    this._accumulator = 0;
    /** @private Period in seconds. */
    this._period = 1 / rate;

    log.debug(`Sensor created: ${id} (${type} @ ${rate}Hz)`);
  }

  /**
   * Called every physics step by the owning SimulatedRobot.
   * @param {number} dt
   * @param {number} simTime
   * @param {import('./SimulatedRobot').SimulatedRobot} robot
   */
  update(dt, simTime, robot) {
    this._accumulator += dt;
    if (this._accumulator < this._period) return;
    this._accumulator -= this._period;

    switch (this.type) {
      case 'lidar':       this.reading = this._genLidar(robot, simTime); break;
      case 'camera':      this.reading = this._genCamera(robot, simTime); break;
      case 'depth':       this.reading = this._genDepthCamera(robot, simTime); break;
      case 'stereo':      this.reading = this._genStereoCamera(robot, simTime); break;
      case 'imu':         this.reading = this._genIMU(robot, simTime); break;
      case 'gps':         this.reading = this._genGPS(robot, simTime); break;
      case 'force':       this.reading = this._genForceSensor(robot, simTime); break;
      case 'ultrasonic':  this.reading = this._genUltrasonic(robot, simTime); break;
      case 'tactile':     this.reading = this._genTactile(robot, simTime); break;
      default:            this.reading = this._genGeneric(robot, simTime); break;
    }
  }

  /** Return the last sensor reading. */
  getReading() {
    return this.reading || { sensorId: this.id, type: this.type, data: null };
  }

  /** Reset accumulator and reading. */
  reset() {
    this._accumulator = 0;
    this.reading = null;
  }

  /* ─── Sensor generators ────────────────────────────────────────── */

  /** @private */
  _n() { return (Math.random() - 0.5) * 2 * this.noise; }

  /** @private 360° LiDAR scan. */
  _genLidar(robot, simTime) {
    const numBeams = this.config.numBeams || 360;
    const maxRange = this.config.maxRange || 12;
    const ranges = Array.from({ length: numBeams }, () =>
      Math.max(0.1, maxRange * (0.5 + Math.random() * 0.5) + this._n())
    );
    return {
      sensorId: this.id, type: 'lidar', timestamp: simTime,
      angleMin: 0, angleMax: 2 * Math.PI, angleIncrement: (2 * Math.PI) / numBeams,
      rangeMin: 0.1, rangeMax: maxRange, ranges,
    };
  }

  /** @private RGB camera metadata. */
  _genCamera(robot, simTime) {
    return {
      sensorId: this.id, type: 'camera', timestamp: simTime,
      width: this.config.width || 640, height: this.config.height || 480,
      encoding: 'rgb8', fps: this.rate,
      position: { ...robot.position },
      fov: this.config.fov || 60,
    };
  }

  /** @private Depth camera metadata. */
  _genDepthCamera(robot, simTime) {
    return {
      sensorId: this.id, type: 'depth', timestamp: simTime,
      width: this.config.width || 640, height: this.config.height || 480,
      encoding: '32FC1', fps: this.rate,
      minDepth: 0.1, maxDepth: this.config.maxDepth || 10,
      position: { ...robot.position },
    };
  }

  /** @private Stereo camera metadata. */
  _genStereoCamera(robot, simTime) {
    const base = this._genCamera(robot, simTime);
    return {
      ...base, type: 'stereo',
      baseline: this.config.baseline || 0.12,
      leftFrame: `${this.id}_left`, rightFrame: `${this.id}_right`,
    };
  }

  /** @private IMU (accel + gyro). */
  _genIMU(robot, simTime) {
    return {
      sensorId: this.id, type: 'imu', timestamp: simTime,
      linearAcceleration: {
        x: robot.velocity.x * 10 + this._n(),
        y: robot.velocity.y * 10 + this._n(),
        z: 9.81 + this._n(),
      },
      angularVelocity: {
        x: this._n() * 0.1,
        y: this._n() * 0.1,
        z: robot._cmdVel?.angular?.z || 0 + this._n() * 0.1,
      },
      orientation: { ...robot.orientation },
    };
  }

  /** @private GPS reading. */
  _genGPS(robot, simTime) {
    const baseLat = this.config.baseLat || 37.7749;
    const baseLon = this.config.baseLon || -122.4194;
    return {
      sensorId: this.id, type: 'gps', timestamp: simTime,
      latitude: baseLat + robot.position.y * 0.00001 + this._n() * 0.00001,
      longitude: baseLon + robot.position.x * 0.00001 + this._n() * 0.00001,
      altitude: robot.position.z + this._n(),
      fix: 3, satellites: 8 + Math.floor(Math.random() * 4),
    };
  }

  /** @private Force/torque sensor. */
  _genForceSensor(robot, simTime) {
    return {
      sensorId: this.id, type: 'force', timestamp: simTime,
      force: { x: this._n() * 5, y: this._n() * 5, z: robot.health.temperature * 0.1 + this._n() },
      torque: { x: this._n() * 0.5, y: this._n() * 0.5, z: this._n() * 0.5 },
    };
  }

  /** @private Single-beam ultrasonic range. */
  _genUltrasonic(robot, simTime) {
    const maxRange = this.config.maxRange || 4;
    return {
      sensorId: this.id, type: 'ultrasonic', timestamp: simTime,
      range: Math.max(0.02, maxRange * (0.3 + Math.random() * 0.7) + this._n()),
      minRange: 0.02, maxRange,
      fieldOfView: this.config.fov || 0.26, // ~15°
    };
  }

  /** @private Tactile pressure array. */
  _genTactile(robot, simTime) {
    const cells = this.config.cells || 16;
    return {
      sensorId: this.id, type: 'tactile', timestamp: simTime,
      pressures: Array.from({ length: cells }, () => Math.max(0, Math.random() * 100 + this._n() * 10)),
      contact: Math.random() > 0.5,
    };
  }

  /** @private Fallback for unknown sensor types. */
  _genGeneric(robot, simTime) {
    return {
      sensorId: this.id, type: this.type, timestamp: simTime,
      value: Math.random() + this._n(),
    };
  }
}
