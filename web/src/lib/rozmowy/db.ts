import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

// On first launch two connections can both attempt to upgrade the journal.
// SQLite can report SQLITE_BUSY immediately for that lock upgrade, even
// with busy_timeout. Retry only initialization, never a booking mutation.
function enableWal(db: DatabaseSync) {
  const deadline = Date.now() + 3000;
  for (let delay = 5; ; delay = Math.min(delay * 2, 100)) {
    try {
      db.exec("PRAGMA journal_mode = WAL");
      return;
    } catch (error) {
      if (!(error instanceof Error && "errcode" in error && error.errcode === 5) || Date.now() >= deadline) {
        throw error;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
    }
  }
}

// Callbacks must stay synchronous. No network I/O while holding a lock.
export function transaction<T>(db: DatabaseSync, mode: "read" | "write", run: () => T): T {
  db.exec(mode === "read" ? "BEGIN" : "BEGIN IMMEDIATE");
  try {
    const result = run();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    // Some SQLite errors already roll back the transaction.
    try { db.exec("ROLLBACK"); } catch { /* the request also closes its connection */ }
    throw error;
  }
}

/** A connection belongs to one request. Close it in finally. */
export function openDatabase() {
  // The database belongs to the running server, never the build artifact.
  const file = resolve(/* turbopackIgnore: true */ process.env.K3FLOW_DB_PATH || ".data/rozmowy.sqlite");
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  try {
    db.exec("PRAGMA busy_timeout = 3000; PRAGMA foreign_keys = ON");
    enableWal(db);
    db.exec(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'completed')),
        slot TEXT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL,
        topic TEXT NOT NULL,
        variant TEXT NOT NULL,
        token_hash TEXT UNIQUE NOT NULL
      ) STRICT;
      CREATE UNIQUE INDEX IF NOT EXISTS active_slot ON bookings(slot)
        WHERE status = 'active' AND slot IS NOT NULL;
      CREATE INDEX IF NOT EXISTS active_phone ON bookings(phone) WHERE status = 'active';
      CREATE TABLE IF NOT EXISTS booking_requests (
        key_hash TEXT PRIMARY KEY, payload_hash TEXT NOT NULL, nonce TEXT NOT NULL,
        booking_id INTEGER UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE
      ) STRICT;
      CREATE TABLE IF NOT EXISTS booking_sms_links (
        code_hash TEXT PRIMARY KEY,
        booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE
      ) STRICT;
      CREATE INDEX IF NOT EXISTS sms_link_booking ON booking_sms_links(booking_id);
      CREATE TABLE IF NOT EXISTS booking_limits (
        key TEXT PRIMARY KEY, expires INTEGER NOT NULL, hits INTEGER NOT NULL
      ) STRICT;
      CREATE INDEX IF NOT EXISTS booking_limits_expiry ON booking_limits(expires);
    `);
    // Keep older bookings intact. A scheduled call stops blocking the number
    // 15 minutes after its start. Callbacks are released by the team or caller.
    for (const event of ["INSERT", "UPDATE OF phone, slot, status"]) {
      const adding = event === "INSERT";
      db.exec(`
        CREATE TRIGGER IF NOT EXISTS one_open_phone_${adding ? "insert" : "update"}
        BEFORE ${event} ON bookings
        WHEN NEW.status = 'active' AND EXISTS (
          SELECT 1 FROM bookings WHERE status = 'active' AND phone = NEW.phone
          ${adding ? "" : "AND id <> OLD.id"}
          AND (slot IS NULL OR unixepoch(slot) + 900 > unixepoch('now'))
        )
        BEGIN SELECT RAISE(ABORT, 'active_phone_conflict'); END;
      `);
    }
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
