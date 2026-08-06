// src/ros2/plugins/ElephantTrunkPlugin.js
/**
 * ElephantTrunkPlugin — plugin for elephant-trunk-style continuum robots.
 *
 * Declares custom topics, services, actions, capabilities, and
 * telemetry extraction specific to trunk robots.
 */

export const ElephantTrunkPlugin = {
  id: 'elephant-trunk',
  displayName: 'Elephant Trunk Robot',
  robotType: 'ElephantTrunkRobot',

  capabilities: [
    'Manipulator',
    'GripperControl',
    'ForceSensor',
    'ContinuumMotion',
    'FlexibleJoints',
  ],

  topics: [
    { topic: '/trunk_joint_states',  type: 'sensor_msgs/msg/JointState',      direction: 'sub' },
    { topic: '/trunk_tip_pose',      type: 'geometry_msgs/msg/PoseStamped',   direction: 'sub' },
    { topic: '/trunk_force',         type: 'geometry_msgs/msg/WrenchStamped', direction: 'sub' },
    { topic: '/trunk_cmd',           type: 'std_msgs/msg/Float64MultiArray',  direction: 'pub' },
    { topic: '/gripper_cmd',         type: 'std_msgs/msg/Float64',            direction: 'pub' },
  ],

  services: [
    { name: '/trunk/calibrate',    type: 'std_srvs/srv/Trigger' },
    { name: '/trunk/home',         type: 'std_srvs/srv/Trigger' },
    { name: '/gripper/open',       type: 'std_srvs/srv/Trigger' },
    { name: '/gripper/close',      type: 'std_srvs/srv/Trigger' },
  ],

  actions: [
    { name: '/trunk/reach_pose',   type: 'custom_msgs/action/ReachPose' },
    { name: '/trunk/grasp_object', type: 'custom_msgs/action/GraspObject' },
  ],

  /**
   * Called when this plugin is attached to a robot.
   * @param {object} context — { robotId, namespace, topicManager, serviceManager, actionManager }
   */
  onAttach(context) {
    const handle = context.topicManager.forRobot(context.robotId, context.namespace);
    // Advertise publishers
    this.topics.filter(t => t.direction === 'pub').forEach(t => {
      handle.advertise(t.topic, t.type);
    });
  },

  /**
   * Called when this plugin is detached from a robot.
   * @param {object} context
   */
  onDetach(context) {
    const handle = context.topicManager.forRobot(context.robotId, context.namespace);
    this.topics.filter(t => t.direction === 'pub').forEach(t => {
      handle.unadvertise(t.topic);
    });
  },

  /**
   * Extract telemetry from raw topic data.
   * @param {string} topic
   * @param {object} msg
   * @returns {object|null}
   */
  extractTelemetry(topic, msg) {
    if (topic.endsWith('/trunk_joint_states')) {
      return { trunkJoints: msg.position || [] };
    }
    if (topic.endsWith('/trunk_force')) {
      return { trunkForce: msg.wrench?.force || { x: 0, y: 0, z: 0 } };
    }
    return null;
  },
};
