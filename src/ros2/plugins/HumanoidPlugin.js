// src/ros2/plugins/HumanoidPlugin.js
/**
 * HumanoidPlugin — plugin for bipedal humanoid robots.
 */

export const HumanoidPlugin = {
  id: 'humanoid',
  displayName: 'Humanoid Robot',
  robotType: 'HumanoidRobot',

  capabilities: [
    'BipedalWalking',
    'FullBodyKinematics',
    'BalanceControl',
    'FaceRecognition',
    'VoiceSynthesis',
    'DualArmManipulation',
  ],

  topics: [
    { topic: '/humanoid/joint_states', type: 'sensor_msgs/msg/JointState', direction: 'sub' },
    { topic: '/humanoid/walk_cmd',     type: 'geometry_msgs/msg/Twist',    direction: 'pub' },
  ],

  services: [
    { name: '/humanoid/stand', type: 'std_srvs/srv/Trigger' },
    { name: '/humanoid/sit',   type: 'std_srvs/srv/Trigger' },
  ],

  actions: [
    { name: '/humanoid/walk_to', type: 'custom_msgs/action/WalkTo' },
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
    if (topic.endsWith('/humanoid/joint_states')) {
      return { humanoidJoints: msg.position };
    }
    return null;
  },
};
