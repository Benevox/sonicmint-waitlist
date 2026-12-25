import "server-only";
import { createHmac } from "node:crypto";
import { db, isConfigured } from "./db";

export const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (status: number, message: string) => reply({ message }, status);

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}

/** Trimmed and lower-cased, or null if it isn't a usable address. */
export function parseEmail(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

// Only trust the header the current host sets itself. A visitor can send any other.
const onCloudflare = () => globalThis.navigator?.userAgent === "Cloudflare-Workers";

const visitorIp = (request: Request) =>
  (onCloudflare()
    ? request.headers.get("cf-connecting-ip")
    : (request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim())) ?? "local";

export const visitorCountry = (request: Request) =>
  request.headers.get(onCloudflare() ? "cf-ipcountry" : "x-vercel-ip-country");

/**
 * Five requests a minute for each visitor on each route. Returns the response to send
 * when the request should not go ahead.
 */
export async function guard(request: Request, route: string): Promise<Response | null> {
  if (!isConfigured()) return fail(503, "The database isn't set up yet.");

  const ip = visitorIp(request);
  // Stored as a keyed hash, so the table never holds an address.
  const visitor = createHmac("sha256", process.env.JWT_SECRET!).update(ip).digest("hex");

  const key = `${route}:${visitor}`;
  await db().rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  // One statement, so requests arriving together are each counted.
  const [{ hits }] = await db().$queryRaw<{ hits: number }[]>`
    INSERT INTO rate_limits AS r (key, hits, reset_at)
    VALUES (${key}, 1, now() + interval '60 seconds')
    ON CONFLICT (key) DO UPDATE SET hits = r.hits + 1
    RETURNING hits`;
  return hits <= 5 ? null : fail(429, "Too many attempts. Wait a minute and try again.");
}
