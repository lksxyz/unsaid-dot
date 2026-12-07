import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { SongArt } from "#/components/song-art";
import type { SubmissionView } from "#/server/submissions";
import { getPublicSubmissions } from "#/server/submissions";

export const Route = createFileRoute("/from-someone")({
	loader: () => getPublicSubmissions({ data: {} }),
	component: FromSomeone,
});

function FromSomeone() {
	const initial = Route.useLoaderData();
	const [submissions, setSubmissions] = useState(initial.items);
	const [nextCursor, setNextCursor] = useState(initial.nextCursor);
	const [loadingMore, setLoadingMore] = useState(false);
	const [loadError, setLoadError] = useState("");
	const [input, setInput] = useState("");
	const [query, setQuery] = useState("");

	useEffect(() => {
		const timer = setTimeout(() => setQuery(input.trim().toLowerCase()), 300);
		return () => clearTimeout(timer);
	}, [input]);

	const loadMore = async () => {
		if (!nextCursor || loadingMore) return;

		setLoadingMore(true);
		setLoadError("");

		try {
			const page = await getPublicSubmissions({
				data: { cursor: nextCursor },
			});

			setSubmissions((previous) => {
				const seen = new Set(previous.map((entry) => entry.id));
				return [
					...previous,
					...page.items.filter((entry) => !seen.has(entry.id)),
				];
			});
			setNextCursor(page.nextCursor);
		} catch {
			setLoadError("Could not load more messages.");
		} finally {
			setLoadingMore(false);
		}
	};

	const filtered = submissions.filter((entry) => {
		if (query === "") return true;
		return [entry.recipient, entry.message, entry.song.title, entry.song.artist]
			.filter(Boolean)
			.join(" ")
			.toLowerCase()
			.includes(query);
	});

	return (
		<div className="page">
			<div className="page-inner page-inner-wide step-in">
				<header className="max-w-[46em]">
					<p className="eyebrow">From someone</p>
					<h1 className="display display-page mt-4">
						Not just <em>you.</em>
					</h1>
					<p className="lede mt-6 max-w-[40em]">
						Somewhere, someone is holding onto the same feelings, remembering
						someone they can&rsquo;t forget, or wishing they had said something
						sooner. Maybe you&rsquo;ll find a little of yourself in their words.
					</p>
				</header>

				<div className="relative mt-10 w-full max-w-[380px]">
					<label htmlFor="message-search" className="sr-only">
						Search messages and songs
					</label>
					<svg
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						aria-hidden="true"
						className="absolute top-1/2 left-4 -translate-y-1/2 text-meta"
					>
						<circle
							cx="11"
							cy="11"
							r="7"
							stroke="currentColor"
							strokeWidth="1.8"
						/>
						<path
							d="m16.5 16.5 4 4"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
						/>
					</svg>
					<input
						id="message-search"
						type="search"
						value={input}
						onChange={(event) => setInput(event.target.value)}
						placeholder="Search messages or songs"
						className="field h-12 pr-5 pl-11"
					/>
				</div>

				{filtered.length === 0 ? (
					<div className="mt-8 flex flex-col items-center rounded-[10px] border border-dashed border-ink/20 px-6 py-16 text-center">
						<img src="/silence.png" alt="" className="size-16 opacity-80" />
						<p className="type-title mt-4 text-ink">
							{query === ""
								? "Nothing has been shared yet."
								: nextCursor
									? "Nothing matches yet."
									: `Nothing matches “${input.trim()}”.`}
						</p>
						<p className="type-meta mt-1">
							{query === ""
								? "Be the first to leave a message."
								: nextCursor
									? "Load more messages, then search again."
									: "Try a name, a feeling, or a song."}
						</p>
					</div>
				) : (
					<div className="note-grid mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
						{filtered.map((entry) => (
							<MessageCard key={entry.id} entry={entry} />
						))}
					</div>
				)}

				{nextCursor ? (
					<div className="mt-10 flex flex-col items-center gap-2">
						<button
							type="button"
							onClick={loadMore}
							disabled={loadingMore}
							className="action"
						>
							{loadingMore ? "Loading…" : "Load more messages"}
						</button>
						{loadError ? (
							<p className="type-meta text-error">{loadError}</p>
						) : null}
					</div>
				) : null}
			</div>
		</div>
	);
}

function MessageCard({ entry }: { entry: SubmissionView }) {
	const { song } = entry;

	return (
		<article className="note-card taped flex flex-col p-5 sm:p-6">
			<p className="eyebrow">To</p>
			<p className="serif-name mt-1">{entry.recipient ?? "Anonymous"}</p>

			<p className="serif-quote mt-4 flex-1 text-ink/85">{entry.message}</p>

			<div className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-4">
				<SongArt song={song} />

				<div className="min-w-0">
					<p className="type-label truncate text-ink">{song.title}</p>
					<p className="type-meta truncate">{song.artist}</p>
				</div>

				<Link
					to="/m/$slug"
					params={{ slug: entry.slug }}
					className="action-sm ml-auto shrink-0"
				>
					Open
				</Link>
			</div>
		</article>
	);
}
