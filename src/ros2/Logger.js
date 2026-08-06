// src/ros2/Logger.js
/**
 * Logger — lightweight, centralised logging utility.
 * Provides levelled logging (DEBUG, INFO, WARN, ERROR) with timestamps.
 * All ROS2 modules use this instead of raw console calls.
 *
 * @example
 *   import { Logger } from './Logger';
 *   const log = Logger.getLogger('TopicManager');
 *   log.info('Subscribed to /odom');
 */

const LogLevel = Object.freeze({
  DEBUG: 0,
  INFO:  1,
  WARN:  2,
  ERROR: 3,
  NONE:  4,
});

class LoggerInstance {
  /**
   * @param {string} namespace - Module name used as prefix.
   * @param {number} level     - Minimum log level to output.
   */
  constructor(namespace, level = LogLevel.DEBUG) {
    this._ns = namespace;
    this._level = level;
  }

  /** Log a debug message. */
  debug(...args) {
    if (this._level <= LogLevel.DEBUG)
      console.debug(`%c[${this._ns}]`, 'color:#888', ...args);
  }

  /** Log an informational message. */
  info(...args) {
    if (this._level <= LogLevel.INFO)
      console.log(`%c[${this._ns}]`, 'color:#0ff', ...args);
  }

  /** Log a warning. */
  warn(...args) {
    if (this._level <= LogLevel.WARN)
      console.warn(`[${this._ns}]`, ...args);
  }

  /** Log an error. */
  error(...args) {
    if (this._level <= LogLevel.ERROR)
      console.error(`[${this._ns}]`, ...args);
  }
}

/** Factory / registry for loggers. */
export class Logger {
  static _loggers = {};
  static _globalLevel = LogLevel.DEBUG;

  /**
   * Get or create a namespaced logger.
   * @param {string} namespace
   * @returns {LoggerInstance}
   */
  static getLogger(namespace) {
    if (!Logger._loggers[namespace]) {
      Logger._loggers[namespace] = new LoggerInstance(namespace, Logger._globalLevel);
    }
    return Logger._loggers[namespace];
  }

  /**
   * Set global minimum log level.
   * @param {'DEBUG'|'INFO'|'WARN'|'ERROR'|'NONE'} level
   */
  static setLevel(level) {
    Logger._globalLevel = LogLevel[level] ?? LogLevel.DEBUG;
    Object.values(Logger._loggers).forEach(l => { l._level = Logger._globalLevel; });
  }
}

export { LogLevel };
