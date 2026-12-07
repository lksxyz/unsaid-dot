import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { Capsule } from "#/components/capsule";
import { SongArt } from "#/components/song-art";
import { Turnstile } from "#/components/turnstile";
import { useThumbmark } from "#/lib/use-thumbmark";
import type { SubmissionView } from "#/server/submissions";
import { getSubmissionBySlug } from "#/server/submissions";

export const Route = createFileRoute("/m/$slug")({
	loader: ({ params }) => getSubmissionBySlug({ data: { slug: params.slug } }),
	head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
	component: MessagePage,
});

const REASONS = [
	{ value: "hate", label: "Hate or racism" },
	{ value: "gambling", label: "Gambling" },
	{ value: "harassment", label: "Harassment" },
	{ value: "spam", label: "Spam" },
	{ value: "other", label: "Other" },
] as const;

function MessagePage() {
	const submission = Route.useLoaderData();

	if (!submission) {
		return (
			<div className="page">
				<div className="page-inner step-in">
					<p className="eyebrow">Unavailable</p>
					<h1 className="display display-page mt-4 max-w-[10em]">
						This message <em>is gone.</em>
					</h1>
					<p className="lede mt-5">
						It may have been removed, or the link may be wrong.
					</p>
					<p className="type-meta mt-8">
						<Link to="/from-someone" className="underline">
							Read other messages
						</Link>
					</p>
				</div>
			</div>
		);
	}

	return <MessageView submission={submission} />;
}

function MessageView({ submission }: { submission: SubmissionView }) {
	return (
		<div className="page">
			<div className="page-inner step-in">
				<p className="eyebrow">A message</p>

				<article className="note-sheet taped mt-6 p-6 sm:p-8">
					<p className="serif-quote-lg text-balance">{submission.message}</p>

					<div className="mt-8 flex items-center gap-3 border-t border-ink/10 pt-5">
						<SongArt song={submission.song} className="size-12" />
						<div className="min-w-0">
							<p className="type-title truncate text-ink">
								{submission.song.title}
							</p>
							<p className="type-meta truncate">{submission.song.artist}</p>
						</div>
					</div>

					<div className="mt-5 flex items-end justify-between gap-4">
						<p className="type-micro">
							{submission.recipient
								? `To ${submission.recipient}`
								: "Anonymous"}
							{" · "}
							{submission.visibility === "public" ? "Public" : "Unlisted"}
						</p>
						<span className="stamp shrink-0" aria-hidden="true">
							unsaid
						</span>
					</div>
				</article>

				<div className="mt-8 flex flex-wrap items-center gap-6">
					<Link to="/from-someone" className="action">
						Read more messages
					</Link>
					<Link to="/" className="action action-muted">
						Write yours
					</Link>
				</div>

				<ReportPanel slug={submission.slug} />
			</div>
		</div>
	);
}

function ReportPanel({ slug }: { slug: string }) {
	const thumbmark = useThumbmark();
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState("");
	const [token, setToken] = useState<string | null>(null);
	const [widgetKey, setWidgetKey] = useState(0);
	const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
	const [error, setError] = useState("");

	const submit = async () => {
		if (!reason || status === "sending") return;
		setStatus("sending");
		setError("");

		try {
			const response = await fetch("/api/report", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					slug,
					reason,
					turnstileToken: token,
					thumbmark,
				}),
			});
			const result = (await response.json()) as { error?: string };

			if (!response.ok) {
				throw new Error(result.error ?? "Could not send the report.");
			}

			setStatus("sent");
		} catch (caught) {
			setError(
				caught instanceof Error ? caught.message : "Could not send the report.",
			);
			setStatus("idle");
			setToken(null);
			setWidgetKey((key) => key + 1);
		}
	};

	if (status === "sent") {
		return (
			<p className="type-meta mt-10">
				Report received. The Owner will review this message.
			</p>
		);
	}

	return (
		<section className="mt-12 border-t border-ink/10 pt-8" aria-label="Report">
			{!open ? (
				<button
					type="button"
					onClick={() => setOpen(true)}
					className="action-sm"
				>
					Report this message
				</button>
			) : (
				<div className="note-sheet max-w-[560px] p-5 sm:p-6">
					<h2 className="type-title text-ink">What is wrong with it?</h2>

					<fieldset className="mt-4">
						<legend className="sr-only">Report reason</legend>
						<div className="grid gap-2 sm:grid-cols-2">
							{REASONS.map((item) => (
								<label key={item.value} className="choice">
									<input
										type="radio"
										name="report-reason"
										value={item.value}
										checked={reason === item.value}
										onChange={() => setReason(item.value)}
										className="mt-0.5 size-4 shrink-0 accent-ink"
									/>
									<span className="type-small font-semibold text-ink">
										{item.label}
									</span>
								</label>
							))}
						</div>
					</fieldset>

					<div className="mt-5 max-w-[360px]">
						<Turnstile key={widgetKey} action="report" onToken={setToken} />
					</div>

					{error && <p className="type-meta mt-3 text-error">{error}</p>}

					<div className="mt-4 flex flex-wrap items-center gap-4">
						<Capsule
							onClick={submit}
							disabled={status === "sending" || !reason || !token}
							size="sm"
						>
							{status === "sending" ? "Sending..." : "Send report"}
						</Capsule>
						<button
							type="button"
							onClick={() => {
								setOpen(false);
								setError("");
							}}
							className="action-sm action-muted"
						>
							Cancel
						</button>
					</div>

					<p className="type-meta mt-4">
						Reports store an anonymous cookie and a fingerprint signal. See the{" "}
						<a href="/privacy" className="underline">
							privacy note
						</a>
						.
					</p>
				</div>
			)}
		</section>
	);
}
