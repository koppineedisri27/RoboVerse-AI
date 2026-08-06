// src/simulation/SimulationEngine.js
/**
 * SimulationEngine — top-level orchestrator for the built-in simulation.
 *
 * Manages:
 *   • PhysicsWorld    — step-based rigid-body simulation
 *   • SimulatedRobots — virtual robot instances with sensor/actuator loops
 *   • Environments    — scene presets (factory, warehouse, etc.)
 *   • Clock           — publish /clock for ROS2 time synchronisation
 *
 * The engine runs a fixed-timestep loop (configurable) and feeds simulated
 * sensor data back into the ROS2 subsystem via the TopicManager, so the
 * rest of the stack cannot tell the difference between real and simulated
 * hardware.
 */

import { Logger } from '../ros2/Logger';
import { ErrorHandler } from '../ros2/ErrorHandler';
import { ROSConfig } from '../config/rosConfig';

const log = Logger.getLogger('SimulationEngine');

export class SimulationEngine {
  /**
   * @param {object} [deps]
   * @param {import('../ros2/TopicManager').TopicManager} [deps.topicManager]
   */
  constructor({ topicManager = null } = {}) {
    /** @type {import('../ros2/TopicManager').TopicManager|null} */
    this.topicManager = topicManager;

    /** @type {Map<string, import('./SimulatedRobot').SimulatedRobot>} */
    this.robots = new Map();

    /** Simulation clock (seconds). */
    this.simTime = 0;
    /** Real-time ratio (1.0 = real-time, 2.0 = 2× speed). */
    this.timeScale = 1.0;
    /** Physics step size in seconds. */
    this.stepSize = ROSConfig.SIM_MAX_STEP_SIZE;
    /** Target step interval in ms. */
    this.stepIntervalMs = ROSConfig.SIM_PHYSICS_STEP_MS;

    /** @private */
    this._running = false;
    /** @private */
    this._loopId = null;
    /** @private */
    this._lastRealTime = 0;

    /** Environment preset name. */
    this.environment = 'default';
    /** Gravity vector (m/s²). */
    this.gravity = { x: 0, y: 0, z: -9.81 };

    /** @private event listeners */
    this._listeners = {};

    /** Step counter. */
    this.stepCount = 0;

    log.info('SimulationEngine created');
  }

  /* ─── Lifecycle ────────────────────────────────────────────────── */

  /** Start the simulation loop. */
  start() {
    if (this._running) return;
    this._running = true;
    this._lastRealTime = performance.now();
    this._loop();
    this._emit('started', { simTime: this.simTime });
    log.info('Simulation started');
  }

  /** Pause the simulation loop. */
  pause() {
    this._running = false;
    if (this._loopId) {
      cancelAnimationFrame(this._loopId);
      this._loopId = null;
    }
    this._emit('paused', { simTime: this.simTime });
    log.info('Simulation paused');
  }

  /** Reset simulation to t=0. */
  reset() {
    this.pause();
    this.simTime = 0;
    this.stepCount = 0;
    this.robots.forEach(r => r.reset());
    this._emit('reset', {});
    log.info('Simulation reset');
  }

  /** Single-step the simulation. */
  step() {
    this._doStep(this.stepSize);
    this._emit('stepped', { simTime: this.simTime, stepCount: this.stepCount });
  }

  /* ─── Robot management ─────────────────────────────────────────── */

  /**
   * Add a simulated robot to the scene.
   * @param {import('./SimulatedRobot').SimulatedRobot} robot
   */
  addRobot(robot) {
    if (this.robots.has(robot.id)) {
      log.warn(`Robot "${robot.id}" already in simulation`);
      return;
    }
    this.robots.set(robot.id, robot);
    this._emit('robotAdded', { robotId: robot.id });
    log.info(`Robot added: ${robot.id}`);
  }

  /**
   * Remove a simulated robot from the scene.
   * @param {string} robotId
   */
  removeRobot(robotId) {
    this.robots.delete(robotId);
    this._emit('robotRemoved', { robotId });
    log.info(`Robot removed: ${robotId}`);
  }

  /**
   * Get a simulated robot by ID.
   * @param {string} robotId
   * @returns {import('./SimulatedRobot').SimulatedRobot|undefined}
   */
  getRobot(robotId) {
    return this.robots.get(robotId);
  }

  /* ─── Environment ──────────────────────────────────────────────── */

  /**
   * Load an environment preset.
   * @param {string} envName
   * @param {object} [envConfig]
   */
  loadEnvironment(envName, envConfig = {}) {
    this.environment = envName;
    this._emit('environmentLoaded', { name: envName, config: envConfig });
    log.info(`Environment loaded: ${envName}`);
  }

  /* ─── Configuration ────────────────────────────────────────────── */

  /**
   * Set gravity.
   * @param {{x: number, y: number, z: number}} g
   */
  setGravity(g) {
    this.gravity = { ...g };
  }

  /**
   * Set time scale.
   * @param {number} scale
   */
  setTimeScale(scale) {
    this.timeScale = Math.max(0, scale);
  }

  /* ─── Introspection ────────────────────────────────────────────── */

  /** Return current engine state. */
  getStatus() {
    return {
      running: this._running,
      simTime: this.simTime,
      stepCount: this.stepCount,
      timeScale: this.timeScale,
      environment: this.environment,
      robotCount: this.robots.size,
      gravity: { ...this.gravity },
    };
  }

  /* ─── Event system ─────────────────────────────────────────────── */

  /**
   * @param {string}   event
   * @param {Function} callback
   * @returns {Function} Unsubscribe.
   */
  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
    return () => {
      this._listeners[event] = (this._listeners[event] || []).filter(cb => cb !== callback);
    };
  }

  /** @private */
  _emit(event, data) {
    (this._listeners[event] || []).forEach(cb => {
      try { cb(data); } catch (e) { ErrorHandler.handle(e, 'SimulationEngine.emit'); }
    });
  }

  /* ─── Private loop ─────────────────────────────────────────────── */

  /** @private Main simulation loop. */
  _loop() {
    if (!this._running) return;
    const now = performance.now();
    const dt = ((now - this._lastRealTime) / 1000) * this.timeScale;
    this._lastRealTime = now;

    // Accumulate and step
    let accumulated = dt;
    while (accumulated >= this.stepSize) {
      this._doStep(this.stepSize);
      accumulated -= this.stepSize;
    }

    this._loopId = requestAnimationFrame(() => this._loop());
  }

  /** @private Execute a single physics step. */
  _doStep(dt) {
    this.simTime += dt;
    this.stepCount++;

    // Update every robot
    this.robots.forEach(robot => {
      try {
        robot.update(dt, this.simTime, this.gravity);
      } catch (e) {
        ErrorHandler.handle(e, `SimulationEngine.step.${robot.id}`);
      }
    });

    // Publish /clock if TopicManager available
    if (this.topicManager) {
      try {
        const sec = Math.floor(this.simTime);
        const nanosec = Math.round((this.simTime - sec) * 1e9);
        this.topicManager.publish(ROSConfig.SIM_CLOCK_TOPIC, 'rosgraph_msgs/msg/Clock', {
          clock: { sec, nanosec },
        });
      } catch (_) { /* topic manager might not be connected */ }
    }
  }

  /* ─── Cleanup ──────────────────────────────────────────────────── */

  /** Destroy the engine. */
  destroy() {
    this.pause();
    this.robots.clear();
    this._listeners = {};
    log.info('SimulationEngine destroyed');
  }
}
