// better-sqlite3's API on top of sql.js (SQLite compiled to WebAssembly), so the projects' server code runs in a
// browser tab. The database lives in memory: every visitor gets a fresh copy and a reload resets it.
// sql.js must be loaded before any server module is imported: see boot() in runtime.js.

const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Uint8Array);
const val = (v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : typeof v === 'bigint' ? Number(v) : v);

function bindArgs(args) {
  if (args.length === 1 && Array.isArray(args[0])) args = args[0];
  if (args.length === 1 && plain(args[0])) {
    const out = {};
    for (const [k, v] of Object.entries(args[0])) out['@' + k] = out[':' + k] = out['$' + k] = val(v);
    return out;
  }
  return args.map(val);
}

class Statement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
    this.mode = 'object';
    this.reader = /^\s*(select|with|pragma)/i.test(sql);
  }
  pluck(on = true) { this.mode = on ? 'pluck' : 'object'; return this; }
  raw(on = true) { this.mode = on ? 'raw' : 'object'; return this; }
  _rows(args, limit) {
    const st = this.db.raw.prepare(this.sql);
    try {
      st.bind(bindArgs(args));
      const rows = [];
      while (st.step()) {
        rows.push(this.mode === 'object' ? st.getAsObject() : this.mode === 'pluck' ? st.get()[0] : st.get());
        if (rows.length === limit) break;
      }
      return rows;
    } finally {
      st.free();
    }
  }
  all(...args) { return this._rows(args, Infinity); }
  get(...args) { return this._rows(args, 1)[0]; }
  *iterate(...args) { yield* this._rows(args, Infinity); }
  run(...args) {
    const st = this.db.raw.prepare(this.sql);
    try {
      st.bind(bindArgs(args));
      while (st.step());
    } finally {
      st.free();
    }
    const raw = this.db.raw;
    return { changes: raw.getRowsModified(), lastInsertRowid: raw.exec('SELECT last_insert_rowid()')[0].values[0][0] };
  }
}

export default class Database {
  constructor(name = ':memory:') {
    const SQL = globalThis.__SQL;
    if (!SQL) throw new Error('sql.js is not loaded yet');
    this.name = name;
    this.raw = new SQL.Database();
    this.depth = 0;
    this.open = true;
    this.inTransaction = false;
    /** Rewrites SQL before it runs (the Reel demo keeps its attached catalog in the same database). */
    this.rewrite = globalThis.__SQL_REWRITE || ((s) => s);
  }
  prepare(sql) { return new Statement(this, this.rewrite(sql)); }
  exec(sql) { this.raw.exec(this.rewrite(sql)); return this; }
  pragma(text, opts = {}) {
    let rows = [];
    try {
      const st = this.raw.prepare('PRAGMA ' + text);
      while (st.step()) rows.push(st.getAsObject());
      st.free();
    } catch {
      rows = []; // journal modes and the like mean nothing in memory
    }
    return opts.simple ? (rows[0] ? Object.values(rows[0])[0] : undefined) : rows;
  }
  transaction(fn) {
    const db = this;
    const wrapped = function (...args) {
      const name = 'sp' + db.depth;
      db.raw.exec(db.depth === 0 ? 'BEGIN' : 'SAVEPOINT ' + name);
      db.depth++;
      db.inTransaction = true;
      try {
        const out = fn.apply(this, args);
        db.depth--;
        db.raw.exec(db.depth === 0 ? 'COMMIT' : 'RELEASE ' + name);
        db.inTransaction = db.depth > 0;
        return out;
      } catch (e) {
        db.depth--;
        try {
          db.raw.exec(db.depth === 0 ? 'ROLLBACK' : `ROLLBACK TO ${name}; RELEASE ${name}`);
        } catch {}
        db.inTransaction = db.depth > 0;
        throw e;
      }
    };
    wrapped.deferred = wrapped.immediate = wrapped.exclusive = wrapped;
    return wrapped;
  }
  function(name, opts, fn) { this.raw.create_function(name, fn || opts); return this; }
  async backup() { throw new Error('Backups are switched off in the demo.'); }
  close() { this.open = false; }
}
