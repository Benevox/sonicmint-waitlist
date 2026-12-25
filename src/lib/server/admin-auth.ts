import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";

/** `setup` may only create an account; `admin` may only read. */
type Purpose = "setup" | "admin";

const MINUTES: Record<Purpose, number> = { setup: 15, admin: 12 * 60 };

const sha256 = (value: string) => createHash("sha256").update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));
const signature = (data: string) => createHmac("sha256", process.env.JWT_SECRET!).update(data).digest("base64url");

export function createToken(purpose: Purpose) {
  const data = `${purpose}.${Date.now() + MINUTES[purpose] * 60_000}`;
  return `${data}.${signature(data)}`;
}

export function hasToken(request: Request, purpose: Purpose) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const [kind, expires, signed] = token?.split(".") ?? [];
  if (kind !== purpose || !expires || !signed) return false;
  return same(signed, signature(`${kind}.${expires}`)) && Number(expires) > Date.now();
}

/** An unset or short master code turns account creation off. */
export function isMasterCode(value: unknown) {
  const code = process.env.WAITLIST_MASTER_CODE ?? "";
  return code.length >= 12 && typeof value === "string" && same(value, code);
}

/** False if that email already has an account. */
export async function createAdmin(email: string, password: string) {
  const { count } = await db().waitlistAdmin.createMany({
    data: [{ email, passwordHash: await hashPassword(password) }],
    skipDuplicates: true,
  });
  return count === 1;
}

// Checked when no account matches, so both failures take the same time.
let decoy: Promise<string> | undefined;

/** A login token for the right email and password, otherwise null. */
export async function login(email: string, password: string) {
  const admin = await db().waitlistAdmin.findUnique({ where: { email } });
  const stored = admin?.passwordHash ?? (await (decoy ??= hashPassword("no such account")));
  const matches = await verifyPassword(password, stored);
  return admin && matches ? createToken("admin") : null;
}
