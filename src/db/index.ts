import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

const pool = new Pool({
	connectionString:
		process.env.DATABASE_URL ??
		"postgresql://user:password@localhost:5432/unsaid",
	max: 5,
	idleTimeoutMillis: 30_000,
});

pool.on("error", (error) => {
	console.error("Postgres pool error:", error.message);
});

export const db = drizzle(pool, { schema });
