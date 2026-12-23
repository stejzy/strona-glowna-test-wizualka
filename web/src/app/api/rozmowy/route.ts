import { createHash, createHmac, randomBytes } from "node:crypto";
import { isIP } from "node:net";
import type { DatabaseSync } from "node:sqlite";
import { openDatabase, transaction } from "@/lib/rozmowy/db";
import { officeSlots } from "@/lib/rozmowy/slots";
import { queueNotifications, smsConfigured } from "@/lib/notifications";

class BookingError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function checkOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin && (request.method === "GET" || request.method === "HEAD")) return;
  const allowed = ["https://k3flow.pl", "https://www.k3flow.pl", process.env.K3FLOW_ORIGIN];
  if (origin && allowed.includes(origin)) return;
  if (origin && /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)
    && new URL(origin).host === (request.headers.get("host") || new URL(request.url).host)) return;
  throw new BookingError(403, "Otwórz formularz na stronie K3Flow.");
}

function managementToken(request: Request) {
  const auth = request.headers.get("authorization");
  const token = auth?.match(/^Bearer ([A-Za-z0-9_-]{43}|[A-Za-z0-9_-]{22})$/)?.[1];
  if (!token) throw new BookingError(401, "Sprawdź, czy link jest kompletny.");
  return token;
}

async function readBody(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    throw new BookingError(415, "Odśwież formularz i spróbuj ponownie.");
  }
  const reader = request.body?.getReader();
  if (reader) {
    const bytes = new Uint8Array(4096);
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.length > bytes.length - size) {
        void reader.cancel();
        throw new BookingError(413, "Skróć tekst w formularzu i spróbuj ponownie.");
      }
      bytes.set(value, size);
      size += value.length;
    }
    try {
      const data: unknown = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
      if (data && typeof data === "object" && !Array.isArray(data)) return data as Record<string, unknown>;
    } catch { /* malformed input */ }
  }
  throw new BookingError(400, "Sprawdź dane i spróbuj ponownie.");
}

function readContact(data: Record<string, unknown>) {
  function field(key: string, max: number) {
    const value = data[key] ?? "";
    if (typeof value !== "string" || value.length > max || value.includes("\0")) {
      throw new BookingError(400, "Sprawdź, czy wpisane dane są poprawne.");
    }
    return value.trim();
  }
  const digits = field("phone", 32).replace(/[\s()-]/g, "").replace(/^(?:\+48|0048|48)(?=\d{9}$)/, "");
  if (!digits) throw new BookingError(400, "Podaj numer telefonu.");
  if (!/^[1-9]\d{8}$/.test(digits)) throw new BookingError(400, "Podaj 9-cyfrowy numer telefonu.");
  const name = field("name", 80);
  if (data.slot !== null && !name) throw new BookingError(400, "Podaj imię.");
  const email = field("email", 254);
  if (email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    throw new BookingError(400, "Popraw adres e-mail lub zostaw pole puste.");
  }
  return { name, email, phone: "+48" + digits, topic: field("topic", 500), variant: field("variant", 40) };
}

function booking(db: DatabaseSync, token: string, now: number) {
  const row = token.length === 22
    ? db.prepare(`SELECT b.id, b.slot, b.status, b.updated_at FROM bookings b
        JOIN booking_sms_links l ON l.booking_id = b.id WHERE l.code_hash = ?`).get(digest(token))
    : db.prepare("SELECT id, slot, status, updated_at FROM bookings WHERE token_hash = ?").get(digest(token));
  if (!row) throw new BookingError(404, "Nie znaleźliśmy rezerwacji. Sprawdź, czy link jest kompletny.");
  if (row.status === "completed") throw new BookingError(410, "To zgłoszenie jest już zamknięte.");
  if (row.slot && Date.parse(String(row.slot)) <= now) {
    throw new BookingError(410, "Nie można już przełożyć ani odwołać tej rozmowy.");
  }
  return { id: Number(row.id), slot: row.slot as string | null, status: row.status, version: Number(row.updated_at) };
}

// A retry after a lost response must recover the same private link. Neither
// the random client key nor the management token is stored in clear text.
function tokenFor(key: string, nonce: string) {
  return createHmac("sha256", key).update(nonce).digest("base64url");
}

function createRequest(db: DatabaseSync, contact: ReturnType<typeof readContact>, slot: string | null,
  key: string, now: number) {
  const keyHash = digest(key);
  const payloadHash = digest(JSON.stringify({ ...contact, slot }));
  const prior = db.prepare("SELECT payload_hash, nonce FROM booking_requests WHERE key_hash = ?").get(keyHash);
  if (prior) {
    if (prior.payload_hash !== payloadHash) throw new BookingError(422, "Dane się zmieniły. Otwórz formularz ponownie.");
    const token = tokenFor(key, String(prior.nonce));
    const saved = booking(db, token, now);
    if (saved.status !== "active") throw new BookingError(410, "To zgłoszenie jest już nieaktualne.");
    return json({ token, slot: saved.slot, version: saved.version, sms: smsConfigured() });
  }
  limit(db, "phone:" + contact.phone, 5, now);
  if (contact.email) limit(db, "email:" + contact.email.toLowerCase(), 5, now);
  limit(db, "all-new", 120, now);
  if (slot !== null && !available(db, now).includes(slot)) throw slotConflict();
  const nonce = randomBytes(32).toString("hex");
  const token = tokenFor(key, nonce);
  const result = db.prepare(`
    INSERT INTO bookings(created_at, updated_at, status, slot, name, phone, email, topic, variant, token_hash)
    VALUES (?, ?, 'active', ?, ?, ?, ?, ?, ?, ?)
  `).run(now, now, slot, contact.name, contact.phone, contact.email, contact.topic, contact.variant, digest(token));
  const id = Number(result.lastInsertRowid);
  db.prepare("INSERT INTO booking_requests(key_hash, payload_hash, nonce, booking_id) VALUES(?, ?, ?, ?)")
    .run(keyHash, payloadHash, nonce, id);
  queueNotifications(db, id, token, slot, "created");
  return json({ token, slot, version: now, sms: smsConfigured() }, 201);
}

const slotConflict = () => new BookingError(409, "Ten termin jest już niedostępny. Wybierz inny.");

function modify(db: DatabaseSync, request: Request, slot: unknown, now: number) {
  const token = managementToken(request);
  const current = booking(db, token, now);
  const cancel = request.method === "DELETE";
  if (cancel && current.status === "cancelled") return json({ ok: true });
  if (current.status !== "active") throw new BookingError(410, "Rozmowa jest już odwołana.");
  const expected = request.headers.get("if-match");
  if (!expected) throw new BookingError(428, "Odśwież stronę i spróbuj ponownie.");
  if (!cancel && current.slot && slot === current.slot) {
    return json({ token, slot, version: current.version, sms: smsConfigured() });
  }
  if (expected !== `"${current.version}"`) {
    throw new BookingError(412, "Termin już zmieniono. Sprawdź nową datę i godzinę.");
  }
  const version = Math.max(now, current.version + 1);
  if (cancel) {
    db.prepare("UPDATE bookings SET status = 'cancelled', updated_at = ? WHERE id = ?").run(version, current.id);
    queueNotifications(db, current.id, token, current.slot, "cancelled");
    return json({ ok: true });
  }
  if (!current.slot || typeof slot !== "string") throw new BookingError(400, "Wybierz termin rozmowy.");
  // The form, email and SMS can all point to the same appointment.
  limit(db, "booking:" + current.id, 12, now);
  if (!available(db, now).includes(slot)) throw slotConflict();
  db.prepare("UPDATE bookings SET slot = ?, updated_at = ? WHERE id = ?").run(slot, version, current.id);
  queueNotifications(db, current.id, token, slot, "changed");
  return json({ token, slot, version, sms: smsConfigured() });
}

function available(db: DatabaseSync, now: number) {
  const occupied = db.prepare("SELECT slot FROM bookings WHERE status = 'active' AND slot >= ?")
    .all(new Date(now).toISOString());
  const busy = new Set(occupied.map(row => row.slot));
  return officeSlots(now).filter(slot => !busy.has(slot));
}

// The IP limit applies to attempts. Other counters belong to the successful write.
function limit(db: DatabaseSync, key: string, max: number, now: number) {
  const counter = db.prepare(`
    INSERT INTO booking_limits(key, expires, hits) VALUES(?, ?, 1)
    ON CONFLICT(key) DO UPDATE SET
      hits = CASE WHEN expires <= ? THEN 1 ELSE hits + 1 END,
      expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
    RETURNING hits
  `).get(digest(key), now + 3_600_000, now, now);
  if (Number(counter?.hits) > max) {
    throw new BookingError(429, "Za dużo prób. Spróbuj później lub zadzwoń pod +48 518 094 521.");
  }
}

async function handle(request: Request) {
  let connection: DatabaseSync | undefined;
  try {
    checkOrigin(request);
    const method = request.method === "HEAD" ? "GET" : request.method;
    const data = method === "POST" || method === "PATCH" ? await readBody(request) : {};
    const contact = method === "POST" ? readContact(data) : null;
    const key = contact ? request.headers.get("idempotency-key") ?? randomBytes(32).toString("hex") : "";
    if (contact && !/^[a-f0-9]{64}$/.test(key)) throw new BookingError(400, "Otwórz formularz ponownie i spróbuj jeszcze raz.");
    if (contact && typeof data.slot !== "string" && data.slot !== null) throw new BookingError(400, "Wybierz termin rozmowy.");
    const db = openDatabase();
    connection = db;
    const header = process.env.K3FLOW_CLIENT_IP_HEADER;
    const ip = header && request.headers.get(header);
    if (method !== "GET" && ip && isIP(ip)) {
      limit(db, "ip:" + ip, 30, Date.now());
    }

    // Only read the clock, the current booking and the free slots after
    // acquiring the write lock. GET also uses a single consistent snapshot.
    return transaction(db, method === "GET" ? "read" : "write", () => {
      const now = Date.now();
      if (method === "GET") {
        const result = { slots: available(db, now), sms: smsConfigured() };
        if (request.headers.has("authorization")) {
          const { slot, status, version } = booking(db, managementToken(request), now);
          return json({ ...result, booking: { slot, status }, version });
        }
        return json(result);
      }
      db.prepare("DELETE FROM booking_limits WHERE expires <= ?").run(now);
      return contact
        ? createRequest(db, contact, data.slot as string | null, key, now)
        : modify(db, request, data.slot, now);
    });
  } catch (error) {
    if (error instanceof BookingError) return json({ error: error.message }, error.status);
    if (error instanceof Error && error.message === "active_phone_conflict") {
      return json({ error: "Mamy już zgłoszenie z tym numerem. Jeśli chcesz coś zmienić, zadzwoń pod +48 518 094 521.", code: "active_phone" }, 409);
    }
    if (error instanceof Error && error.message === "UNIQUE constraint failed: bookings.slot") {
      return json({ error: slotConflict().message }, 409);
    }
    console.error("K3Flow booking unavailable", error instanceof Error ? error.name : "Unknown");
    return json({ error: "Kalendarz jest niedostępny. Spróbuj za chwilę." }, 503);
  } finally {
    connection?.close();
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };

export async function HEAD(request: Request) {
  const { status, headers } = await handle(request);
  return new Response(null, { status, headers });
}
