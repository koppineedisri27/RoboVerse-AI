// src/constants/rosTopics.js
/**
 * Standard ROS2 topic names.
 * All topic strings are centralised here — never hardcode topic names elsewhere.
 * Prefix with the robot namespace at runtime via TopicManager.
 */
export const RosTopics = Object.freeze({
  /* ── Subscriptions ─────────────────────────────── */
  ODOM:           '/odom',
  TF:             '/tf',
  TF_STATIC:      '/tf_static',
  JOINT_STATES:   '/joint_states',
  BATTERY_STATE:  '/battery_state',
  CAMERA:         '/camera/image_raw',
  SCAN:           '/scan',
  DIAGNOSTICS:    '/diagnostics',
  MAP:            '/map',
  ROBOT_STATUS:   '/robot_status',

  /* ── Publications ──────────────────────────────── */
  CMD_VEL:        '/cmd_vel',
  MISSION:        '/mission',
  EMERGENCY_STOP: '/emergency_stop',
  GOAL_POSE:      '/goal_pose',
});

/**
 * Standard ROS2 message types associated with the topics above.
 */
export const RosMsgTypes = Object.freeze({
  ODOM:           'nav_msgs/msg/Odometry',
  TF:             'tf2_msgs/msg/TFMessage',
  TF_STATIC:      'tf2_msgs/msg/TFMessage',
  JOINT_STATES:   'sensor_msgs/msg/JointState',
  BATTERY_STATE:  'sensor_msgs/msg/BatteryState',
  CAMERA:         'sensor_msgs/msg/Image',
  SCAN:           'sensor_msgs/msg/LaserScan',
  CMD_VEL:        'geometry_msgs/msg/Twist',
  MISSION:        'std_msgs/msg/String',
  EMERGENCY_STOP: 'std_msgs/msg/Bool',
  GOAL_POSE:      'geometry_msgs/msg/PoseStamped',
  DIAGNOSTICS:    'diagnostic_msgs/msg/DiagnosticArray',
  MAP:            'nav_msgs/msg/OccupancyGrid',
});
