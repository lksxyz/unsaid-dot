import { and, eq } from "drizzle-orm";
import type { Song } from "#/data/song";
import { db } from "#/db";
import { reports, submissions } from "#/db/schema";
import { resolveActor } from "#/server/actor";
import { checkReportLimit, checkSubmissionLimit } from "#/server/limits";
import { verifyTurnstile } from "#/server/turnstile";
import {
	parseReason,
	parseSlug,
	parseSubmitPayload,
	parseThumbmark,
} from "#/server/validation";

function json(body: unknown, status = 200, cookie?: string | null) {
	const headers = new Headers({ "content-type": "application/json" });
	if (cookie) headers.set("set-cookie", cookie);
	return new Response(JSON.stringify(body), { status, headers });
}

function newSlug() {
	return Buffer.from(crypto.getRandomValues(new Uint8Array(12))).toString(
		"base64url",
	);
}

async function withPlayback(song: Song): Promise<Song> {
	if (song.youtubeId) return song;

	try {
		const { resolveSongPlayback } = await import("#/server/playback.server");
		const playback = await resolveSongPlayback(song.title, song.artist);
		return playback ? { ...song, youtubeId: playback.videoId } : song;
	} catch {
		return song;
	}
}

async function body(request: Request) {
	try {
		const value: unknown = await request.json();
		return typeof value === "object" && value !== null
			? (value as Record<string, unknown>)
			: null;
	} catch {
		return null;
	}
}

export async function handleSubmit(request: Request) {
	const input = await body(request);
	if (!input) return json({ error: "Invalid request." }, 400);

	const parsed = parseSubmitPayload(input);
	if (!parsed.ok) return json({ error: parsed.error }, 400);

	const verified = await verifyTurnstile(
		request,
		input.turnstileToken,
		"submit",
	);
	if (!verified) {
		return json({ error: "Verification failed. Reload and try again." }, 400);
	}

	const thumbmark = parseThumbmark(input.thumbmark);
	const { actor, cookie } = await resolveActor(request, thumbmark);

	if (parsed.data.visibility === "public" && actor.status === "banned") {
		return json(
			{ error: "This browser is not allowed to post publicly." },
			403,
			cookie,
		);
	}

	if (!(await checkSubmissionLimit(actor.id, parsed.data.visibility))) {
		return json(
			{ error: "Too many submissions. Try again later." },
			429,
			cookie,
		);
	}

	const slug = newSlug();
	const song = await withPlayback(parsed.data.song);
	await db.insert(submissions).values({
		slug,
		actorId: actor.id,
		message: parsed.data.message,
		recipient: parsed.data.recipient,
		song,
		visibility: parsed.data.visibility,
	});

	return json({ slug }, 200, cookie);
}

export async function handleReport(request: Request) {
	const input = await body(request);
	if (!input) return json({ error: "Invalid request." }, 400);

	const slug = parseSlug(input.slug);
	const reason = parseReason(input.reason);
	if (!slug || !reason) {
		return json({ error: "Invalid report." }, 400);
	}

	const verified = await verifyTurnstile(
		request,
		input.turnstileToken,
		"report",
	);
	if (!verified) {
		return json({ error: "Verification failed. Reload and try again." }, 400);
	}

	const thumbmark = parseThumbmark(input.thumbmark);
	const { actor, cookie } = await resolveActor(request, thumbmark);

	const [submission] = await db
		.select({ id: submissions.id, actorId: submissions.actorId })
		.from(submissions)
		.where(and(eq(submissions.slug, slug), eq(submissions.status, "published")))
		.limit(1);

	if (!submission) {
		return json({ error: "This message is no longer available." }, 404, cookie);
	}

	if (submission.actorId === actor.id) {
		return json({ error: "You cannot report your own message." }, 400, cookie);
	}

	if (!(await checkReportLimit(actor.id))) {
		return json(
			{ error: "Too many reports. Try again tomorrow." },
			429,
			cookie,
		);
	}

	await db
		.insert(reports)
		.values({
			submissionId: submission.id,
			reporterActorId: actor.id,
			reason,
		})
		.onConflictDoNothing({
			target: [reports.submissionId, reports.reporterActorId],
		});

	return json({ ok: true }, 200, cookie);
}
