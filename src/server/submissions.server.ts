import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "#/db";
import { submissions } from "#/db/schema";
import type { SubmissionsPage, SubmissionView } from "#/server/submissions";

const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 60;
const UUID_PATTERN =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Cursor = { createdAt: Date; id: string };

function encodeCursor(createdAt: Date, id: string) {
	const payload = JSON.stringify([createdAt.toISOString(), id]);
	return btoa(payload)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}

function decodeCursor(raw?: string): Cursor | null {
	if (!raw) return null;

	try {
		const base64 = raw.replace(/-/g, "+").replace(/_/g, "/");
		const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
		const parsed: unknown = JSON.parse(atob(padded));

		if (!Array.isArray(parsed) || parsed.length !== 2) return null;

		const [createdAt, id] = parsed;
		if (typeof createdAt !== "string" || typeof id !== "string") return null;
		if (!UUID_PATTERN.test(id)) return null;

		const date = new Date(createdAt);
		if (Number.isNaN(date.getTime())) return null;

		return { createdAt: date, id };
	} catch {
		return null;
	}
}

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

export async function listPublicSubmissions(input?: {
	cursor?: string;
	limit?: number;
}): Promise<SubmissionsPage> {
	const requested = Math.trunc(input?.limit ?? DEFAULT_PAGE_SIZE);
	const limit = Math.min(Math.max(requested, 1), MAX_PAGE_SIZE);
	const cursor = decodeCursor(input?.cursor);

	const conditions = [
		eq(submissions.visibility, "public"),
		eq(submissions.status, "published"),
	];

	if (cursor) {
		conditions.push(
			sql`(${submissions.createdAt}, ${submissions.id}) < (${cursor.createdAt}, ${cursor.id}::uuid)`,
		);
	}

	const rows = await db
		.select(view)
		.from(submissions)
		.where(and(...conditions))
		.orderBy(desc(submissions.createdAt), desc(submissions.id))
		.limit(limit + 1);

	const hasMore = rows.length > limit;
	const page = hasMore ? rows.slice(0, limit) : rows;
	const last = page.at(-1);

	return {
		items: page.map(serialize),
		nextCursor: hasMore && last ? encodeCursor(last.createdAt, last.id) : null,
	};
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
