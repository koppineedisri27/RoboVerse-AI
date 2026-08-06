// src/marketplace/RobotLibrary.js
/**
 * RobotLibrary — comprehensive catalogue of robot definitions for the
 * RoboVerse Marketplace and Simulation Engine.
 *
 * Categories:
 *   • Industrial Robots  (UR5, UR10, SCARA, Delta, Cartesian, Welding, Painting)
 *   • Mobile Robots      (AGV, AMR, Differential Drive, Forklift)
 *   • Humanoid Robots
 *   • Quadruped Robots
 *   • Drone Library      (Quadcopter, Hexacopter)
 *   • Soft Robotics      (Elephant Trunk, Soft Gripper)
 *   • Research Robots    (TurtleBot3, Husky, Franka Panda, Kinova Gen3)
 */

const ROBOTS = [
  /* ── Industrial ────────────────────────────────────────────────── */
  {
    id: 'ur5',       name: 'Universal Robots UR5',     category: 'Industrial', type: 'RoboticArm',
    description: '6-DOF collaborative robot arm with 5 kg payload and 850 mm reach.',
    dof: 6, payload: 5, reach: 0.85,
    capabilities: ['Manipulation', 'ForceControl', 'Collaborative'],
    defaultSensors: ['force'], defaultEndEffector: 'parallel_gripper',
    thumbnail: '🦾', popularity: 95,
  },
  {
    id: 'ur10',      name: 'Universal Robots UR10',    category: 'Industrial', type: 'RoboticArm',
    description: '6-DOF collaborative arm with 10 kg payload and 1300 mm reach.',
    dof: 6, payload: 10, reach: 1.3,
    capabilities: ['Manipulation', 'ForceControl', 'Collaborative', 'HeavyLifting'],
    defaultSensors: ['force'], defaultEndEffector: 'parallel_gripper',
    thumbnail: '🦾', popularity: 90,
  },
  {
    id: 'scara',     name: 'SCARA Robot',              category: 'Industrial', type: 'RoboticArm',
    description: '4-DOF Selective Compliance Assembly Robot for pick-and-place.',
    dof: 4, payload: 3, reach: 0.6,
    capabilities: ['Manipulation', 'HighSpeed', 'PickAndPlace'],
    defaultSensors: [], defaultEndEffector: 'vacuum_gripper',
    thumbnail: '🤖', popularity: 75,
  },
  {
    id: 'delta',     name: 'Delta Robot',              category: 'Industrial', type: 'RoboticArm',
    description: '3-DOF parallel delta robot for ultra-fast packaging.',
    dof: 3, payload: 1, reach: 0.5,
    capabilities: ['HighSpeed', 'PickAndPlace', 'Packaging'],
    defaultSensors: ['camera'], defaultEndEffector: 'suction_cup',
    thumbnail: '⚡', popularity: 70,
  },
  {
    id: 'cartesian', name: 'Cartesian Gantry Robot',   category: 'Industrial', type: 'RoboticArm',
    description: '3-axis linear gantry for CNC-style operations.',
    dof: 3, payload: 20, reach: 2.0,
    capabilities: ['Manipulation', 'CNC', 'HeavyLifting'],
    defaultSensors: [], defaultEndEffector: 'screwdriver',
    thumbnail: '📐', popularity: 55,
  },
  {
    id: 'welding_robot', name: 'Welding Robot',        category: 'Industrial', type: 'RoboticArm',
    description: '6-DOF industrial arm optimised for MIG/TIG welding.',
    dof: 6, payload: 8, reach: 1.4,
    capabilities: ['Welding', 'ArcControl', 'PathPlanning'],
    defaultSensors: ['camera', 'force'], defaultEndEffector: 'welding_torch',
    thumbnail: '🔥', popularity: 65,
  },
  {
    id: 'painting_robot', name: 'Painting Robot',      category: 'Industrial', type: 'RoboticArm',
    description: '6-DOF arm with spray gun for automotive/industrial painting.',
    dof: 6, payload: 5, reach: 1.2,
    capabilities: ['SprayPainting', 'PathPlanning', 'CoatingControl'],
    defaultSensors: ['camera'], defaultEndEffector: 'spray_gun',
    thumbnail: '🎨', popularity: 50,
  },

  /* ── Mobile ────────────────────────────────────────────────────── */
  {
    id: 'agv',       name: 'Automated Guided Vehicle',  category: 'Mobile', type: 'MobileRobot',
    description: 'Line-following AGV for material transport in structured environments.',
    capabilities: ['Navigation', 'LineFollowing', 'PayloadTransport'],
    defaultSensors: ['lidar', 'ultrasonic'], maxSpeed: 1.5,
    thumbnail: '🚗', popularity: 80,
  },
  {
    id: 'amr',       name: 'Autonomous Mobile Robot',   category: 'Mobile', type: 'MobileRobot',
    description: 'SLAM-capable AMR for dynamic warehouse navigation.',
    capabilities: ['Navigation', 'SLAM', 'ObstacleAvoidance', 'DynamicPlanning'],
    defaultSensors: ['lidar', 'camera', 'imu'], maxSpeed: 2.0,
    thumbnail: '🤖', popularity: 88,
  },
  {
    id: 'diff_drive', name: 'Differential Drive Base',  category: 'Mobile', type: 'MobileRobot',
    description: 'Simple two-wheel differential drive platform.',
    capabilities: ['Navigation', 'DifferentialDrive'],
    defaultSensors: ['lidar', 'imu'], maxSpeed: 1.0,
    thumbnail: '🛞', popularity: 70,
  },
  {
    id: 'forklift',  name: 'Autonomous Forklift',       category: 'Mobile', type: 'MobileRobot',
    description: 'Heavy-duty autonomous forklift for pallet handling.',
    capabilities: ['Navigation', 'PalletHandling', 'HeavyLifting', 'ForkControl'],
    defaultSensors: ['lidar', 'camera', 'ultrasonic'], maxSpeed: 1.0,
    thumbnail: '🏗️', popularity: 60,
  },

  /* ── Humanoid ──────────────────────────────────────────────────── */
  {
    id: 'humanoid_full', name: 'Full-Size Humanoid',    category: 'Humanoid', type: 'HumanoidRobot',
    description: 'Bipedal humanoid with arms, hands, vision, and speech.',
    dof: 30, capabilities: ['BipedalWalking', 'Manipulation', 'Vision', 'Speech', 'Balancing'],
    defaultSensors: ['camera', 'imu', 'force', 'depth'],
    thumbnail: '🧑‍🚀', popularity: 85,
  },
  {
    id: 'humanoid_upper', name: 'Upper-Body Humanoid',  category: 'Humanoid', type: 'HumanoidRobot',
    description: 'Torso-mounted humanoid for manipulation research.',
    dof: 14, capabilities: ['Manipulation', 'Vision', 'Collaborative'],
    defaultSensors: ['camera', 'force'],
    thumbnail: '🦿', popularity: 55,
  },

  /* ── Quadruped ─────────────────────────────────────────────────── */
  {
    id: 'quadruped',  name: 'Quadruped Robot',          category: 'Quadruped', type: 'MobileRobot',
    description: 'Four-legged walking robot for rough terrain navigation.',
    dof: 12, capabilities: ['QuadrupedalWalking', 'TerrainAdaptation', 'Balancing'],
    defaultSensors: ['lidar', 'imu', 'depth'], maxSpeed: 1.2,
    thumbnail: '🐕', popularity: 82,
  },

  /* ── Drones ────────────────────────────────────────────────────── */
  {
    id: 'quadcopter', name: 'Quadcopter Drone',         category: 'Drone', type: 'Drone',
    description: 'Standard 4-rotor UAV for aerial survey and inspection.',
    capabilities: ['AerialNavigation', 'AltitudeHold', 'Camera', 'GPS'],
    defaultSensors: ['camera', 'imu', 'gps'], maxSpeed: 15,
    thumbnail: '🚁', popularity: 92,
  },
  {
    id: 'hexacopter', name: 'Hexacopter Drone',         category: 'Drone', type: 'Drone',
    description: '6-rotor UAV with higher payload capacity and redundancy.',
    capabilities: ['AerialNavigation', 'AltitudeHold', 'Camera', 'GPS', 'HeavyLifting'],
    defaultSensors: ['camera', 'depth', 'imu', 'gps'], maxSpeed: 12,
    thumbnail: '🛸', popularity: 78,
  },

  /* ── Soft Robotics ─────────────────────────────────────────────── */
  {
    id: 'elephant_trunk', name: 'Elephant Trunk Robot',  category: 'SoftRobotics', type: 'ElephantTrunkRobot',
    description: 'Continuum soft robot inspired by an elephant trunk.',
    capabilities: ['ContinuumControl', 'SoftGrasping', 'Compliant'],
    defaultSensors: ['force', 'tactile'],
    thumbnail: '🐘', popularity: 45,
  },
  {
    id: 'soft_gripper_bot', name: 'Soft Gripper Platform', category: 'SoftRobotics', type: 'CustomRobot',
    description: 'Mobile platform with a pneumatic soft gripper for delicate handling.',
    capabilities: ['SoftGrasping', 'Navigation', 'DelicateHandling'],
    defaultSensors: ['tactile', 'camera'],
    thumbnail: '🧤', popularity: 40,
  },

  /* ── Research ──────────────────────────────────────────────────── */
  {
    id: 'turtlebot3', name: 'TurtleBot3 Burger',        category: 'Research', type: 'MobileRobot',
    description: 'ROS2-native compact research platform for SLAM and navigation.',
    capabilities: ['Navigation', 'SLAM', 'ObstacleAvoidance'],
    defaultSensors: ['lidar', 'imu'], maxSpeed: 0.22,
    thumbnail: '🐢', popularity: 93,
  },
  {
    id: 'husky',     name: 'Clearpath Husky',           category: 'Research', type: 'MobileRobot',
    description: 'Rugged all-terrain UGV for outdoor robotics research.',
    capabilities: ['Navigation', 'AllTerrain', 'PayloadTransport'],
    defaultSensors: ['lidar', 'camera', 'imu', 'gps'], maxSpeed: 1.0,
    thumbnail: '🐺', popularity: 85,
  },
  {
    id: 'franka_panda', name: 'Franka Emika Panda',     category: 'Research', type: 'RoboticArm',
    description: '7-DOF torque-controlled research manipulator.',
    dof: 7, payload: 3, reach: 0.855,
    capabilities: ['Manipulation', 'ForceControl', 'TorqueControl', 'Collaborative'],
    defaultSensors: ['force'], defaultEndEffector: 'parallel_gripper',
    thumbnail: '🐼', popularity: 91,
  },
  {
    id: 'kinova_gen3', name: 'Kinova Gen3',             category: 'Research', type: 'RoboticArm',
    description: '7-DOF ultra-lightweight arm for assistive and research applications.',
    dof: 7, payload: 4, reach: 0.902,
    capabilities: ['Manipulation', 'ForceControl', 'Collaborative', 'Lightweight'],
    defaultSensors: ['force', 'camera'], defaultEndEffector: 'parallel_gripper',
    thumbnail: '🦾', popularity: 83,
  },
];

export class RobotLibrary {
  constructor() {
    /** @type {Map<string, object>} */
    this._robots = new Map();
    ROBOTS.forEach(r => this._robots.set(r.id, r));
  }

  /** List all robots. */
  listAll() { return [...this._robots.values()]; }

  /** Get robot by ID. */
  getById(id) { return this._robots.get(id) || null; }

  /** Filter by category. */
  getByCategory(category) {
    return this.listAll().filter(r => r.category === category);
  }

  /** Get all unique categories. */
  getCategories() {
    const cats = {};
    this._robots.forEach(r => { cats[r.category] = (cats[r.category] || 0) + 1; });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }

  /** Search by name or description. */
  search(query) {
    const q = query.toLowerCase();
    return this.listAll().filter(r =>
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  }

  /** Get top N by popularity. */
  getPopular(n = 5) {
    return this.listAll().sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, n);
  }

  /** Register a custom robot definition. */
  register(robot) {
    if (!robot?.id) throw new Error('Robot must have an id');
    this._robots.set(robot.id, robot);
  }

  /** Total count. */
  get count() { return this._robots.size; }
}
