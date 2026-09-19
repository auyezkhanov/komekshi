import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // Migrations need a direct (non-pooled) connection — pooled connections
    // don't support the session-level operations drizzle-kit issues.
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
});
