import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

type Channel = "sms" | "email" | "team";
type Change = "created" | "changed" | "cancelled";
type Job = {
  id: string;
  booking_id: number;
  channel: Channel;
  event: Change | "reminder";
  attempts: number;
  secret: string | null;
};
type Contact = { slot: string | null; phone: string; email: string };
const hour = 3_600_000;
const caller = "+48 518 094 521";

export function authorized(request: Request, role: "admin" | "cron") {
  const { K3FLOW_ADMIN_TOKEN: admin, K3FLOW_CRON_TOKEN: cron } = process.env;
  const key = role === "admin" ? admin : cron;
  if (!key || key.length < 32 || admin === cron) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + key);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

function enabled() {
  const { K3FLOW_NOTIFICATIONS, K3FLOW_CRON_TOKEN: cron, K3FLOW_ADMIN_TOKEN, K3FLOW_QUEUE_KEY } = process.env;
  return K3FLOW_NOTIFICATIONS === "1" && !!cron && cron.length >= 32 && cron !== K3FLOW_ADMIN_TOKEN &&
    /^[a-f0-9]{64}$/i.test(K3FLOW_QUEUE_KEY ?? "");
}

export function smsConfigured() {
  return enabled() && !!process.env.SMSAPI_TOKEN && !!process.env.SMSAPI_FROM;
}

function mailConfigured() {
  return !!process.env.K3FLOW_SMTP_USER && !!process.env.K3FLOW_SMTP_PASSWORD;
}

// Link do zarządzania jest poufny. Do czasu wysyłki przechowujemy tylko szyfrogram.
function seal(token: string, id: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(process.env.K3FLOW_QUEUE_KEY!, "hex"), iv);
  cipher.setAAD(Buffer.from(id));
  const data = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

function unseal(secret: string, id: string) {
  const buf = Buffer.from(secret, "base64");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(process.env.K3FLOW_QUEUE_KEY!, "hex"), buf.subarray(0, 12));
  decipher.setAAD(Buffer.from(id));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString("utf8");
}

export function initQueue(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY, booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      channel TEXT NOT NULL, event TEXT NOT NULL, secret TEXT, due INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS notifications_due ON notifications(failed, due);
    CREATE INDEX IF NOT EXISTS notifications_booking ON notifications(booking_id);
  `);
}

// Wywoływane wewnątrz tej samej transakcji co zmiana rezerwacji.
export function queueNotifications(db: DatabaseSync, bookingId: number, token: string, slot: string | null, event: Change) {
  initQueue(db);
  db.prepare("DELETE FROM notifications WHERE booking_id = ?").run(bookingId);
  if (!enabled()) return;
  const now = Date.now();
  function add(channel: Channel, kind: Job["event"], due: number, credential = token) {
    const id = randomBytes(16).toString("hex");
    const secret = channel === "team" || kind === "cancelled" ? null : seal(credential, id);
    db.prepare(`INSERT INTO notifications(id, booking_id, channel, event, secret, due)
                VALUES (?, ?, ?, ?, ?, ?)`).run(id, bookingId, channel, kind, secret, due);
  }
  if (smsConfigured()) {
    // The SMS and its reminder share one random code. Keep prior messages
    // usable after a reschedule, even if the new SMS has not yet arrived.
    let code = token;
    if (event !== "cancelled" && token.length !== 22) {
      code = randomBytes(16).toString("base64url");
      db.prepare("INSERT INTO booking_sms_links(code_hash, booking_id) VALUES(?, ?)")
        .run(createHash("sha256").update(code).digest("hex"), bookingId);
    }
    add("sms", event, now, code);
    if (slot && event !== "cancelled" && Date.parse(slot) - hour > now) {
      add("sms", "reminder", Date.parse(slot) - hour, code);
    }
  }
  if (mailConfigured()) {
    add("team", event, now);
    if (db.prepare("SELECT id FROM bookings WHERE id = ? AND email <> ''").get(bookingId)) add("email", event, now);
  }
}

const zone = "Europe/Warsaw";
const date = new Intl.DateTimeFormat("pl-PL", { timeZone: zone, day: "numeric", month: "long" });
const smsDate = new Intl.DateTimeFormat("pl-PL", { timeZone: zone, day: "2-digit", month: "2-digit" });
const time = new Intl.DateTimeFormat("pl-PL", { timeZone: zone, hour: "2-digit", minute: "2-digit" });

// Use natural wording from the basic GSM alphabet for messages with a link.
// Cancellations have no link and fit in a single Unicode segment.
function smsText(event: Job["event"], slot: string | null, link: string) {
  if (!slot) return event === "cancelled"
    ? "K3Flow\nProśba o telefon została wycofana."
    : `K3Flow\nOddzwonimy w dni robocze (9:00-17:00) z numeru ${caller}.\nRezygnacja\n${link}`;
  const instant = Date.parse(slot);
  const when = `${smsDate.format(instant)} o ${time.format(instant)}`;
  if (event === "cancelled") return `K3Flow\nRozmowa zaplanowana na ${when} została odwołana.`;
  const heading = event === "changed" ? "K3Flow - nowy termin" :
    event === "reminder" ? "K3Flow - przypomnienie" : "K3Flow";
  return `${heading}\nZadzwonimy ${when} z numeru ${caller}.\nZmiana terminu lub anulowanie\n${link}`;
}

async function deliver(job: Job, contact: Contact) {
  const { slot, phone, email } = contact;
  const { event, channel, id, secret } = job;
  const when = slot ? `${date.format(Date.parse(slot))} o ${time.format(Date.parse(slot))}` : "Prośba o telefon";
  const title = event === "cancelled" ? (slot ? "Rozmowa odwołana" : "Prośba o telefon wycofana") :
    event === "changed" ? "Nowy termin rozmowy" : event === "reminder" ? "Przypomnienie o rozmowie" :
    slot ? "Rozmowa umówiona" : "Prośba o telefon";
  const domain = new URL(process.env.K3FLOW_ORIGIN || "https://k3flow.pl");
  if (domain.protocol !== "https:") return false;
  const credential = secret ? unseal(secret, id) : "";
  // Previously queued items may still carry the original long credential.
  const link = channel === "sms" && credential.length === 22 ? `${domain.origin}/r/${credential}` :
    credential ? `${domain.origin}/rozmowa#rezerwacja=${credential}` : "";
  const note = event === "cancelled" ? (slot ? `Rozmowa zaplanowana na ${when} została odwołana.` : "Prośba o telefon została wycofana.") :
    slot ? `Zadzwonimy ${when} z numeru ${caller}. Rozmowa potrwa około 15 minut.` :
      `Oddzwonimy w dni robocze między 9:00 a 17:00. Nasz numer to ${caller}.`;
  const action = slot ? "Zmień termin lub odwołaj rozmowę" : "Wycofaj prośbę o telefon";
  const details = link ? `\n\n${action}\n${link}` : "";
  if (channel === "sms") {
    if (!smsConfigured() || !/^\+48\d{9}$/.test(phone)) return false;
    const message = smsText(event, slot, link);
    const response = await fetch("https://api.smsapi.pl/sms.do", {
      method: "POST", signal: AbortSignal.timeout(6000), redirect: "error", cache: "no-store",
      headers: { Authorization: "Bearer " + process.env.SMSAPI_TOKEN },
      body: new URLSearchParams({ to: phone.slice(1), from: process.env.SMSAPI_FROM!, message,
        format: "json", encoding: "utf-8", idx: id, check_idx: "1" }),
    });
    const result = await response.json();
    // SMSAPI zwraca 53 przy powtórzeniu tego samego identyfikatora po utracie odpowiedzi.
    if (Number(result.error) === 53 && response.status < 500) return true;
    const entry = result.list?.[0];
    return response.ok && !result.error && result.count === 1 && !!entry?.id &&
      !entry.error && ["QUEUE", "SENT", "DELIVERED"].includes(entry.status);
  }
  const team = channel === "team";
  const to = team ? process.env.K3FLOW_INBOX || "kontakt@k3flow.pl" : email;
  if (!mailConfigured() || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(to)) return false;
  const { createTransport } = await import("nodemailer");
  const mailer = createTransport({
    host: process.env.K3FLOW_SMTP_HOST || "smtp.mail.ovh.net",
    port: 465,
    secure: true,
    auth: { user: process.env.K3FLOW_SMTP_USER, pass: process.env.K3FLOW_SMTP_PASSWORD },
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  const result = await mailer.sendMail({
    from: { name: "K3Flow", address: process.env.K3FLOW_SMTP_USER! },
    to: { name: "", address: to },
    messageId: `<${id}@k3flow.pl>`,
    subject: "K3Flow · " + title,
    text: team ? `Zgłoszenie #${job.booking_id}\n${when}\n${domain.origin}/rozmowy-zespol` : note + details,
    ...(!team && link && { html: `<p>${note}</p><p><a href="${link}">${action}</a></p>` }),
  });
  return result.accepted.length === 1;
}

export async function processNotifications(db: DatabaseSync) {
  if (!enabled()) return { enabled: false };
  initQueue(db);
  const stats = { enabled: true, accepted: 0, retry: 0, failed: 0, expired: 0, superseded: 0 };
  const start = Date.now();
  // Atomowa dzierżawa, bez blokowania bazy na czas połączenia z dostawcą.
  const claim = db.prepare(`UPDATE notifications SET due = ?, attempts = attempts + 1
    WHERE id = (SELECT id FROM notifications WHERE failed = 0 AND due <= ? AND (channel = 'sms') = ?
                ORDER BY due, rowid LIMIT 1)
    RETURNING *`);
  const lookup = db.prepare(`SELECT b.slot,
      CASE WHEN n.channel = 'sms' THEN b.phone END AS phone,
      CASE WHEN n.channel = 'email' THEN b.email END AS email
    FROM bookings b
    JOIN notifications n ON n.booking_id = b.id WHERE n.id = ? AND n.attempts = ?`);
  const discardOverlap = db.prepare(`DELETE FROM notifications AS reminder
    WHERE reminder.event = 'reminder' AND reminder.failed = 0 AND reminder.attempts = 0 AND reminder.due <= ?
    AND EXISTS (SELECT 1 FROM notifications AS n WHERE n.booking_id = reminder.booking_id
      AND n.channel = 'sms' AND n.event IN ('created','changed') AND n.failed = 0)`);
  // Po wygaśnięciu dzierżawy spóźniona odpowiedź nie może zmienić nowszej próby.
  const remove = db.prepare("DELETE FROM notifications WHERE id = ? AND attempts = ?");
  const fail = db.prepare("UPDATE notifications SET failed = 1, secret = NULL WHERE id = ? AND attempts = ?");
  const retry = db.prepare("UPDATE notifications SET due = ? WHERE id = ? AND attempts = ?");
  async function processOne(job: Job) {
    const contact = lookup.get(job.id, job.attempts) as Contact | undefined;
    if (!contact || (job.channel !== "team" && job.event !== "cancelled" && contact.slot && Date.parse(contact.slot) <= Date.now())) {
      return remove.run(job.id, job.attempts).changes ? "expired" : "superseded";
    }
    // Wygasła dzierżawa po piątej, przerwanej próbie nie uprawnia do szóstej wysyłki.
    if (job.attempts <= 5 && await deliver(job, contact).catch(() => false)) {
      return remove.run(job.id, job.attempts).changes ? "accepted" : "superseded";
    }
    if (job.attempts >= 5) return fail.run(job.id, job.attempts).changes ? "failed" : "superseded";
    const due = Date.now() + 60000 * 2 ** (job.attempts - 1);
    return retry.run(due, job.id, job.attempts).changes ? "retry" : "superseded";
  }
  // Po przerwie w pracy harmonogramu pojedyncze potwierdzenie wystarczy za oba SMS-y.
  stats.expired += Number(discardOverlap.run(start).changes);
  // Powolny serwer SMTP nie zatrzymuje przypomnień SMS. Wspólny limit na wywołanie.
  let remaining = 12;
  async function drain(sms: number) {
    while (remaining > 0 && Date.now() - start < 20000) {
      const now = Date.now();
      const job = claim.get(now + 60000, now, sms) as Job | undefined;
      if (!job) break;
      remaining--;
      const outcome = await processOne(job);
      stats[outcome]++;
    }
  }
  // Obie ścieżki muszą zakończyć pracę przed zamknięciem połączenia z bazą.
  const results = await Promise.allSettled([drain(1), drain(0)]);
  for (const result of results) if (result.status === "rejected") throw result.reason;
  return stats;
}
