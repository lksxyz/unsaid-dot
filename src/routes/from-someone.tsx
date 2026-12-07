import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { SongArt } from "#/components/song-art";
import type { MessageEntry } from "#/data/messages";
import { messages } from "#/data/messages";

export const Route = createFileRoute("/from-someone")({
	component: FromSomeone,
});

function FromSomeone() {
	const [input, setInput] = useState("");
	const [query, setQuery] = useState("");

	useEffect(() => {
		const timer = setTimeout(() => setQuery(input.trim().toLowerCase()), 300);
		return () => clearTimeout(timer);
	}, [input]);

	const filtered = messages.filter((entry) => {
		if (query === "") return true;
		return [entry.to, entry.message, entry.song.title, entry.song.artist]
			.join(" ")
			.toLowerCase()
			.includes(query);
	});

	return (
		<div className="min-h-[calc(100svh-var(--header-h))] bg-[linear-gradient(180deg,#fbf7f0_0%,#f1ebfa_100%)]">
			<div className="mx-auto w-full max-w-[1280px] px-[var(--gutter)] pt-14 pb-24">
				<header className="max-w-[46em]">
					<p className="text-[13px] font-bold tracking-[0.14em] text-meta uppercase">
						From someone
					</p>
					<h1 className="mt-4 text-[clamp(40px,6.4vw,92px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
						<span className="text-lead">Not just</span> you.
					</h1>
					<p className="mt-6 max-w-[40em] text-[clamp(17px,1.4vw,20px)] leading-[1.55] text-lead text-pretty">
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
						className="h-12 w-full rounded-full border border-ink/10 bg-white/80 pr-5 pl-11 text-[15px] text-ink shadow-[0_1px_1px_rgb(31_27_22/0.04)] transition-colors placeholder:text-ghost focus:border-ink/25 focus:bg-white"
					/>
				</div>

				<div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
					{filtered.map((entry) => (
						<MessageCard
							key={`${entry.to}-${entry.song.title}`}
							entry={entry}
						/>
					))}

					{filtered.length === 0 && (
						<div className="col-span-full flex flex-col items-center rounded-[24px] border border-dashed border-ink/15 px-6 py-16 text-center">
							<img src="/silence.png" alt="" className="size-16 opacity-80" />
							<p className="mt-4 text-[15px] font-semibold text-ink">
								Nothing matches &ldquo;{input.trim()}&rdquo;.
							</p>
							<p className="mt-1 text-sm text-meta">
								Try a name, a feeling, or a song.
							</p>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

function MessageCard({ entry }: { entry: MessageEntry }) {
	const { song } = entry;

	return (
		<article className="flex flex-col rounded-[24px] border border-ink/[0.08] bg-white/80 p-5 shadow-[0_1px_1px_rgb(31_27_22/0.04),0_24px_48px_-32px_rgb(31_27_22/0.35)] sm:p-6">
			<p className="text-[11px] font-bold tracking-[0.14em] text-meta uppercase">
				To
			</p>
			<p className="mt-1 text-[15px] font-bold text-ink">{entry.to}</p>

			<p className="mt-4 flex-1 text-[15px] leading-[1.65] text-ink/85">
				{entry.message}
			</p>

			<div className="mt-6 flex items-center gap-3 border-t border-ink/[0.08] pt-4">
				<SongArt song={song} />

				<div className="min-w-0">
					<p className="truncate text-[14px] font-semibold text-ink">
						{song.title}
					</p>
					<p className="truncate text-[13px] text-meta">{song.artist}</p>
				</div>
			</div>
		</article>
	);
}
