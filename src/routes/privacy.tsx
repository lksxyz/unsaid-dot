import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({ component: Privacy });

function Privacy() {
	return (
		<div className="page">
			<div className="page-inner step-in">
				<p className="eyebrow">Privacy</p>

				<h1 className="display display-page mt-4 max-w-[12em]">
					What this place <em>keeps.</em>
				</h1>

				<div className="mt-10 space-y-10">
					<section>
						<h2 className="type-title text-ink">What you write</h2>
						<p className="serif-quote mt-3 text-ink/85">
							Your message, the recipient you choose, the song you attach, and
							whether the message is public or unlisted. Public messages appear
							in the Collection. Unlisted messages are reachable only by their
							link.
						</p>
					</section>

					<section>
						<h2 className="type-title text-ink">No visitor account</h2>
						<p className="serif-quote mt-3 text-ink/85">
							There is no email, username, or password for visitors. To keep
							rate limits and moderation possible, this site sets a random
							anonymous cookie and stores only a keyed hash of it. Clearing
							storage starts a new anonymous identity.
						</p>
					</section>

					<section>
						<h2 className="type-title text-ink">Fingerprint signal</h2>
						<p className="serif-quote mt-3 text-ink/85">
							On submit and report, the browser computes a fingerprint with
							ThumbmarkJS. It is stored as a keyed hash and used only to show
							the Owner that two anonymous identities probably belong to the
							same browser. It never identifies a person automatically, and no
							third-party fingerprint API is used. The library's sampled logging
							is disabled.
						</p>
					</section>

					<section>
						<h2 className="type-title text-ink">Bot check</h2>
						<p className="serif-quote mt-3 text-ink/85">
							Submission and report forms use Cloudflare Turnstile. Cloudflare
							processes your IP address and browser data to decide whether the
							request is human, under Cloudflare's own privacy terms. This site
							does not store your raw IP address.
						</p>
					</section>

					<section>
						<h2 className="type-title text-ink">Reports and removal</h2>
						<p className="serif-quote mt-3 text-ink/85">
							A message stays until the Owner hides it. An anonymous identity
							can report a message once, choosing one reason. Resolved reports
							are deleted after twelve months. A hidden message is unavailable
							from both the Collection and its link.
						</p>
					</section>

					<section>
						<h2 className="type-title text-ink">Who can read the dashboard</h2>
						<p className="serif-quote mt-3 text-ink/85">
							Only the Owner signs in, using Google, and only one email is
							allowed. Visitors can never sign in. The Owner sees messages,
							reports, and anonymous identity status, never a visitor's name or
							email.
						</p>
					</section>
				</div>

				<p className="type-meta mt-12">
					<a href="/" className="underline">
						Back to Unsaid
					</a>
				</p>
			</div>
		</div>
	);
}
