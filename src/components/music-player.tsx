import { useState } from "react";

import { SongArt } from "#/components/song-art";
import type { Song } from "#/data/song";
import { getSongPlayback } from "#/server/playback";

type PlayerState = "idle" | "loading" | "ready" | "error";

export function MusicPlayer({ song }: { song: Song }) {
	const [state, setState] = useState<PlayerState>("idle");
	const [videoId, setVideoId] = useState<string | null>(null);

	const start = async () => {
		if (state === "loading") return;

		if (song.youtubeId) {
			setVideoId(song.youtubeId);
			setState("ready");
			return;
		}

		setState("loading");

		try {
			const playback = await getSongPlayback({
				data: { title: song.title, artist: song.artist },
			});

			if (!playback) {
				setState("error");
				return;
			}

			setVideoId(playback.videoId);
			setState("ready");
		} catch {
			setState("error");
		}
	};

	return (
		<div className="mt-8 border-t border-ink/10 pt-5">
			<div className="flex items-center gap-3">
				<SongArt song={song} className="size-12" />

				<div className="min-w-0 flex-1">
					<p className="type-title truncate text-ink">{song.title}</p>
					<p className="type-meta truncate">{song.artist}</p>
				</div>

				{state === "ready" ? null : (
					<button
						type="button"
						onClick={start}
						disabled={state === "loading"}
						className="action-sm flex shrink-0 items-center gap-2 disabled:opacity-60"
					>
						<svg
							width="12"
							height="12"
							viewBox="0 0 24 24"
							fill="currentColor"
							aria-hidden="true"
						>
							<path d="M8 5.14v13.72c0 .8.87 1.3 1.56.9l10.9-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z" />
						</svg>
						{state === "loading" ? "Loading…" : "Play"}
					</button>
				)}
			</div>

			{state === "ready" && videoId ? (
				<div className="mt-4 aspect-video w-full overflow-hidden rounded-[8px] border border-ink/10 bg-black">
					<iframe
						className="size-full"
						src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
						title={`${song.title} — ${song.artist}`}
						allow="autoplay; encrypted-media; picture-in-picture; web-share"
						allowFullScreen
						referrerPolicy="strict-origin-when-cross-origin"
					/>
				</div>
			) : null}

			{state === "error" ? (
				<p className="type-meta mt-3">
					Couldn&rsquo;t load the player.{" "}
					<button type="button" onClick={start} className="underline">
						Try again
					</button>
				</p>
			) : null}
		</div>
	);
}
