// src/constants/rosDistro.js
/**
 * Enumerates supported ROS2 distribution identifiers.
 * The list is forward-compatible — unknown distros resolve gracefully.
 */
export const RosDistro = Object.freeze({
  HUMBLE:   'humble',
  IRON:     'iron',
  JAZZY:    'jazzy',
  ROLLING:  'rolling',
  UNKNOWN:  'unknown',
});

/**
 * Human-readable labels for each distro.
 */
export const RosDistroLabels = Object.freeze({
  [RosDistro.HUMBLE]:  'ROS 2 Humble Hawksbill',
  [RosDistro.IRON]:    'ROS 2 Iron Irwini',
  [RosDistro.JAZZY]:   'ROS 2 Jazzy Jalisco',
  [RosDistro.ROLLING]: 'ROS 2 Rolling',
  [RosDistro.UNKNOWN]: 'Unknown Distribution',
});

/**
 * EOL dates (approximate) for each supported distro.
 */
export const RosDistroEOL = Object.freeze({
  [RosDistro.HUMBLE]:  '2027-05-01',
  [RosDistro.IRON]:    '2024-11-01',
  [RosDistro.JAZZY]:   '2029-05-01',
  [RosDistro.ROLLING]: null, // rolling — no EOL
});
