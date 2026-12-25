import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * On Cloudflare a hosted database is reached through Hyperdrive: Workers can't accept a
 * certificate from a private authority, such as Supabase's, on their own.
 */
function hyperdrive(): string | undefined {
  if (globalThis.navigator?.userAgent !== "Cloudflare-Workers") return undefined;
  const env = getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } };
  return env.HYPERDRIVE?.connectionString;
}

const databaseUrl = () => hyperdrive() ?? process.env.DATABASE_URL;

export const isConfigured = () => Boolean(databaseUrl() && (process.env.JWT_SECRET ?? "").length >= 32);

/**
 * Workers can't share a connection between requests, so make a client for each
 * piece of work and don't keep it.
 */
export function db() {
  const url = databaseUrl()!;
  // Neither needs TLS from here: Hyperdrive makes its own connection to the database.
  const local = Boolean(hyperdrive()) || ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
  const ca = process.env.DATABASE_CA;
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url,
      // Hosted connections are encrypted. The server's certificate is only checked
      // when DATABASE_CA holds the certificate authority that signed it.
      ssl: local ? undefined : ca ? { ca } : { rejectUnauthorized: false },
      // Close each connection after one query.
      maxUses: 1,
      max: 5,
      connectionTimeoutMillis: 5000,
    }),
  });
}
