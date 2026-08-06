// src/ros2/plugins/MobileRobotPlugin.js
/**
 * MobileRobotPlugin — plugin for differential drive or omnidirectional mobile robots.
 */

export const MobileRobotPlugin = {
  id: 'mobile-robot',
  displayName: 'Mobile Robot',
  robotType: 'MobileRobot',

  capabilities: [
    'Navigation',
    'ObstacleAvoidance',
    'LidarMapping',
    'CameraStream',
    'BatteryMonitoring',
  ],

  topics: [
    { topic: '/cmd_vel',        type: 'geometry_msgs/msg/Twist',     direction: 'pub' },
    { topic: '/odom',           type: 'nav_msgs/msg/Odometry',        direction: 'sub' },
    { topic: '/scan',           type: 'sensor_msgs/msg/LaserScan',   direction: 'sub' },
    { topic: '/camera/image',   type: 'sensor_msgs/msg/Image',       direction: 'sub' },
    { topic: '/battery_state',  type: 'sensor_msgs/msg/BatteryState',direction: 'sub' },
  ],

  services: [
    { name: '/reset_odometry', type: 'std_srvs/srv/Trigger' },
    { name: '/toggle_headlight', type: 'std_srvs/srv/SetBool' },
  ],

  actions: [
    { name: '/navigate_to_pose', type: 'nav2_msgs/action/NavigateToPose' },
  ],

  onAttach(context) {
    const handle = context.topicManager.forRobot(context.robotId, context.namespace);
    this.topics.filter(t => t.direction === 'pub').forEach(t => {
      handle.advertise(t.topic, t.type);
    });
  },

  onDetach(context) {
    const handle = context.topicManager.forRobot(context.robotId, context.namespace);
    this.topics.filter(t => t.direction === 'pub').forEach(t => {
      handle.unadvertise(t.topic);
    });
  },

  extractTelemetry(topic, msg) {
    if (topic.endsWith('/odom')) {
      return { pose: msg.pose?.pose, velocity: msg.twist?.twist };
    }
    return null;
  },
};
