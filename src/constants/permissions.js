// src/constants/permissions.js
/**
 * Role-Based Access Control definitions.
 * Every command / action checks against these permissions before execution.
 */

/** Available user roles. */
export const Roles = Object.freeze({
  ADMIN:    'Admin',
  OPERATOR: 'Operator',
  VIEWER:   'Viewer',
});

/**
 * Permission map — keys are action identifiers, values are arrays of allowed roles.
 */
export const Permissions = Object.freeze({
  /* Connection management */
  CONNECT_ROBOT:       [Roles.ADMIN, Roles.OPERATOR],
  DISCONNECT_ROBOT:    [Roles.ADMIN, Roles.OPERATOR],

  /* Robot control */
  SEND_COMMAND:        [Roles.ADMIN, Roles.OPERATOR],
  EMERGENCY_STOP:      [Roles.ADMIN, Roles.OPERATOR, Roles.VIEWER],
  PUBLISH_TOPIC:       [Roles.ADMIN, Roles.OPERATOR],
  CALL_SERVICE:        [Roles.ADMIN, Roles.OPERATOR],

  /* Mission management */
  CREATE_MISSION:      [Roles.ADMIN, Roles.OPERATOR],
  START_MISSION:       [Roles.ADMIN, Roles.OPERATOR],
  PAUSE_MISSION:       [Roles.ADMIN, Roles.OPERATOR],
  CANCEL_MISSION:      [Roles.ADMIN],

  /* Configuration */
  ADD_ROBOT:           [Roles.ADMIN],
  REMOVE_ROBOT:        [Roles.ADMIN],
  MODIFY_SETTINGS:     [Roles.ADMIN],
  MANAGE_PLUGINS:      [Roles.ADMIN],

  /* Read-only */
  VIEW_TELEMETRY:      [Roles.ADMIN, Roles.OPERATOR, Roles.VIEWER],
  VIEW_LOGS:           [Roles.ADMIN, Roles.OPERATOR, Roles.VIEWER],
  VIEW_DIAGNOSTICS:    [Roles.ADMIN, Roles.OPERATOR, Roles.VIEWER],
});
