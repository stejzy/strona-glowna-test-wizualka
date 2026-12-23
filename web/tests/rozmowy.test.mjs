// From web/: node --experimental-strip-types --test tests/rozmowy.test.mjs
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { existsSync, mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { Worker } from "node:worker_threads";
import { DatabaseSync } from "node:sqlite";
import { route } from "./rozmowy-handler.mjs";
import { GET as followSms } from "../src/app/r/[code]/route.ts";
import { processNotifications } from "../src/lib/notifications/index.ts";
import { openDatabase } from "../src/lib/rozmowy/db.ts";
import { officeSlots } from "../src/lib/rozmowy/slots.ts";

const dir = mkdtempSync(join(tmpdir(), "k3flow-api-"));
process.env.K3FLOW_DB_PATH = join(dir, "test.sqlite");
process.env.K3FLOW_NOTIFICATIONS = "0";
delete process.env.K3FLOW_BLOCKED_DATES;
delete process.env.K3FLOW_CLIENT_IP_HEADER;
after(() => {
  if (existsSync(process.env.K3FLOW_DB_PATH)) unlinkSync(process.env.K3FLOW_DB_PATH);
  rmdirSync(dir);
});

const origin = "https://k3flow.pl";
const contact = { name: "Jan", phone: "+48 555 000 111", email: "jan@example.org", variant: "A" };
const versions = new Map();
async function call(method, body, token, site = origin, extra = {}) {
  const headers = { origin: site, "content-type": "application/json", ...extra };
  if (token) headers.authorization = "Bearer " + token;
  if (versions.has(token)) headers["if-match"] ??= `"${versions.get(token)}"`;
  const response = await route[method](new Request(origin + "/api/rozmowy", {
    method, headers, body: JSON.stringify(body),
  }));
  assert.match(response.headers.get("cache-control"), /no-store/);
  const data = await response.json();
  if (data.version) versions.set(data.token ?? token, data.version);
  return { status: response.status, data };
}

test("Polish operating hours, DST, movable holidays, minimum lead and date overrides", () => {
  const spring = officeSlots(Date.parse("2026-03-27T07:01:00Z"));
  assert.equal(spring[0], "2026-03-27T08:00:00.000Z");
  assert.equal(spring[15], "2026-03-27T15:30:00.000Z");
  assert.equal(spring[16], "2026-03-30T07:00:00.000Z");
  assert.equal(spring.length, 9 * 16); // Easter Monday
  assert.ok(!spring.some(slot => slot.startsWith("2026-04-06")));
  const summer = officeSlots(Date.parse("2026-06-02T06:31:00Z"));
  assert.equal(summer[0], "2026-06-02T07:30:00.000Z");
  assert.ok(!summer.some(slot => slot.startsWith("2026-06-04"))); // Corpus Christi
  process.env.K3FLOW_BLOCKED_DATES = "2026-12-28";
  const winter = officeSlots(Date.parse("2026-12-23T23:30:00Z"));
  assert.equal(winter[0], "2026-12-29T08:00:00.000Z");
  assert.equal(winter.at(-1), "2027-01-05T15:30:00.000Z");
  delete process.env.K3FLOW_BLOCKED_DATES;
});

test("one winner, no data leakage, change slot, cancel, reuse released slot", async () => {
  const { data: { slots } } = await call("GET");
  const [first, second] = slots.slice(2);
  assert.ok(first && second);
  const attempts = await Promise.all([call("POST", { ...contact, slot: first }), call("POST", { ...contact, slot: first })]);
  assert.deepEqual(attempts.map(result => result.status).sort(), [201, 409]);
  const { token } = attempts.find(result => result.status === 201).data;
  const { data } = await call("GET", undefined, token);
  assert.deepEqual(data.booking, { slot: first, status: "active" });
  assert.equal(data.sms, false);
  assert.ok(!data.slots.includes(first));
  assert.equal((await call("PATCH", { slot: second }, token)).status, 200);
  const schedule = (await call("GET")).data;
  assert.ok(!schedule.slots.includes(second) && schedule.slots.includes(first));
  assert.deepEqual(Object.keys(schedule).sort(), ["slots", "sms"]);
  const other = await call("POST", { ...contact, phone: "555 000 112", slot: first });
  assert.equal(other.status, 201);
  assert.equal((await call("PATCH", { slot: first }, token)).status, 409);
  assert.equal((await call("GET", undefined, token)).data.booking.slot, second);
  assert.equal((await call("DELETE", undefined, token)).status, 200);
  assert.equal((await call("GET", undefined, token)).data.booking.status, "cancelled");
  assert.equal((await call("PATCH", { slot: second }, token)).status, 410);
  assert.equal((await call("PATCH", { slot: second }, other.data.token)).status, 200);
  const db = openDatabase();
  try {
    const row = db.prepare("SELECT phone, token_hash FROM bookings WHERE status = 'active'").get();
    assert.equal(row.phone, "+48555000112");
    assert.notEqual(row.token_hash, other.data.token);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM notifications").get().n, 0);
  } finally { db.close(); }
});

test("reject malformed inputs, forged requests, invalid tokens and unavailable slots", async () => {
  const head = await route.HEAD(new Request(origin + "/api/rozmowy", { method: "HEAD" }));
  assert.equal(head.status, 200);
  assert.equal(head.body, null);
  assert.match(head.headers.get("cache-control"), /no-store/);
  assert.equal((await call("POST", { ...contact, slot: null }, null, "https://example.com")).status, 403);
  assert.equal((await call("POST", { phone: "x", slot: null })).status, 400);
  assert.equal((await call("POST", { ...contact, slot: null, email: "a@b" })).status, 400);
  assert.equal((await call("POST", { ...contact, slot: null, topic: "a".repeat(4096) })).status, 413);
  assert.equal((await call("POST", { ...contact, slot: "2020-01-01T08:00:00.000Z" })).status, 409);
  assert.equal((await call("GET", undefined, "a".repeat(43))).status, 404);
  assert.equal((await call("DELETE")).status, 401);
});

test("trusted proxy limit counts conflicts and expires, while HEAD does not use a write", async t => {
  process.env.K3FLOW_CLIENT_IP_HEADER = "x-real-ip";
  t.after(() => { delete process.env.K3FLOW_CLIENT_IP_HEADER; });
  const headers = { "x-real-ip": "192.0.2.5" };
  const submit = () => call("POST", { phone: "555000991", slot: null }, null, origin, headers);
  assert.equal((await submit()).status, 201);
  const head = await route.HEAD(new Request(origin + "/api/rozmowy", { method: "HEAD", headers }));
  assert.equal(head.status, 200);
  for (let i = 1; i < 30; i++) assert.equal((await submit()).status, 409);
  assert.equal((await submit()).status, 429);
  const db = openDatabase();
  try {
    assert.equal(db.prepare("UPDATE booking_limits SET expires = 0 WHERE hits = 31").run().changes, 1);
  } finally { db.close(); }
  assert.equal((await submit()).status, 409);
});

test("callback needs only a phone, can be cancelled and is rate-limited", async () => {
  const payload = { slot: null, phone: "555 000 222" };
  const { status, data: { token } } = await call("POST", payload);
  assert.equal(status, 201);
  assert.deepEqual((await call("GET", undefined, token)).data.booking, { slot: null, status: "active" });
  assert.equal((await call("DELETE", undefined, token)).status, 200);
  for (let i = 1; i < 5; i++) {
    const next = await call("POST", payload);
    assert.equal(next.status, 201);
    assert.equal((await call("DELETE", undefined, next.data.token)).status, 200);
  }
  assert.equal((await call("POST", payload)).status, 429);
});

function enableTestQueue() {
  Object.assign(process.env, {
    K3FLOW_NOTIFICATIONS: "1",
    K3FLOW_CRON_TOKEN: "c".repeat(32),
    K3FLOW_ADMIN_TOKEN: "a".repeat(32),
    K3FLOW_QUEUE_KEY: "e".repeat(64),
    K3FLOW_SMTP_USER: "team@example.org",
    K3FLOW_SMTP_PASSWORD: "test",
    SMSAPI_TOKEN: "test",
    SMSAPI_FROM: "test",
  });
}

test("phone only: one-segment SMS, private short URL, change, reminder and cancellation", async t => {
  const previous = process.env.K3FLOW_DB_PATH;
  const path = join(dir, "sms.sqlite");
  enableTestQueue();
  Object.assign(process.env, {
    K3FLOW_DB_PATH: path, K3FLOW_ORIGIN: origin, K3FLOW_SMTP_USER: "", K3FLOW_SMTP_PASSWORD: "",
  });
  const db = openDatabase();
  t.after(() => {
    db.close();
    process.env.K3FLOW_NOTIFICATIONS = "0";
    process.env.K3FLOW_DB_PATH = previous;
    unlinkSync(path);
  });
  const messages = [];
  t.mock.method(globalThis, "fetch", async (_url, req) => {
    messages.push(req.body.get("message"));
    return Response.json({ count: 1, list: [{ id: "fake", status: "QUEUE" }] });
  });
  async function send(hasLink = true) {
    assert.equal((await processNotifications(db)).accepted, 1);
    const message = messages.at(-1);
    assert.ok(message.startsWith("K3Flow"));
    if (!hasLink) {
      assert.doesNotMatch(message, /https?:|k3flow\.pl/);
      assert.ok(message.length <= 70);
      return;
    }
    // Conservative subset of GSM-7, excluding extension characters that cost two units.
    assert.match(message, /^[A-Za-z0-9 .:+_()\n\/-]+$/);
    assert.ok(message.length <= 160);
    const href = message.split("\n").at(-1);
    assert.match(href, /^https:\/\/k3flow\.pl\/r\/[A-Za-z0-9_-]{22}$/);
    const code = href.split("/").at(-1);
    const follow = () => followSms(new Request(href), { params: Promise.resolve({ code }) });
    for (let preview = 0; preview < 2; preview++) {
      const redirect = await follow();
      assert.equal(redirect.status, 303);
      assert.match(redirect.headers.get("cache-control"), /no-store/);
      assert.equal(redirect.headers.get("referrer-policy"), "no-referrer");
      assert.equal(redirect.headers.get("location"), "/rozmowa#rezerwacja=" + code);
    }
    return code;
  }
  const [first, second] = (await call("GET")).data.slots.slice(-2);
  const { data: { token } } = await call("POST", { name: "Jan", phone: "555000951", slot: first });
  const code = await send();
  assert.ok(code && token && !messages[0].includes(token));
  assert.match(messages[0], /Zadzwonimy \d{2}\.\d{2} o 16:00 z numeru \+48 518 094 521/);
  const stored = ["booking_sms_links", "notifications", "bookings"].flatMap(table =>
    db.prepare("SELECT * FROM " + table).all());
  assert.ok(!JSON.stringify(stored).includes(code));
  assert.equal((await call("GET", undefined, code)).data.booking.slot, first);
  assert.equal((await call("GET", undefined, "a".repeat(22))).status, 404);
  assert.equal((await followSms(new Request(origin), { params: Promise.resolve({ code: "short" }) })).status, 404);
  assert.equal((await call("PATCH", { slot: second }, code)).status, 200);
  assert.equal(await send(), code);
  assert.match(messages[1], /nowy termin\nZadzwonimy .* o 16:30/);
  assert.equal((await call("GET", undefined, token)).data.booking.slot, second);
  db.exec("UPDATE notifications SET due = 0 WHERE event = 'reminder'");
  assert.equal(await send(), code);
  assert.equal((await call("DELETE", undefined, code)).status, 200);
  await send(false);
  assert.equal((await call("PATCH", { slot: first }, code)).status, 410);
  assert.equal((await call("GET", undefined, code)).data.booking.status, "cancelled");
  await call("POST", { phone: "555000951", slot: null });
  const callback = await send();
  assert.notEqual(callback, code);
  assert.equal((await call("GET", undefined, callback)).data.booking.slot, null);
  assert.equal((await call("DELETE", undefined, callback)).status, 200);
  await send(false);
  assert.equal(messages.length, 6);
  t.diagnostic("SMS lengths (created, changed, reminder, cancelled, callback, withdrawn): " +
    messages.map(m => m.length).join(", "));
});

test("booking updates replace pending messages without sending externally", async () => {
  enableTestQueue();
  const [first, second] = (await call("GET")).data.slots.slice(-2);
  const { token, sms } = (await call("POST", {
    ...contact, phone: "555 000 333", email: "other@example.org", slot: first,
  })).data;
  assert.equal(sms, true);
  const db = openDatabase();
  try {
    const jobs = db.prepare("SELECT channel, event, secret, due FROM notifications ORDER BY channel, event");
    const inserted = jobs.all();
    assert.deepEqual(inserted.map(row => row.channel), ["email", "sms", "sms", "team"]);
    assert.ok(!JSON.stringify(inserted).includes(token));
    assert.equal(inserted.find(row => row.event === "reminder").due, Date.parse(first) - 3_600_000);
    await call("PATCH", { slot: second }, token);
    const updated = jobs.all();
    assert.deepEqual(updated.map(row => row.event), ["changed", "changed", "reminder", "changed"]);
    assert.equal(updated.find(row => row.event === "reminder").due, Date.parse(second) - 3_600_000);
    await call("DELETE", undefined, token);
    assert.deepEqual(jobs.all().map(row => row.event), ["cancelled", "cancelled", "cancelled"]);
  } finally {
    db.close();
    process.env.K3FLOW_NOTIFICATIONS = "0";
  }
});

test("lost responses, stale edits, and reuse of a phone after cancellation or expiry", async () => {
  const [first, second] = (await call("GET")).data.slots.slice(-3);
  const payload = { name: "Jan", phone: "555 000 444", slot: first };
  const key = { "idempotency-key": "a".repeat(64) };
  const submit = (body = payload) => call("POST", body, null, origin, key);
  const created = await submit();
  assert.equal(created.status, 201);
  const { token, version } = created.data;
  const stale = { "if-match": `"${version}"` };
  const retry = await submit({ ...payload, phone: "0048555000444" });
  assert.equal(retry.status, 200);
  assert.deepEqual(retry.data, created.data);
  assert.equal((await submit({ ...payload, slot: second })).status, 422);
  const duplicate = await call("POST", { phone: "+48 (555) 000-444", slot: null });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.data.code, "active_phone");
  assert.ok(!duplicate.data.token);
  versions.delete(token);
  assert.equal((await call("DELETE", undefined, token)).status, 428);
  const move = () => call("PATCH", { slot: second }, token, origin, stale);
  const moved = await move();
  assert.equal(moved.status, 200);
  assert.ok(moved.data.version > version);
  assert.deepEqual((await move()).data, moved.data);
  assert.deepEqual((await submit()).data, moved.data);
  assert.equal((await call("PATCH", { slot: first }, token, origin, stale)).status, 412);
  assert.equal((await call("DELETE", undefined, token, origin, stale)).status, 412);
  assert.equal((await call("DELETE", undefined, token)).status, 200);
  assert.equal((await call("DELETE", undefined, token)).status, 200);
  assert.equal((await submit()).status, 410);
  assert.equal((await call("POST", payload)).status, 201);
  const db = openDatabase();
  try {
    const age = db.prepare("UPDATE bookings SET slot = ? WHERE slot = ? AND status = 'active'");
    const started = new Date(Date.now() - 60_000).toISOString();
    age.run(started, first);
    assert.equal((await call("POST", payload)).status, 409);
    age.run(new Date(Date.now() - 16 * 60_000).toISOString(), started);
    assert.equal((await call("POST", payload)).status, 201);
  } finally { db.close(); }
});

test("outbox failure rolls back create, reschedule, cancellation, quotas and receipts", async t => {
  enableTestQueue();
  t.mock.method(console, "error", () => {});
  const db = openDatabase();
  t.after(() => { db.close(); process.env.K3FLOW_NOTIFICATIONS = "0"; });
  const [first, second] = (await call("GET")).data.slots.slice(-3);
  const { data: { token } } = await call("POST", { name: "Jan", phone: "555000555", slot: first });
  assert.ok(token);
  const snapshot = () => ["bookings", "notifications", "booking_requests", "booking_sms_links", "booking_limits"]
    .map(table => db.prepare("SELECT * FROM " + table + " ORDER BY rowid").all());
  const before = snapshot();
  db.exec(`CREATE TRIGGER broken_queue BEFORE INSERT ON notifications WHEN NEW.channel = 'team'
    BEGIN SELECT RAISE(ABORT, 'queue offline'); END;`);
  const submit = () => call("POST", { name: "Ewa", phone: "555000556", slot: second },
    null, origin, { "idempotency-key": "b".repeat(64) });
  assert.equal((await call("PATCH", { slot: second }, token)).status, 503);
  assert.deepEqual(snapshot(), before);
  assert.equal((await call("DELETE", undefined, token)).status, 503);
  assert.deepEqual(snapshot(), before);
  assert.equal((await submit()).status, 503);
  assert.deepEqual(snapshot(), before);
  db.exec("DROP TRIGGER broken_queue");
  assert.equal((await submit()).status, 201);
});

test("independent SQLite connections race for slots, phone, replay and edits", { timeout: 30000 }, async t => {
  const path = join(dir, "race.sqlite");
  enableTestQueue();
  const workers = Array.from({ length: 12 }, () => new Worker(new URL("./rozmowy-handler.mjs", import.meta.url), {
    workerData: { testPath: path }, execArgv: ["--experimental-strip-types", "--no-warnings"],
  }));
  process.env.K3FLOW_NOTIFICATIONS = "0";
  t.after(async () => {
    await Promise.all(workers.map(worker => worker.terminate()));
    if (existsSync(path)) unlinkSync(path);
  });
  await Promise.all(workers.map(worker => once(worker, "message")));
  const batch = fn => Promise.all(workers.map(async (worker, i) => {
    const pending = once(worker, "message");
    worker.postMessage(fn(i));
    return (await pending)[0];
  }));
  const winner = (results, status, conflict) => {
    assert.deepEqual(results.map(r => r.status).sort(), [status, ...Array(workers.length - 1).fill(conflict)].sort());
    return results.find(r => r.status === status).data;
  };
  const slots = officeSlots(Date.now()).slice(-48);
  const post = (phone, slot, headers) => ({ method: "POST", body: { name: "Jan", phone, slot }, headers });
  const auth = result => ({ authorization: "Bearer " + result.token, "if-match": `"${result.version}"` });
  const rounds = 8;
  const bookings = [];
  for (let round = 0; round < rounds; round++) {
    bookings.push(winner(await batch(i => post(String(555100000 + round * 100 + i), slots[round])), 201, 409));
  }
  const phoneRace = await batch(i => post(i % 2 ? "555 000 777" : "+48555000777", i % 2 ? null : slots[8 + i]));
  winner(phoneRace, 201, 409);
  assert.ok(phoneRace.filter(r => r.status === 409).every(r => r.data.code === "active_phone" && !r.data.token));
  const retries = await batch(() => post("555000888", slots[20], { "idempotency-key": "c".repeat(64) }));
  const saved = winner(retries, 201, 200);
  assert.ok(retries.every(r => r.data.token === saved.token && r.data.version === saved.version));
  const edits = await batch(i => ({ method: "PATCH", headers: auth(saved), body: { slot: slots[21 + i] } }));
  const edited = winner(edits, 200, 412);
  const mixed = await batch(i => i === 0 ? { method: "DELETE", headers: auth(edited) } :
    { method: "PATCH", headers: auth(edited), body: { slot: slots[33 + i] } });
  const cancelled = mixed[0].status === 200;
  winner(mixed, 200, cancelled ? 410 : 412);
  // Two reschedules compete with ten fresh bookings. A losing edit keeps its old slot.
  const contest = await batch(i => i < 2 ?
    { method: "PATCH", headers: auth(bookings[i]), body: { slot: slots[47] } } :
    post(String(555200000 + i), slots[47]));
  const newBooking = contest.some(r => r.status === 201);
  winner(contest, newBooking ? 201 : 200, 409);
  const db = new DatabaseSync(path);
  try {
    assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    for (const table of ["bookings", "booking_requests"]) {
      assert.equal(db.prepare("SELECT COUNT(*) AS n FROM " + table).get().n, rounds + 2 + Number(newBooking));
    }
    for (let i = 0; i < 2; i++) {
      const retained = db.prepare("SELECT 1 FROM bookings WHERE slot = ?").get(slots[i]);
      assert.equal(!!retained, contest[i].status === 409);
    }
    const last = db.prepare("SELECT id, status FROM bookings WHERE phone = '+48555000888'").get();
    assert.equal(last.status, cancelled ? "cancelled" : "active");
    const jobs = db.prepare("SELECT event FROM notifications WHERE booking_id = ? ORDER BY event").all(last.id);
    assert.deepEqual(jobs.map(j => j.event), cancelled ? ["cancelled", "cancelled"] : ["changed", "changed", "reminder"]);
  } finally { db.close(); }
});
