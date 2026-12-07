import { useState } from "react";

import { SongArt } from "#/components/song-art";
import { messages } from "#/data/messages";

const STACK_SIZE = 3;

export function NoteDeck() {
	const [index, setIndex] = useState(0);

	const cards = Array.from({ length: STACK_SIZE }, (_, position) => ({
		entry: messages[(index + position) % messages.length],
		position,
		key:
			position === 0 ? `deck-top-${index}` : `deck-under-${position}-${index}`,
	}));

	return (
		<div className="deck">
			<div className="deck-stack">
				{cards.map(({ entry, position, key }) => (
					<article
						key={key}
						className="deck-card"
						data-pos={position}
						aria-hidden={position === 0 ? undefined : true}
					>
						<span className="deck-tape" aria-hidden="true" />
						<span className="deck-stamp" aria-hidden="true">
							unsent
						</span>

						<p className="type-micro deck-to">
							To <span>{entry.to}</span>
						</p>
						<p className="serif-quote deck-message">{entry.message}</p>

						<div className="deck-song">
							<SongArt song={entry.song} />
							<div className="deck-song-meta">
								<p className="type-label truncate">{entry.song.title}</p>
								<p className="type-meta truncate">{entry.song.artist}</p>
							</div>
							<span className="deck-seal" aria-hidden="true">
								<img src="/heart.png" alt="" />
							</span>
						</div>
					</article>
				))}
			</div>

			<div className="deck-controls">
				<button
					type="button"
					className="deck-next"
					onClick={() => setIndex((current) => (current + 1) % messages.length)}
				>
					<svg
						width="15"
						height="15"
						viewBox="0 0 24 24"
						fill="none"
						aria-hidden="true"
					>
						<path
							d="M20 11a8 8 0 1 1-2.4-5.7M20 4v7h-7"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					Read another note
				</button>
				<span className="deck-count" aria-live="polite">
					{index + 1}
					<span> / {messages.length}</span>
				</span>
			</div>
		</div>
	);
}
