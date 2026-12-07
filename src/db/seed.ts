import { messages } from "#/data/messages";
import { db } from "./index";
import { actors, submissions } from "./schema";

const SEED_ACTOR_ID = "00000000-0000-4000-8000-000000000001";

async function seed() {
	await db
		.insert(actors)
		.values({
			id: SEED_ACTOR_ID,
			tokenHash: "seed:not-loginable",
			status: "active",
		})
		.onConflictDoNothing();

	const rows = messages.map((entry, index) => ({
		slug: `seed-${entry.song.id}`,
		actorId: SEED_ACTOR_ID,
		message: entry.message,
		recipient: entry.to,
		song: entry.song,
		visibility: "public" as const,
		status: "published" as const,
		createdAt: new Date(Date.now() - index * 86_400_000),
	}));

	await db.insert(submissions).values(rows).onConflictDoNothing();

	console.log(`Seeded ${rows.length} public submissions.`);
}

seed().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
