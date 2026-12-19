// Persistent express-session store backed by better-sqlite3.
//
// Replaces connect-sqlite3, which pulled in the native `sqlite3` package (and its
// vulnerable install-time `tar` dependency) just to store sessions. It uses the exact
// same table layout connect-sqlite3 used (sessions(sid, expired, sess)) in the same
// sessions.db file, so existing logins keep working after the switch.
const path = require('path');
const Database = require('better-sqlite3');

const ONE_DAY = 24 * 60 * 60 * 1000;

module.exports = function createStore(session) {
  const Store = session.Store;

  class BetterSqliteStore extends Store {
    constructor({ dir, file = 'sessions.db' } = {}) {
      super();
      this.db = new Database(path.join(dir, file));
      this.db.pragma('journal_mode = WAL');
      this.db.exec('CREATE TABLE IF NOT EXISTS sessions (sid PRIMARY KEY, expired, sess)');
      this.getStmt = this.db.prepare('SELECT sess FROM sessions WHERE sid = ? AND ? <= expired');
      this.setStmt = this.db.prepare('INSERT OR REPLACE INTO sessions (sid, expired, sess) VALUES (?, ?, ?)');
      this.touchStmt = this.db.prepare('UPDATE sessions SET expired = ? WHERE sid = ?');
      this.destroyStmt = this.db.prepare('DELETE FROM sessions WHERE sid = ?');
      this.pruneStmt = this.db.prepare('DELETE FROM sessions WHERE ? > expired');
      this.pruneStmt.run(Date.now());
      this.pruneTimer = setInterval(() => this.pruneStmt.run(Date.now()), 15 * 60 * 1000);
      this.pruneTimer.unref();
    }

    expiry(sess) {
      const maxAge = sess && sess.cookie && sess.cookie.maxAge;
      return Date.now() + (maxAge || ONE_DAY);
    }

    get(sid, cb) {
      try {
        const row = this.getStmt.get(sid, Date.now());
        cb(null, row ? JSON.parse(row.sess) : null);
      } catch (e) { cb(e); }
    }

    set(sid, sess, cb = () => {}) {
      try {
        this.setStmt.run(sid, this.expiry(sess), JSON.stringify(sess));
        cb(null);
      } catch (e) { cb(e); }
    }

    touch(sid, sess, cb = () => {}) {
      try {
        this.touchStmt.run(this.expiry(sess), sid);
        cb(null);
      } catch (e) { cb(e); }
    }

    destroy(sid, cb = () => {}) {
      try {
        this.destroyStmt.run(sid);
        cb(null);
      } catch (e) { cb(e); }
    }
  }

  return BetterSqliteStore;
};
