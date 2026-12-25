import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export const isConfigured = () => Boolean(process.env.DATABASE_URL && (process.env.JWT_SECRET ?? "").length >= 32);

function connect() {
  const url = process.env.DATABASE_URL!;
  const local = ["localhost", "127.0.0.1"].includes(new URL(url).hostname);
  const ca = process.env.DATABASE_CA;
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url,
      // Hosted connections are encrypted. The server's certificate is only checked
      // when DATABASE_CA holds the certificate authority that signed it.
      ssl: local ? undefined : ca ? { ca } : { rejectUnauthorized: false },
      max: 3,
      connectionTimeoutMillis: 5000,
    }),
  });
}

// One client per process, kept across hot reloads.
const shared = globalThis as unknown as { db?: PrismaClient };

export const db = () => (shared.db ??= connect());
