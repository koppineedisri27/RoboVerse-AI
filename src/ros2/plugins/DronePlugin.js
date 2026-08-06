// src/ros2/plugins/DronePlugin.js
/**
 * DronePlugin — plugin for UAVs / drones.
 */

export const DronePlugin = {
  id: 'drone',
  displayName: 'Aerial Drone',
  robotType: 'Drone',

  capabilities: [
    'AerialNavigation',
    'AltitudeHold',
    '3DVision',
    'AutoTakeoffLanding',
    'GPSWaypointFollow',
  ],

  topics: [
    { topic: '/drone/cmd_vel',   type: 'geometry_msgs/msg/Twist',     direction: 'pub' },
    { topic: '/drone/altitude',  type: 'std_msgs/msg/Float64',         direction: 'sub' },
    { topic: '/drone/gps',       type: 'sensor_msgs/msg/NavSatFix',    direction: 'sub' },
    { topic: '/drone/imu',       type: 'sensor_msgs/msg/Imu',          direction: 'sub' },
  ],

  services: [
    { name: '/drone/takeoff',   type: 'std_srvs/srv/Trigger' },
    { name: '/drone/land',      type: 'std_srvs/srv/Trigger' },
    { name: '/drone/return_home', type: 'std_srvs/srv/Trigger' },
  ],

  actions: [
    { name: '/drone/fly_mission', type: 'custom_msgs/action/FlyMission' },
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
    if (topic.endsWith('/drone/altitude')) {
      return { altitude: msg.data };
    }
    return null;
  },
};
