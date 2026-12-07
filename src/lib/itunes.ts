import type { Song } from "#/data/song";

type ITunesResult = {
	trackId?: number;
	trackName?: string;
	artistName?: string;
	artworkUrl100?: string;
};

type ITunesResponse = {
	results?: ITunesResult[];
};

const cache = new Map<string, Song[]>();

export async function searchSongs(
	term: string,
	signal?: AbortSignal,
): Promise<Song[]> {
	const query = term.trim();
	if (query === "") return [];

	const cached = cache.get(query.toLowerCase());
	if (cached !== undefined) return cached;

	const url = new URL("https://itunes.apple.com/search");
	url.searchParams.set("term", query);
	url.searchParams.set("entity", "song");
	url.searchParams.set("limit", "12");

	const response = await fetch(url, { signal });
	if (!response.ok) throw new Error(`iTunes search failed: ${response.status}`);

	const data = (await response.json()) as ITunesResponse;
	const results: Song[] = [];

	for (const item of data.results ?? []) {
		if (item.trackId === undefined || item.trackName === undefined) continue;
		if (item.artistName === undefined) continue;

		results.push({
			id: String(item.trackId),
			title: item.trackName,
			artist: item.artistName,
			cover: item.artworkUrl100?.replace("100x100bb", "300x300bb"),
		});
	}

	cache.set(query.toLowerCase(), results);
	return results;
}
