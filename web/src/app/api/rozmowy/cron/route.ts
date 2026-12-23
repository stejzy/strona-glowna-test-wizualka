import { authorized, processNotifications } from "@/lib/notifications";
import { openDatabase } from "@/lib/rozmowy/db";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!authorized(request, "cron")) return Response.json({ error: "Brak dostępu." }, { status: 401, headers });
  try {
    const db = openDatabase();
    try {
      return Response.json(await processNotifications(db), { headers });
    } finally {
      db.close();
    }
  } catch {
    return Response.json({ error: "Nie udało się sprawdzić powiadomień. Spróbuj ponownie." }, { status: 503, headers });
  }
}
