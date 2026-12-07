import { Capsule } from "#/components/capsule";
import { NoteDeck } from "#/components/note-deck";

export function HomeHero() {
	return (
		<section className="hero" aria-labelledby="hero-title">
			<div className="hero-inner">
				<div>
					<p className="eyebrow hero-eyebrow">Unsaid. A place to keep it.</p>

					<h1 id="hero-title" className="display display-hero hero-title">
						Some feelings <em>deserve</em> to be{" "}
						<span className="scrawl">
							said.
							<svg
								viewBox="0 0 200 12"
								preserveAspectRatio="none"
								aria-hidden="true"
							>
								<path
									d="M2 8.5c24-6 48 1 79-1.5 30-2.4 55 3 117-4"
									fill="none"
									stroke="currentColor"
									strokeWidth="2.4"
									strokeLinecap="round"
								/>
							</svg>
						</span>
					</h1>

					<p className="lede hero-lede">
						The texts you never sent. The song that still brings them back.
						Write it down, <strong>pick the song</strong>, and keep it somewhere
						it can be found.
					</p>

					<div className="hero-actions">
						<Capsule href="/share">
							Write yours
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								aria-hidden="true"
								className="transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-0.5 motion-reduce:transition-none"
							>
								<path
									d="M5 12h14m0 0-6-6m6 6-6 6"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</Capsule>

						<a href="/from-someone" className="text-link">
							Read the ones left behind
						</a>
					</div>
				</div>

				<NoteDeck />
			</div>
		</section>
	);
}
