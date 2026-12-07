import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "#/db";
import { reports, submissions } from "#/db/schema";

const PUBLIC_PER_HOUR = 3;
const PUBLIC_PER_DAY = 10;
const UNLISTED_PER_HOUR = 10;
const REPORTS_PER_DAY = 10;

async function countSubmissions(
	actorId: string,
	visibility: "public" | "unlisted",
	since: Date,
) {
	const [row] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(submissions)
		.where(
			and(
				eq(submissions.actorId, actorId),
				eq(submissions.visibility, visibility),
				gte(submissions.createdAt, since),
			),
		);

	return row?.count ?? 0;
}

export async function checkSubmissionLimit(
	actorId: string,
	visibility: "public" | "unlisted",
) {
	const now = Date.now();

	if (visibility === "unlisted") {
		const hour = await countSubmissions(
			actorId,
			"unlisted",
			new Date(now - 3_600_000),
		);
		return hour < UNLISTED_PER_HOUR;
	}

	const [hour, day] = await Promise.all([
		countSubmissions(actorId, "public", new Date(now - 3_600_000)),
		countSubmissions(actorId, "public", new Date(now - 86_400_000)),
	]);

	return hour < PUBLIC_PER_HOUR && day < PUBLIC_PER_DAY;
}

export async function checkReportLimit(actorId: string) {
	const [row] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(reports)
		.where(
			and(
				eq(reports.reporterActorId, actorId),
				gte(reports.createdAt, new Date(Date.now() - 86_400_000)),
			),
		);

	return (row?.count ?? 0) < REPORTS_PER_DAY;
}
