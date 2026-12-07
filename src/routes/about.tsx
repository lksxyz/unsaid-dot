import { createFileRoute } from "@tanstack/react-router";

import { Capsule } from "#/components/capsule";

export const Route = createFileRoute("/about")({ component: About });

const steps = [
	{
		number: "01",
		title: "Write it down",
		body: "Say the thing. No account, no drafts folder, no audience you did not choose.",
	},
	{
		number: "02",
		title: "Pick the song",
		body: "Find the one that says it better than the sentence does, and attach it.",
	},
	{
		number: "03",
		title: "Share it or keep it close",
		body: "Unlisted by default. Public only if you decide it belongs in the collection.",
	},
] as const;

function About() {
	return (
		<div className="page">
			<div className="page-inner step-in">
				<p className="eyebrow">About</p>

				<h1 className="display display-page mt-4 max-w-[13em]">
					A place for what stays <em>unsaid.</em>
				</h1>

				<p className="lede mt-5">
					Unsaid is a small place for the things that are hard to say out loud.
					Write the message, attach the song that says it better, and keep it
					somewhere it can be found.
				</p>

				<article className="note-sheet taped mt-12 p-6 sm:p-8">
					<p className="serif-quote">
						Some things are easier to send than to say. A song can hold what a
						sentence cannot. This is a place to put both, without an account and
						without an audience you did not choose.
					</p>

					<div className="mt-6 flex items-end justify-between gap-4">
						<p className="type-micro">A note from Unsaid</p>
						<span className="stamp" aria-hidden="true">
							keep
						</span>
					</div>
				</article>

				<section className="mt-14" aria-labelledby="how-it-works">
					<h2 id="how-it-works" className="display display-section">
						How it works
					</h2>

					<ol className="mt-6 grid gap-4 sm:grid-cols-3">
						{steps.map((step) => (
							<li key={step.number} className="note-card p-5">
								<p className="type-micro">Step {step.number}</p>
								<h3 className="type-title mt-2 text-ink">{step.title}</h3>
								<p className="type-meta mt-2">{step.body}</p>
							</li>
						))}
					</ol>
				</section>

				<section className="mt-14" aria-labelledby="what-it-is">
					<h2 id="what-it-is" className="display display-section">
						What it <em>is not.</em>
					</h2>

					<p className="lede mt-4">
						There is no feed to perform for. No follower count, no streak, no
						reason to make a feeling look bigger than it is. Just the words and
						the song.
					</p>
				</section>

				<div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
					<Capsule href="/share">Write yours</Capsule>
					<a href="/from-someone" className="text-link">
						Read the ones left behind
					</a>
				</div>
			</div>
		</div>
	);
}
