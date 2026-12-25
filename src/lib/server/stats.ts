import "server-only";
import type { Stats } from "@/lib/admin";
import { db } from "./db";

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;
const MAX_WEEKS = 26;

/** Monday 00:00 UTC of the week containing `date`. */
function weekStart(date: Date): number {
  const day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return day - ((date.getUTCDay() + 6) % 7) * DAY;
}

export async function waitlistStats(now = new Date()): Promise<Stats> {
  const client = db();
  const entries = client.waitlistEntry;
  const since = (ms: number) => new Date(now.getTime() - ms);
  const currentWeek = weekStart(now);
  const earliest = new Date(currentWeek - (MAX_WEEKS - 1) * WEEK);

  const [total, last7Days, previous7Days, byWeek, byCountry, recent] = await Promise.all([
    entries.count(),
    entries.count({ where: { createdAt: { gte: since(WEEK) } } }),
    entries.count({ where: { createdAt: { gte: since(2 * WEEK), lt: since(WEEK) } } }),
    client.$queryRaw<{ week: string; count: number }[]>`
      SELECT to_char(date_trunc('week', created_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS week,
             count(*)::int AS count
      FROM waitlist_entries
      WHERE created_at >= ${earliest}
      GROUP BY 1 ORDER BY 1`,
    entries.groupBy({ by: ["country"], _count: { _all: true } }),
    entries.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { email: true, country: true, createdAt: true },
    }),
  ]);

  // Every week from the first signup to this one, including empty ones.
  const counts = new Map(byWeek.map((row) => [row.week, row.count]));
  const weekly: Stats["weekly"] = [];
  if (byWeek.length) {
    for (let week = Date.parse(byWeek[0].week); week <= currentWeek; week += WEEK) {
      const key = new Date(week).toISOString().slice(0, 10);
      weekly.push({ weekStart: key, count: counts.get(key) ?? 0 });
    }
  }

  return {
    total,
    last7Days,
    previous7Days,
    weekly,
    countries: byCountry
      .flatMap(({ country, _count }) => (country ? [{ country, count: _count._all }] : []))
      .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country)),
    unknownCountry: byCountry.find((row) => row.country === null)?._count._all ?? 0,
    recent: recent.map(({ email, country, createdAt }) => ({ email, country, joinedAt: createdAt.toISOString() })),
  };
}
