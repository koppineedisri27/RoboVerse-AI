// src/constants/config.js
/**
 * Centralised configuration.
 * ALL tuneable values (URLs, ports, timeouts, retries) live here.
 * Nothing is hardcoded anywhere else in the codebase.
 */
export const Config = Object.freeze({
  /* ── ROS Bridge ────────────────────────────────── */
  ROS_BRIDGE_URL:             'ws://localhost:9090',
  ROS_BRIDGE_RECONNECT_DELAY: 2000,   // ms
  ROS_BRIDGE_MAX_RECONNECTS:  10,
  ROS_BRIDGE_HEARTBEAT_MS:    3000,
  ROS_BRIDGE_TIMEOUT_MS:      5000,

  /* ── Telemetry ─────────────────────────────────── */
  TELEMETRY_POLL_MS:          500,
  TELEMETRY_HISTORY_SIZE:     200,

  /* ── Diagnostics ───────────────────────────────── */
  DIAGNOSTICS_POLL_MS:        2000,
  HEALTH_SCORE_WARN:          60,
  HEALTH_SCORE_CRITICAL:      30,

  /* ── Digital Twin Sync ─────────────────────────── */
  SYNC_INTERVAL_MS:           100,
  SYNC_RETRY_DELAY_MS:        3000,
  SYNC_MAX_RETRIES:           5,

  /* ── Event Logger ──────────────────────────────── */
  LOG_BATCH_SIZE:             20,
  LOG_FLUSH_INTERVAL_MS:      5000,

  /* ── Performance Monitor ───────────────────────── */
  PERF_SAMPLE_MS:             1000,
  PERF_HISTORY_SIZE:          60,

  /* ── Navigation ────────────────────────────────── */
  NAV_GOAL_TIMEOUT_MS:        60000,
  NAV_FEEDBACK_THROTTLE_MS:   250,

  /* ── Security ──────────────────────────────────── */
  SESSION_CHECK_INTERVAL_MS:  30000,
  TOKEN_REFRESH_MARGIN_MS:    300000,  // 5 min before expiry

  /* ── Simulator Compatibility ───────────────────── */
  SUPPORTED_SIMULATORS: [
    'Gazebo',
    'IsaacSim',
    'Webots',
    'MuJoCo',
    'UnityRobotics',
    'Custom',
  ],
});
