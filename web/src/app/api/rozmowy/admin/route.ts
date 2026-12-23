import { authorized, initQueue } from "@/lib/notifications";
import { openDatabase, transaction } from "@/lib/rozmowy/db";

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function GET(request: Request) {
  if (!authorized(request, "admin")) return reply({ error: "Brak dostępu." }, 401);
  const before = new URL(request.url).searchParams.get("before");
  const cursor = before === null ? Number.MAX_SAFE_INTEGER : Number(before);
  if (!Number.isSafeInteger(cursor) || cursor <= 0) return reply({ error: "Sprawdź numer zgłoszenia." }, 400);
  const db = openDatabase();
  try {
    initQueue(db);
    return transaction(db, "read", () => {
      const bookings = db.prepare(`
        SELECT id, created_at, updated_at, status, slot, name, phone, email, topic, variant
        FROM bookings WHERE id < ? ORDER BY id DESC LIMIT 100
      `).all(cursor);
      const failures = db.prepare(`
        SELECT booking_id, channel, event FROM notifications WHERE failed = 1 ORDER BY due DESC LIMIT 100
      `).all();
      return reply({ bookings, failures });
    });
  } finally {
    db.close();
  }
}

export async function PATCH(request: Request) {
  if (!authorized(request, "admin")) return reply({ error: "Brak dostępu." }, 401);
  const data = await request.json().catch(() => null);
  if (!Number.isSafeInteger(data?.id) || data.id <= 0 || data.status !== "completed") {
    return reply({ error: "Wybierz zgłoszenie, które chcesz zakończyć." }, 400);
  }
  const db = openDatabase();
  try {
    initQueue(db);
    return transaction(db, "write", () => {
      const updated = db.prepare(`
        UPDATE bookings SET status = 'completed', updated_at = ?
        WHERE id = ? AND slot IS NULL AND status = 'active'
      `).run(Date.now(), data.id);
      if (updated.changes) db.prepare("DELETE FROM notifications WHERE booking_id = ?").run(data.id);
      return updated.changes ? reply({ ok: true }) : reply({ error: "Nie ma już takiej prośby o telefon." }, 409);
    });
  } finally {
    db.close();
  }
}
