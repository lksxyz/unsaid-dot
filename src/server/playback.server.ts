import type { SongPlayback } from "#/server/playback";

const FOUND_TTL = 24 * 60 * 60 * 1000;
const MISS_TTL = 10 * 60 * 1000;
const MAX_CANDIDATES = 3;

const cache = new Map<
	string,
	{ value: SongPlayback | null; expiresAt: number }
>();
const inflight = new Map<string, Promise<SongPlayback | null>>();

const YOUTUBE_HEADERS = {
	"user-agent":
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
	"accept-language": "en-US,en;q=0.9",
	cookie: "CONSENT=YES+cb",
};

async function isEmbeddable(videoId: string) {
	try {
		const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
			`https://www.youtube.com/watch?v=${videoId}`,
		)}&format=json`;
		const response = await fetch(url, {
			headers: YOUTUBE_HEADERS,
			signal: AbortSignal.timeout(5000),
		});
		return response.ok;
	} catch {
		return false;
	}
}

async function searchVideoId(query: string) {
	const url = new URL("https://www.youtube.com/results");
	url.searchParams.set("search_query", query);
	url.searchParams.set("hl", "en");
	url.searchParams.set("gl", "US");

	const response = await fetch(url, {
		headers: YOUTUBE_HEADERS,
		signal: AbortSignal.timeout(8000),
	});
	if (!response.ok) return null;

	const html = await response.text();
	const seen = new Set<string>();

	for (const match of html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)) {
		const videoId = match[1];
		if (seen.has(videoId)) continue;
		seen.add(videoId);

		if (await isEmbeddable(videoId)) return videoId;
		if (seen.size >= MAX_CANDIDATES) break;
	}

	return null;
}

export async function resolveSongPlayback(
	title: string,
	artist: string,
): Promise<SongPlayback | null> {
	const cleanTitle = title.trim().slice(0, 200);
	const cleanArtist = artist.trim().slice(0, 200);
	if (cleanTitle === "" || cleanArtist === "") return null;

	const key = `${cleanArtist}\u0000${cleanTitle}`.toLowerCase();
	const cached = cache.get(key);
	if (cached && cached.expiresAt > Date.now()) return cached.value;

	const pending = inflight.get(key);
	if (pending) return pending;

	const task = (async () => {
		try {
			const videoId = await searchVideoId(`${cleanArtist} ${cleanTitle}`);
			const value: SongPlayback | null = videoId
				? { provider: "youtube", videoId }
				: null;
			cache.set(key, {
				value,
				expiresAt: Date.now() + (value ? FOUND_TTL : MISS_TTL),
			});
			return value;
		} catch {
			return null;
		} finally {
			inflight.delete(key);
		}
	})();

	inflight.set(key, task);
	return task;
}
