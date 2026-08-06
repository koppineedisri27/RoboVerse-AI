// src/ros2/plugins/AGVPlugin.js
/**
 * AGVPlugin — plugin for Automated Guided Vehicles.
 */

export const AGVPlugin = {
  id: 'agv',
  displayName: 'Automated Guided Vehicle (AGV)',
  robotType: 'AGV',

  capabilities: [
    'Navigation',
    'PayloadTransport',
    'LineTracking',
    'DockingControl',
    'SafetyBumper',
  ],

  topics: [
    { topic: '/agv/cmd_vel', type: 'geometry_msgs/msg/Twist', direction: 'pub' },
    { topic: '/agv/status',  type: 'std_msgs/msg/String',      direction: 'sub' },
  ],

  services: [
    { name: '/agv/dock', type: 'std_srvs/srv/Trigger' },
  ],

  actions: [
    { name: '/agv/transport_payload', type: 'custom_msgs/action/TransportPayload' },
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
    if (topic.endsWith('/agv/status')) {
      return { agvStatus: msg.data };
    }
    return null;
  },
};
