import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { attachDatabasePool } from "@vercel/functions";
import * as schema from "./schema";

// Pooled connection (PgBouncer, -pooler host) for normal app query traffic.
// Migrations use DATABASE_URL_UNPOOLED directly via drizzle-kit, not this pool.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Lets Vercel Fluid Compute reuse this pool across invocations on the same
// instance instead of leaking a new one per request.
attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
