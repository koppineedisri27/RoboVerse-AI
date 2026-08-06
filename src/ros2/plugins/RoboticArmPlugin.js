// src/ros2/plugins/RoboticArmPlugin.js
/**
 * RoboticArmPlugin — plugin for industrial manipulator arms.
 */

export const RoboticArmPlugin = {
  id: 'robotic-arm',
  displayName: 'Robotic Arm',
  robotType: 'RoboticArm',

  capabilities: [
    'Manipulator',
    'TrajectoryPlanning',
    'GripperControl',
    'InverseKinematics',
    'ForceControl',
  ],

  topics: [
    { topic: '/arm_joint_states', type: 'sensor_msgs/msg/JointState',  direction: 'sub' },
    { topic: '/arm_target_pose',  type: 'geometry_msgs/msg/PoseStamped', direction: 'pub' },
  ],

  services: [
    { name: '/arm/home', type: 'std_srvs/srv/Trigger' },
  ],

  actions: [
    { name: '/follow_joint_trajectory', type: 'control_msgs/action/FollowJointTrajectory' },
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
    if (topic.endsWith('/arm_joint_states')) {
      return { jointPositions: msg.position };
    }
    return null;
  },
};
