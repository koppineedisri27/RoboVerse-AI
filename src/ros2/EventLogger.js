// src/ros2/EventLogger.js
/**
 * EventLogger — centralised event logging that persists to Firestore.
 *
 * Event types:
 *   Connection, Command, Mission, RobotError, EmergencyStop, UserAction
 *
 * Events are batched in memory and flushed to Firestore periodically
 * (or when the batch reaches LOG_BATCH_SIZE) to minimise write calls.
 *
 * @example
 *   eventLogger.log('Connection', { robotId: 'arm1', status: 'connected' });
 *   const recent = eventLogger.getRecent(20);
 */

import { Config } from '../constants/config';
import { Logger } from './Logger';
import { ErrorHandler } from './ErrorHandler';

const log = Logger.getLogger('EventLogger');

export class EventLogger {
  /**
   * @param {object|null} firestore — Firestore instance (or null for offline mode).
   */
  constructor(firestore) {
    /** @private */
    this._db = firestore;
    /** @private */
    this._batch = [];
    /** @private */
    this._history = [];
    /** @private */
    this._flushTimer = null;
    /** @private */
    this._maxHistory = 500;

    this._startAutoFlush();
  }

  /* ─── Public API ───────────────────────────────────────────────── */

  /**
   * Log an event.
   * @param {'Connection'|'Command'|'Mission'|'RobotError'|'EmergencyStop'|'UserAction'} type
   * @param {object} payload — Arbitrary event data.
   */
  log(type, payload = {}) {
    const entry = {
      type,
      timestamp: Date.now(),
      isoTime: new Date().toISOString(),
      ...payload,
    };

    this._history.push(entry);
    if (this._history.length > this._maxHistory) this._history.shift();

    this._batch.push(entry);
    if (this._batch.length >= Config.LOG_BATCH_SIZE) this.flush();
  }

  /**
   * Get recent events from the in-memory buffer.
   * @param {number} [count=50]
   * @returns {object[]}
   */
  getRecent(count = 50) {
    return this._history.slice(-count);
  }

  /**
   * Query Firestore event logs with a filter.
   * @param {object} filter — { type?, robotId?, limit? }
   * @returns {Promise<object[]>}
   */
  async query(filter = {}) {
    if (!this._db) return this.getRecent(filter.limit || 50);

    try {
      const { collection, query: q, where, orderBy, limit, getDocs } = await import('firebase/firestore');
      const constraints = [orderBy('timestamp', 'desc')];

      if (filter.type)    constraints.push(where('type', '==', filter.type));
      if (filter.robotId) constraints.push(where('robotId', '==', filter.robotId));
      constraints.push(limit(filter.limit || 100));

      const snap = await getDocs(q(collection(this._db, 'eventLogs'), ...constraints));
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
      ErrorHandler.handle(e, 'EventLogger.query');
      return [];
    }
  }

  /**
   * Force-flush the current batch to Firestore.
   */
  async flush() {
    if (!this._db || this._batch.length === 0) return;

    const toWrite = [...this._batch];
    this._batch = [];

    try {
      const { collection, addDoc } = await import('firebase/firestore');
      const col = collection(this._db, 'eventLogs');

      await Promise.all(toWrite.map(entry =>
        addDoc(col, entry).catch(e => ErrorHandler.handle(e, 'EventLogger.flush'))
      ));

      log.debug(`Flushed ${toWrite.length} events to Firestore`);
    } catch (e) {
      ErrorHandler.handle(e, 'EventLogger.flush');
      // Put them back for retry
      this._batch.unshift(...toWrite);
    }
  }

  /** Tear down — flush remaining events and stop auto-flush. */
  async destroy() {
    if (this._flushTimer) clearInterval(this._flushTimer);
    await this.flush();
    log.info('Destroyed');
  }

  /* ─── Private ──────────────────────────────────────────────────── */

  /** @private */
  _startAutoFlush() {
    this._flushTimer = setInterval(() => {
      this.flush();
    }, Config.LOG_FLUSH_INTERVAL_MS);
  }
}
