// src/marketplace/SensorLibrary.js
/**
 * SensorLibrary — catalogue of sensor definitions available in the
 * RoboVerse Marketplace for attachment to simulated / real robots.
 */

const SENSORS = [
  {
    id: 'rgb_camera',   name: 'RGB Camera',          category: 'Vision',
    description: 'Standard colour camera with configurable resolution and FPS.',
    specs: { resolution: '1920x1080', fov: 60, fps: 30 },
    rosType: 'sensor_msgs/msg/Image', simType: 'camera',
    thumbnail: '📷', popularity: 95,
  },
  {
    id: 'depth_camera', name: 'Depth Camera',         category: 'Vision',
    description: 'Structured-light or ToF depth sensor (e.g. Intel RealSense, Azure Kinect).',
    specs: { resolution: '640x480', maxDepth: 10, fps: 30 },
    rosType: 'sensor_msgs/msg/Image', simType: 'depth',
    thumbnail: '🔭', popularity: 90,
  },
  {
    id: 'stereo_camera', name: 'Stereo Camera',       category: 'Vision',
    description: 'Binocular stereo camera pair for depth estimation.',
    specs: { resolution: '1280x720', baseline: 0.12, fps: 30 },
    rosType: 'sensor_msgs/msg/Image', simType: 'stereo',
    thumbnail: '👀', popularity: 75,
  },
  {
    id: 'lidar_2d',     name: '2D LiDAR',             category: 'Range',
    description: 'Planar laser scanner (e.g. RPLIDAR, Hokuyo).',
    specs: { beams: 360, maxRange: 12, scanRate: 10 },
    rosType: 'sensor_msgs/msg/LaserScan', simType: 'lidar',
    thumbnail: '🔴', popularity: 92,
  },
  {
    id: 'lidar_3d',     name: '3D LiDAR',             category: 'Range',
    description: 'Multi-channel 3D lidar (e.g. Velodyne, Ouster).',
    specs: { channels: 16, maxRange: 100, pointsPerSec: 300000 },
    rosType: 'sensor_msgs/msg/PointCloud2', simType: 'lidar',
    thumbnail: '🌐', popularity: 85,
  },
  {
    id: 'imu_sensor',   name: 'IMU',                   category: 'Inertial',
    description: '6-axis or 9-axis inertial measurement unit (accel + gyro + mag).',
    specs: { axes: 9, sampleRate: 200 },
    rosType: 'sensor_msgs/msg/Imu', simType: 'imu',
    thumbnail: '🧭', popularity: 88,
  },
  {
    id: 'gps_sensor',   name: 'GPS Receiver',          category: 'Positioning',
    description: 'GNSS receiver for outdoor geolocation.',
    specs: { accuracy: '2m CEP', channels: 72, updateRate: 10 },
    rosType: 'sensor_msgs/msg/NavSatFix', simType: 'gps',
    thumbnail: '📡', popularity: 78,
  },
  {
    id: 'force_torque', name: 'Force/Torque Sensor',   category: 'Contact',
    description: '6-axis force/torque sensor for manipulation and assembly.',
    specs: { axes: 6, forceRange: '±200N', torqueRange: '±10Nm' },
    rosType: 'geometry_msgs/msg/WrenchStamped', simType: 'force',
    thumbnail: '💪', popularity: 72,
  },
  {
    id: 'tactile_sensor', name: 'Tactile Sensor',     category: 'Contact',
    description: 'Pressure-sensitive array for gripper feedback.',
    specs: { cells: 16, pressureRange: '0-100 kPa' },
    rosType: 'std_msgs/msg/Float32MultiArray', simType: 'tactile',
    thumbnail: '🖐️', popularity: 55,
  },
  {
    id: 'ultrasonic_sensor', name: 'Ultrasonic Range',  category: 'Range',
    description: 'Single-beam ultrasonic rangefinder for close-range detection.',
    specs: { maxRange: 4, fieldOfView: 15, updateRate: 40 },
    rosType: 'sensor_msgs/msg/Range', simType: 'ultrasonic',
    thumbnail: '🔊', popularity: 65,
  },
];

export class SensorLibrary {
  constructor() {
    /** @type {Map<string, object>} */
    this._sensors = new Map();
    SENSORS.forEach(s => this._sensors.set(s.id, s));
  }

  listAll() { return [...this._sensors.values()]; }
  getById(id) { return this._sensors.get(id) || null; }
  getByCategory(cat) { return this.listAll().filter(s => s.category === cat); }

  getCategories() {
    const cats = {};
    this._sensors.forEach(s => { cats[s.category] = (cats[s.category] || 0) + 1; });
    return Object.entries(cats).map(([name, count]) => ({ name, count }));
  }

  search(query) {
    const q = query.toLowerCase();
    return this.listAll().filter(s =>
      s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
    );
  }

  register(sensor) {
    if (!sensor?.id) throw new Error('Sensor must have an id');
    this._sensors.set(sensor.id, sensor);
  }

  get count() { return this._sensors.size; }
}
