import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// The Prisma CLI doesn't read Next's env files by itself. Real environment variables win.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // MIGRATE_URL is for hosts whose app connection can't run migrations, such as a
  // transaction pooler. Not env(): `prisma generate` must work without a database.
  datasource: { url: process.env.MIGRATE_URL || process.env.DATABASE_URL || "" },
});
