// node --experimental-strip-types --test src/lib/notifications/notifications.test.mjs
import assert from "node:assert/strict";
import { mkdtempSync, rmdirSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { authorized, processNotifications, queueNotifications, smsConfigured } from "./index.ts";

test("admin, SMS, e-mail, przełożenie, przypomnienie i odwołanie bez połączeń z siecią", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const sms = [];
  t.mock.method(globalThis, "fetch", async (_url, req) => {
    sms.push(req.body);
    return Response.json({ count: 1, list: [{ id: "fake", status: "QUEUE" }] });
  });
  const stub = `export const mail = [];
    export function createTransport() {
      return {sendMail: async data => {mail.push(data); return {accepted: [data.to.address]}}};
    }`;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "nodemailer") return { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(stub) };
      return next(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const { mail } = await import("nodemailer");
  assert.ok(Array.isArray(mail));
  const request = new Request("https://k3flow.pl", { headers: { authorization: "Bearer " + "x".repeat(32) } });
  Object.assign(process.env, {
    K3FLOW_ORIGIN: "https://k3flow.pl", K3FLOW_NOTIFICATIONS: "0", K3FLOW_QUEUE_KEY: "ab".repeat(32),
    K3FLOW_ADMIN_TOKEN: "x".repeat(32), K3FLOW_CRON_TOKEN: "y".repeat(32),
    K3FLOW_SMTP_USER: "local@example.org", K3FLOW_SMTP_PASSWORD: "test",
    K3FLOW_INBOX: "team@example.org", SMSAPI_TOKEN: "test", SMSAPI_FROM: "test",
  });
  assert.ok(authorized(request, "admin"));
  assert.ok(!authorized(request, "cron"));
  assert.ok(!smsConfigured());
  db.exec("CREATE TABLE bookings(id INTEGER PRIMARY KEY, slot TEXT, phone TEXT, email TEXT, name TEXT, topic TEXT)");
  db.exec("CREATE TABLE booking_sms_links(code_hash TEXT PRIMARY KEY, booking_id INTEGER)");
  const slot = new Date(Date.now() + 7200000).toISOString();
  db.prepare("INSERT INTO bookings VALUES(1, ?, '+48555000111', 'test@example.org', 'Jan', 'WWW')").run(slot);
  const count = () => db.prepare("SELECT COUNT(*) AS n FROM notifications").get().n;
  const token = "secret-booking-id";
  queueNotifications(db, 1, token, slot, "created");
  assert.equal(count(), 0);
  process.env.K3FLOW_NOTIFICATIONS = "1";
  assert.ok(smsConfigured());
  queueNotifications(db, 1, token, slot, "created");
  assert.equal(count(), 4);
  assert.ok(!JSON.stringify(db.prepare("SELECT * FROM notifications").all()).includes(token));
  const [a, b] = await Promise.all([processNotifications(db), processNotifications(db)]);
  assert.equal(a.accepted + b.accepted, 3);
  assert.equal(count(), 1);
  assert.equal(sms.length, 1);
  assert.match(sms[0].get("message"), /https:\/\/k3flow\.pl\/r\/[A-Za-z0-9_-]{22}$/);
  assert.ok(!sms[0].get("message").includes(token));
  assert.equal(mail.length, 2);
  const team = mail.find(m => m.to.address === "team@example.org");
  assert.match(team.text, /^Zgłoszenie #1\n[^\n]+\nhttps:\/\/k3flow\.pl\/rozmowy-zespol$/);
  assert.doesNotMatch(JSON.stringify(team), /secret-booking-id|Jan|WWW|555000111|test@example.org/);
  const confirmation = mail.find(m => m.to.address === "test@example.org");
  assert.ok(confirmation.text.includes(token));
  assert.match(confirmation.html, /<a href="https:\/\/k3flow\.pl\/rozmowa#rezerwacja=secret-booking-id">Zmień termin lub odwołaj rozmowę<\/a>/);
  const later = new Date(Date.now() + 10800000).toISOString();
  db.prepare("UPDATE bookings SET slot = ?").run(later);
  queueNotifications(db, 1, token, later, "changed");
  assert.equal(count(), 4);
  await processNotifications(db);
  assert.match(sms[1].get("message"), /nowy termin/);
  db.exec("UPDATE notifications SET due = 0");
  await processNotifications(db);
  assert.match(sms[2].get("message"), /przypomnienie/);
  assert.equal(sms[1].get("message").split("\n").at(-1), sms[2].get("message").split("\n").at(-1));
  queueNotifications(db, 1, token, later, "cancelled");
  await processNotifications(db);
  assert.ok(!sms[3].get("message").includes(token));
  const cancellation = mail.find(m => m.to.address === "test@example.org" && m.subject.includes("odwołana"));
  assert.ok(!cancellation.text.includes(token));
  assert.equal(cancellation.html, undefined);
  assert.equal(count(), 0);

  // Simulate a second worker reclaiming the job before the first response arrives.
  queueNotifications(db, 1, token, null, "created");
  db.exec("DELETE FROM notifications WHERE channel <> 'sms'");
  t.mock.method(globalThis, "fetch", async () => {
    db.exec("UPDATE notifications SET attempts = attempts + 1, due = 9000000000000");
    return Response.json({ count: 1, list: [{ id: "fake", status: "QUEUE" }] });
  });
  const result = await processNotifications(db);
  assert.equal(result.accepted, 0);
  assert.equal(result.superseded, 1);
  assert.equal(db.prepare("SELECT attempts FROM notifications").get()?.attempts, 2);
});

test("SMS po przerwie, błąd wpisu, utrata odpowiedzi i limit prób", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  Object.assign(process.env, {
    K3FLOW_ORIGIN: "https://k3flow.pl", K3FLOW_NOTIFICATIONS: "1", K3FLOW_QUEUE_KEY: "ab".repeat(32),
    K3FLOW_ADMIN_TOKEN: "x".repeat(32), K3FLOW_CRON_TOKEN: "y".repeat(32),
    K3FLOW_SMTP_USER: "", K3FLOW_SMTP_PASSWORD: "", SMSAPI_TOKEN: "test", SMSAPI_FROM: "test",
  });
  const ids = [];
  t.mock.method(globalThis, "fetch", async (_url, req) => {
    ids.push(req.body.get("idx"));
    if (ids.length === 1) return Response.json({ count: 1, list: [{ id: "fake", status: "FAILED", error: 42 }] });
    if (ids.length === 2) throw new Error("Timeout");
    return Response.json({ error: 53 });
  });
  const slot = new Date(Date.now() + 7200000).toISOString();
  db.exec("CREATE TABLE bookings(id INTEGER PRIMARY KEY, slot TEXT, phone TEXT, email TEXT)");
  db.exec("CREATE TABLE booking_sms_links(code_hash TEXT PRIMARY KEY, booking_id INTEGER)");
  db.prepare("INSERT INTO bookings VALUES(1, ?, '+48555000111', '')").run(slot);
  queueNotifications(db, 1, "token", slot, "created");
  db.exec("UPDATE notifications SET due = 0");
  const first = await processNotifications(db);
  assert.equal(first.expired, 1);
  assert.equal(first.retry, 1);
  assert.equal(first.accepted, 0);
  db.exec("UPDATE notifications SET due = 0");
  assert.equal((await processNotifications(db)).retry, 1);
  db.exec("UPDATE notifications SET due = 0");
  assert.equal((await processNotifications(db)).accepted, 1);
  assert.equal(new Set(ids).size, 1);
  queueNotifications(db, 1, "token", slot, "changed");
  db.exec("UPDATE notifications SET attempts = 5 WHERE event = 'changed'");
  assert.equal((await processNotifications(db)).failed, 1);
  assert.equal(ids.length, 3);
  assert.equal(db.prepare("SELECT secret FROM notifications WHERE failed = 1").get().secret, null);
});

test("panel i harmonogram mają odrębne uprawnienia, tylko callback można zamknąć", async (t) => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "@/lib/notifications") return next(new URL("./index.ts", import.meta.url).href, context);
      if (specifier === "@/lib/rozmowy/db") return next(new URL("../rozmowy/db.ts", import.meta.url).href, context);
      return next(specifier, context);
    },
  });
  t.after(() => hooks.deregister());
  const admin = await import("../../app/api/rozmowy/admin/route.ts");
  const cron = await import("../../app/api/rozmowy/cron/route.ts");
  const { openDatabase } = await import("../rozmowy/db.ts");
  const dir = mkdtempSync(join(tmpdir(), "k3flow-inbox-"));
  const path = join(dir, "inbox.sqlite");
  Object.assign(process.env, {
    K3FLOW_DB_PATH: path, K3FLOW_NOTIFICATIONS: "0",
    K3FLOW_ADMIN_TOKEN: "a".repeat(32), K3FLOW_CRON_TOKEN: "c".repeat(32),
  });
  const db = openDatabase();
  t.after(() => { unlinkSync(path); rmdirSync(dir); });
  db.exec(`INSERT INTO bookings VALUES
    (1, 0, 0, 'active', NULL, '', '+48555000111', '', '', 'A', 'private'),
    (2, 0, 0, 'active', '2030-01-03T11:00:00Z', 'Jan', '+48555000112', '', '', 'B', 'private2')`);
  db.close();
  const req = (key, method = "GET", id) => new Request("https://k3flow.pl/api/rozmowy/" + (method === "POST" ? "cron" : "admin"), {
    method, headers: { authorization: "Bearer " + key.repeat(32) },
    body: id ? JSON.stringify({ id, status: "completed" }) : undefined,
  });
  assert.equal(admin.GET(req("c")).status, 401);
  assert.equal((await cron.POST(req("a", "POST"))).status, 401);
  assert.equal((await (await cron.POST(req("c", "POST"))).json()).enabled, false);
  assert.equal((await admin.PATCH(req("a", "PATCH", 2))).status, 409);
  assert.equal((await admin.PATCH(req("a", "PATCH", 1))).status, 200);
  assert.equal((await admin.PATCH(req("a", "PATCH", 1))).status, 409);
  const { bookings } = await admin.GET(req("a")).json();
  assert.deepEqual(bookings.map(b => b.status), ["active", "completed"]);
  assert.ok(!JSON.stringify(bookings).includes("private"));
  process.env.K3FLOW_DB_PATH = join(path, "invalid.sqlite");
  const unavailable = await cron.POST(req("c", "POST"));
  assert.equal(unavailable.status, 503);
  assert.ok(!(await unavailable.text()).includes(path));
});
