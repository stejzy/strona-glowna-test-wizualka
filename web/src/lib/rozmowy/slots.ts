const day = 86_400_000;
const hour = 3_600_000;
const timeZone = "Europe/Warsaw";
const warsawDate = new Intl.DateTimeFormat("en", { timeZone, calendar: "iso8601" });
const warsawHour = new Intl.DateTimeFormat("en", { timeZone, hour: "2-digit", hourCycle: "h23" });

// Ustawa o dniach wolnych od pracy, Dz.U. 2025 poz. 296.
const holidays = new Set(["01-01", "01-06", "05-01", "05-03", "08-15", "11-01", "11-11", "12-24", "12-25", "12-26"]);

// Gregorian computus (Meeus/Jones/Butcher). Easter Monday and Corpus Christi
// are the only movable holidays which can fall on a scheduled weekday.
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1);
}

function schedule(now: number, exclusions: string) {
  // Don't parse a locale-specific formatted date: Node builds with limited
  // ICU data can fall back to a different separator or month/day order.
  const parts = warsawDate.formatToParts(now);
  const part = (field: "day" | "month" | "year") => Number(parts.find(p => p.type === field)?.value);
  const start = Date.UTC(part("year"), part("month") - 1, part("day"));
  const blocked = new Set(exclusions.split(",").map(date => date.trim()));
  const slots: string[] = [];
  for (let i = 0; i < 14; i++) {
    const midnight = start + i * day;
    const date = new Date(midnight);
    const key = date.toISOString().slice(0, 10);
    if (date.getUTCDay() % 6 === 0 || holidays.has(key.slice(5)) || blocked.has(key)) continue;
    const sinceEaster = (midnight - easter(date.getUTCFullYear())) / day;
    if (sinceEaster === 1 || sinceEaster === 60) continue;

    // Sample at noon on each day, so a weekend DST switch shifts the UTC offset.
    const offset = Number(warsawHour.format(midnight + 12 * hour)) - 12;
    for (let h = 9; h < 17; h += 0.5) {
      const time = midnight + (h - offset) * hour;
      slots.push(new Date(time).toISOString());
    }
  }
  return slots;
}

// Keep just the current day's office hours in memory. Occupied slots still
// come from the transaction's SQLite snapshot, never this cache.
let calendar: { date: string; exclusions: string; slots: string[] } | undefined;

/** Slots are canonical UTC timestamps; day boundaries and office hours are Polish. */
export function officeSlots(now: number) {
  const date = warsawDate.format(now);
  const exclusions = process.env.K3FLOW_BLOCKED_DATES ?? "";
  if (!calendar || calendar.date !== date || calendar.exclusions !== exclusions) {
    calendar = { date, exclusions, slots: schedule(now, exclusions) };
  }
  const earliest = new Date(now + hour / 2).toISOString();
  return calendar.slots.filter(slot => slot >= earliest);
}
