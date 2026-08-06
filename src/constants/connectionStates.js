// src/constants/connectionStates.js
/**
 * Connection state enumeration used by the ROSConnectionManager and robot adapters.
 */
export const ConnectionStates = Object.freeze({
  DISCONNECTED: 'Disconnected',
  CONNECTING: 'Connecting',
  CONNECTED: 'Connected',
  RECONNECTING: 'Reconnecting',
  ERROR: 'Error',
});
