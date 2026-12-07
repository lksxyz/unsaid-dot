import type { Song } from "#/data/song";

export const REPORT_REASONS = [
	"hate",
	"gambling",
	"harassment",
	"spam",
	"other",
] as const;

export type ReportReasonValue = (typeof REPORT_REASONS)[number];

export type SubmitPayload = {
	message: string;
	recipient: string | null;
	visibility: "public" | "unlisted";
	song: Song;
};

function text(value: unknown, max: number) {
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	if (trimmed.length === 0 || trimmed.length > max) return null;
	return trimmed;
}

export function parseThumbmark(value: unknown) {
	if (typeof value !== "string") return null;
	return /^[a-f0-9]{16,128}$/i.test(value) ? value : null;
}

export function parseSlug(value: unknown) {
	if (typeof value !== "string") return null;
	return /^[A-Za-z0-9_-]{4,64}$/.test(value) ? value : null;
}

export function parseReason(value: unknown): ReportReasonValue | null {
	return typeof value === "string" &&
		(REPORT_REASONS as readonly string[]).includes(value)
		? (value as ReportReasonValue)
		: null;
}

function parseSong(value: unknown): Song | null {
	if (typeof value !== "object" || value === null) return null;

	const song = value as Record<string, unknown>;
	const id = text(song.id, 200);
	const title = text(song.title, 200);
	const artist = text(song.artist, 200);
	if (!id || !title || !artist) return null;

	const cover =
		typeof song.cover === "string" && song.cover.length <= 500
			? song.cover
			: undefined;

	const youtubeId =
		typeof song.youtubeId === "string" &&
		/^[A-Za-z0-9_-]{11}$/.test(song.youtubeId)
			? song.youtubeId
			: undefined;

	let art: readonly [string, string] | undefined;
	if (Array.isArray(song.art) && song.art.length === 2) {
		const [from, to] = song.art;
		if (
			typeof from === "string" &&
			typeof to === "string" &&
			from.length <= 32 &&
			to.length <= 32
		) {
			art = [from, to];
		}
	}

	return { id, title, artist, cover, art, youtubeId };
}

export function parseSubmitPayload(
	value: unknown,
): { ok: true; data: SubmitPayload } | { ok: false; error: string } {
	if (typeof value !== "object" || value === null) {
		return { ok: false, error: "Invalid submission." };
	}

	const input = value as Record<string, unknown>;
	const message = text(input.message, 500);
	if (!message) {
		return { ok: false, error: "Write a message of 500 characters or fewer." };
	}

	const recipient =
		typeof input.recipient === "string" && input.recipient.trim() !== ""
			? text(input.recipient, 80)
			: null;
	if (
		typeof input.recipient === "string" &&
		input.recipient.trim() !== "" &&
		!recipient
	) {
		return { ok: false, error: "That recipient is too long." };
	}

	const visibility =
		input.visibility === "public" || input.visibility === "unlisted"
			? input.visibility
			: null;
	if (!visibility) {
		return { ok: false, error: "Choose a visibility." };
	}

	const song = parseSong(input.song);
	if (!song) {
		return { ok: false, error: "Choose a valid song." };
	}

	return { ok: true, data: { message, recipient, visibility, song } };
}
