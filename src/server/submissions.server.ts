import { and, desc, eq } from "drizzle-orm";
import { db } from "#/db";
import { submissions } from "#/db/schema";
import type { SubmissionView } from "#/server/submissions";

const view = {
	id: submissions.id,
	slug: submissions.slug,
	message: submissions.message,
	recipient: submissions.recipient,
	song: submissions.song,
	visibility: submissions.visibility,
	createdAt: submissions.createdAt,
};

function serialize(row: {
	id: string;
	slug: string;
	message: string;
	recipient: string | null;
	song: SubmissionView["song"];
	visibility: "public" | "unlisted";
	createdAt: Date;
}): SubmissionView {
	return { ...row, createdAt: row.createdAt.toISOString() };
}

export async function listPublicSubmissions() {
	const rows = await db
		.select(view)
		.from(submissions)
		.where(
			and(
				eq(submissions.visibility, "public"),
				eq(submissions.status, "published"),
			),
		)
		.orderBy(desc(submissions.createdAt))
		.limit(60);

	return rows.map(serialize);
}

export async function findSubmissionBySlug(slug: string) {
	const clean = slug.trim();
	if (!/^[A-Za-z0-9_-]{4,64}$/.test(clean)) return null;

	const [row] = await db
		.select(view)
		.from(submissions)
		.where(
			and(eq(submissions.slug, clean), eq(submissions.status, "published")),
		)
		.limit(1);

	return row ? serialize(row) : null;
}
