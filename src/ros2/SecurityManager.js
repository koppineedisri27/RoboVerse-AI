// src/ros2/SecurityManager.js
/**
 * SecurityManager — enterprise-grade security layer for the ROS2 subsystem.
 *
 * Responsibilities:
 *  1. Authentication validation (Firebase Auth token).
 *  2. Role-Based Access Control (Admin, Operator, Viewer).
 *  3. Secure command execution — sanitises outgoing payloads.
 *  4. Command audit logging — every action attempt is logged via EventLogger.
 *  5. Session validation — periodic token expiry check.
 *
 * Injected dependencies: Firebase auth instance, EventLogger instance.
 */

import { Roles, Permissions } from '../constants/permissions';
import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('SecurityManager');

export class SecurityManager {
  /**
   * @param {object}                            auth        — Firebase Auth instance (or null in test).
   * @param {import('./EventLogger').EventLogger} eventLogger — For audit trails.
   */
  constructor(auth, eventLogger) {
    /** @private */
    this._auth = auth;
    /** @private */
    this._logger = eventLogger;
    /** @private */
    this._sessionCheckTimer = null;
    /**
     * Cache of uid → role string.
     * In production, roles live in Firestore `users/{uid}.role`.
     * @private
     */
    this._roleCache = {};
  }

  /* ─── Lifecycle ────────────────────────────────────────────────── */

  /** Start periodic session validation. */
  startSessionMonitor() {
    this._sessionCheckTimer = setInterval(() => {
      this._validateSession();
    }, Config.SESSION_CHECK_INTERVAL_MS);
    log.info('Session monitor started');
  }

  /** Stop session monitor. */
  stopSessionMonitor() {
    if (this._sessionCheckTimer) clearInterval(this._sessionCheckTimer);
    this._sessionCheckTimer = null;
  }

  /* ─── Authentication ───────────────────────────────────────────── */

  /**
   * Check whether a user is currently authenticated.
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!this._auth?.currentUser;
  }

  /**
   * Get the UID of the currently authenticated user.
   * @returns {string|null}
   */
  getCurrentUid() {
    return this._auth?.currentUser?.uid || null;
  }

  /* ─── RBAC ─────────────────────────────────────────────────────── */

  /**
   * Set the role for a user (typically read from Firestore on login).
   * @param {string} uid
   * @param {string} role — Must be one of Roles.ADMIN | OPERATOR | VIEWER.
   */
  setRole(uid, role) {
    if (!Object.values(Roles).includes(role)) {
      log.warn(`Invalid role '${role}' — defaulting to Viewer`);
      role = Roles.VIEWER;
    }
    this._roleCache[uid] = role;
    log.info(`Role set: ${uid} → ${role}`);
  }

  /**
   * Get the role for the current user.
   * @returns {string}
   */
  getCurrentRole() {
    const uid = this.getCurrentUid();
    return uid ? (this._roleCache[uid] || Roles.VIEWER) : Roles.VIEWER;
  }

  /**
   * Check whether the current user has permission to perform an action.
   * @param {string} action — Key from Permissions (e.g. 'SEND_COMMAND').
   * @returns {boolean}
   */
  hasPermission(action) {
    const allowed = Permissions[action];
    if (!allowed) {
      log.warn(`Unknown permission action: ${action}`);
      return false;
    }
    return allowed.includes(this.getCurrentRole());
  }

  /* ─── Secure Command Execution ─────────────────────────────────── */

  /**
   * Validate and sanitise a command before sending to a robot.
   * Returns { allowed, sanitised } or { allowed: false, reason }.
   * @param {string} action     — Permission key.
   * @param {object} payload    — The command payload.
   * @returns {{ allowed: boolean, sanitised?: object, reason?: string }}
   */
  authoriseCommand(action, payload) {
    const uid = this.getCurrentUid();
    const role = this.getCurrentRole();

    // Not authenticated
    if (!this.isAuthenticated()) {
      this._audit(action, payload, false, 'Not authenticated');
      return { allowed: false, reason: 'Not authenticated' };
    }

    // Permission check
    if (!this.hasPermission(action)) {
      this._audit(action, payload, false, `Role '${role}' lacks permission '${action}'`);
      return { allowed: false, reason: `Insufficient permissions (role: ${role})` };
    }

    // Sanitise payload (strip any potentially dangerous keys)
    const sanitised = this._sanitise(payload);

    this._audit(action, sanitised, true);
    return { allowed: true, sanitised };
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private Strip unsafe keys from command payloads. */
  _sanitise(payload) {
    if (!payload || typeof payload !== 'object') return payload;
    const clone = { ...payload };
    // Remove any keys that could be used for injection
    delete clone.__proto__;
    delete clone.constructor;
    return clone;
  }

  /** @private Write an audit entry via EventLogger. */
  _audit(action, payload, success, reason) {
    if (this._logger) {
      this._logger.log('Command', {
        action,
        uid: this.getCurrentUid(),
        role: this.getCurrentRole(),
        success,
        reason: reason || null,
        ts: Date.now(),
      });
    }
  }

  /** @private Check whether the Firebase token is still valid. */
  _validateSession() {
    try {
      const user = this._auth?.currentUser;
      if (!user) return;
      // Force-refresh the token if it's nearing expiry
      user.getIdToken(false).catch(e => {
        ErrorHandler.handle(e, 'SecurityManager.session');
      });
    } catch (e) {
      ErrorHandler.handle(e, 'SecurityManager.session');
    }
  }

  /** Tear down. */
  destroy() {
    this.stopSessionMonitor();
    log.info('Destroyed');
  }
}
