import { and, desc, eq, isNotNull, lt, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "#/db";
import { actors, reports, submissions } from "#/db/schema";
import { requireOwner } from "#/server/owner.server";

const author = alias(actors, "author");

async function purgeExpiredReports() {
	const cutoff = new Date(Date.now() - 365 * 86_400_000);
	await db
		.delete(reports)
		.where(
			and(
				ne(reports.status, "open"),
				isNotNull(reports.resolvedAt),
				lt(reports.resolvedAt, cutoff),
			),
		);
}

export async function getDashboard() {
	const owner = await requireOwner();
	await purgeExpiredReports();

	const [reportRows, submissionRows, actorRows] = await Promise.all([
		db
			.select({
				id: reports.id,
				reason: reports.reason,
				status: reports.status,
				createdAt: reports.createdAt,
				submissionId: submissions.id,
				slug: submissions.slug,
				message: submissions.message,
				visibility: submissions.visibility,
				submissionStatus: submissions.status,
				authorId: author.id,
				authorStatus: author.status,
				reporterStatus: actors.status,
			})
			.from(reports)
			.innerJoin(submissions, eq(reports.submissionId, submissions.id))
			.innerJoin(author, eq(submissions.actorId, author.id))
			.innerJoin(actors, eq(reports.reporterActorId, actors.id))
			.orderBy(desc(reports.createdAt))
			.limit(200),
		db
			.select({
				id: submissions.id,
				slug: submissions.slug,
				message: submissions.message,
				recipient: submissions.recipient,
				visibility: submissions.visibility,
				status: submissions.status,
				createdAt: submissions.createdAt,
				actorId: actors.id,
				actorStatus: actors.status,
				thumbmarkHash: actors.thumbmarkHash,
			})
			.from(submissions)
			.innerJoin(actors, eq(submissions.actorId, actors.id))
			.orderBy(desc(submissions.createdAt))
			.limit(200),
		db
			.select({
				id: actors.id,
				status: actors.status,
				thumbmarkHash: actors.thumbmarkHash,
			})
			.from(actors),
	]);

	const counts = await db
		.select({
			submissionId: reports.submissionId,
			count: sql<number>`count(*)::int`,
		})
		.from(reports)
		.where(eq(reports.status, "open"))
		.groupBy(reports.submissionId);

	const countBySubmission = new Map(
		counts.map((row) => [row.submissionId, row.count]),
	);

	const actorsByThumbmark = new Map<string, number>();
	for (const actor of actorRows) {
		if (!actor.thumbmarkHash) continue;
		actorsByThumbmark.set(
			actor.thumbmarkHash,
			(actorsByThumbmark.get(actor.thumbmarkHash) ?? 0) + 1,
		);
	}

	return {
		owner: { email: owner.user.email },
		stats: {
			openReports: reportRows.filter((row) => row.status === "open").length,
			hiddenSubmissions: submissionRows.filter((row) => row.status === "hidden")
				.length,
			bannedActors: actorRows.filter((row) => row.status === "banned").length,
		},
		reports: reportRows.map((row) => ({
			...row,
			createdAt: row.createdAt.toISOString(),
		})),
		submissions: submissionRows.map((row) => ({
			...row,
			createdAt: row.createdAt.toISOString(),
			reportCount: countBySubmission.get(row.id) ?? 0,
			linkedActors: row.thumbmarkHash
				? (actorsByThumbmark.get(row.thumbmarkHash) ?? 0) - 1
				: 0,
		})),
	};
}

export async function hideSubmission(submissionId: string, hidden: boolean) {
	const owner = await requireOwner();
	await db
		.update(submissions)
		.set({
			status: hidden ? "hidden" : "published",
			hiddenAt: hidden ? new Date() : null,
			hiddenBy: hidden ? owner.user.id : null,
		})
		.where(eq(submissions.id, submissionId));

	return { ok: true };
}

export async function banActor(actorId: string, banned: boolean) {
	const owner = await requireOwner();

	await db
		.update(actors)
		.set({
			status: banned ? "banned" : "active",
			bannedAt: banned ? new Date() : null,
		})
		.where(eq(actors.id, actorId));

	if (banned) {
		await db
			.update(submissions)
			.set({
				status: "hidden",
				hiddenAt: new Date(),
				hiddenBy: owner.user.id,
			})
			.where(
				and(
					eq(submissions.actorId, actorId),
					eq(submissions.visibility, "public"),
					eq(submissions.status, "published"),
				),
			);
	}

	return { ok: true };
}

export async function resolveReport(
	reportId: string,
	status: "open" | "resolved" | "dismissed",
) {
	const owner = await requireOwner();
	const open = status === "open";

	await db
		.update(reports)
		.set({
			status,
			resolvedAt: open ? null : new Date(),
			resolvedBy: open ? null : owner.user.id,
		})
		.where(eq(reports.id, reportId));

	return { ok: true };
}
