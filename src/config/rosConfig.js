// src/config/rosConfig.js
/**
 * ROS-specific configuration — centralises all tuneable ROS2 values.
 * Import this alongside the global Config when working with ROS subsystems.
 *
 * Values here complement (never duplicate) `src/constants/config.js`.
 */

import { RosDistro } from '../constants/rosDistro';

export const ROSConfig = Object.freeze({

  /* ── Distro defaults ─────────────────────────────── */
  DEFAULT_DISTRO:           RosDistro.HUMBLE,
  AUTO_DETECT_DISTRO:       true,

  /* ── Discovery ───────────────────────────────────── */
  DISCOVERY_POLL_MS:        5000,
  DISCOVERY_TIMEOUT_MS:     3000,
  DISCOVERY_MAX_RETRIES:    3,

  /* ── Topic QoS defaults ─────────────────────────── */
  DEFAULT_QOS_RELIABILITY:  'reliable',    // 'reliable' | 'best_effort'
  DEFAULT_QOS_DURABILITY:   'volatile',    // 'volatile' | 'transient_local'
  DEFAULT_QOS_HISTORY:      'keep_last',
  DEFAULT_QOS_DEPTH:        10,

  /* ── Lifecycle management ────────────────────────── */
  LIFECYCLE_TRANSITION_TIMEOUT_MS: 10000,

  /* ── TF ──────────────────────────────────────────── */
  TF_BUFFER_DURATION_SEC:   10,
  TF_UPDATE_THROTTLE_MS:    50,

  /* ── Navigation ──────────────────────────────────── */
  NAV_DEFAULT_PLANNER:      'NavfnPlanner',
  NAV_DEFAULT_CONTROLLER:   'DWBLocalPlanner',
  NAV_COSTMAP_TOPIC:        '/global_costmap/costmap',
  NAV_PATH_TOPIC:           '/plan',

  /* ── Simulation bridge ───────────────────────────── */
  SIM_CLOCK_TOPIC:          '/clock',
  SIM_RESET_SERVICE:        '/reset_simulation',
  SIM_PHYSICS_STEP_MS:      16,          // ~60 Hz
  SIM_MAX_STEP_SIZE:        0.001,       // 1 ms

  /* ── Hardware Abstraction ────────────────────────── */
  HAL_SERIAL_BAUD_DEFAULT:  115200,
  HAL_ETHERNET_PORT_DEFAULT: 5000,
  HAL_CAN_BITRATE_DEFAULT:  500000,
  HAL_DRIVER_TIMEOUT_MS:    3000,

  /* ── Marketplace / Library ───────────────────────── */
  MARKETPLACE_PAGE_SIZE:    12,
  MARKETPLACE_CACHE_TTL_MS: 300000,      // 5 min
});
