import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
	console.error("DATABASE_URL is not set.");
	process.exit(1);
}

const host = new URL(url).hostname;
const local =
	host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "";
const force = process.argv.includes("--force");

if (!local && !force) {
	console.error(
		`Refusing to roll back a non-local database (${host}). Pass --force if that is intentional.`,
	);
	process.exit(1);
}

const journal = JSON.parse(
	readFileSync(join("drizzle", "meta", "_journal.json"), "utf8"),
);

const client = new Client({ connectionString: url });

try {
	await client.connect();
	await client.query("BEGIN");

	const { rows } = await client.query(
		"SELECT id, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at DESC, id DESC LIMIT 1",
	);
	const row = rows[0];
	if (!row) {
		throw new Error("Nothing to roll back.");
	}

	const entry = journal.entries.find(
		(item) => Number(item.when) === Number(row.created_at),
	);
	if (!entry) {
		throw new Error(`No journal entry matches migration ${row.id}.`);
	}

	const downPath = join("drizzle", `${entry.tag}.down.sql`);
	let downSql;
	try {
		downSql = readFileSync(downPath, "utf8");
	} catch {
		throw new Error(`Missing down migration: ${downPath}`);
	}

	await client.query(downSql);
	await client.query("DELETE FROM drizzle.__drizzle_migrations WHERE id = $1", [
		row.id,
	]);
	await client.query("COMMIT");

	console.log(`Rolled back ${entry.tag}.`);
} catch (error) {
	await client.query("ROLLBACK").catch(() => {});
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
} finally {
	await client.end();
}
