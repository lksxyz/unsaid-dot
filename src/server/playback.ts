import { createServerFn } from "@tanstack/react-start";

// Dynamic import keeps .server modules out of the client bundle. Start's
// import protection rejects a static import from a route-reachable module.
export type SongPlayback = {
	provider: "youtube";
	videoId: string;
};

type PlaybackInput = { title: string; artist: string };

export const getSongPlayback = createServerFn({ method: "GET" })
	.validator((data: PlaybackInput): PlaybackInput => data)
	.handler(async ({ data }) => {
		const { resolveSongPlayback } = await import("#/server/playback.server");
		return resolveSongPlayback(data.title, data.artist);
	});
