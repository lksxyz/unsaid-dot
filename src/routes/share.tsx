import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { Capsule } from "#/components/capsule";
import { SongArt } from "#/components/song-art";
import { Turnstile } from "#/components/turnstile";
import type { Song } from "#/data/song";
import { searchSongs } from "#/lib/itunes";
import { useThumbmark } from "#/lib/use-thumbmark";
import { getSongPlayback } from "#/server/playback";

export const Route = createFileRoute("/share")({ component: Share });

type Step = "write" | "preview" | "done";
type Visibility = "unlisted" | "public";
type Errors = { message?: string; song?: string };

function Share() {
	const [step, setStep] = useState<Step>("write");
	const [message, setMessage] = useState("");
	const [to, setTo] = useState("");
	const [visibility, setVisibility] = useState<Visibility>("unlisted");
	const [selectedSong, setSelectedSong] = useState<Song | null>(null);
	const [songQuery, setSongQuery] = useState("");
	const [songOpen, setSongOpen] = useState(false);
	const [errors, setErrors] = useState<Errors>({});
	const [shareId, setShareId] = useState("");
	const [copied, setCopied] = useState(false);
	const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
	const [turnstileKey, setTurnstileKey] = useState(0);
	const [publishing, setPublishing] = useState(false);
	const [publishError, setPublishError] = useState<string | null>(null);
	const [origin, setOrigin] = useState("");
	const thumbmark = useThumbmark();
	const songInputRef = useRef<HTMLInputElement>(null);
	const songDropdownRef = useRef<HTMLDivElement>(null);

	const [songResults, setSongResults] = useState<Song[]>([]);
	const [songLoading, setSongLoading] = useState(false);
	const [songError, setSongError] = useState(false);

	useEffect(() => {
		if (selectedSong !== null) return;

		const query = songQuery.trim();
		if (query.length < 2) {
			setSongResults([]);
			setSongLoading(false);
			setSongError(false);
			return;
		}

		const controller = new AbortController();
		const timer = setTimeout(() => {
			setSongLoading(true);
			setSongError(false);

			searchSongs(query, controller.signal)
				.then((results) => {
					if (controller.signal.aborted) return;
					setSongResults(results);
					setSongLoading(false);
				})
				.catch(() => {
					if (controller.signal.aborted) return;
					setSongError(true);
					setSongLoading(false);
				});
		}, 300);

		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [songQuery, selectedSong]);

	useEffect(() => {
		setOrigin(window.location.origin);
	}, []);

	useEffect(() => {
		if (selectedSong === null || selectedSong.youtubeId) return;

		let active = true;
		const songId = selectedSong.id;

		getSongPlayback({
			data: { title: selectedSong.title, artist: selectedSong.artist },
		})
			.then((playback) => {
				if (!active || !playback) return;
				setSelectedSong((current) =>
					current && current.id === songId && !current.youtubeId
						? { ...current, youtubeId: playback.videoId }
						: current,
				);
			})
			.catch(() => {});

		return () => {
			active = false;
		};
	}, [selectedSong]);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	const shareUrl =
		shareId === "" || origin === "" ? "" : `${origin}/m/${shareId}`;

	const goTo = (next: Step) => {
		setStep(next);
		window.scrollTo(0, 0);
	};

	const selectSong = (song: Song) => {
		setSelectedSong(song);
		setSongQuery("");
		setSongOpen(false);
		setErrors((previous) => ({ ...previous, song: undefined }));
	};

	const changeSong = () => {
		setSelectedSong(null);
		requestAnimationFrame(() => songInputRef.current?.focus());
	};

	const handlePreview = () => {
		const nextErrors: Errors = {};
		if (message.trim() === "") nextErrors.message = "Write something first.";
		if (selectedSong === null)
			nextErrors.song = "Pick a song that feels right.";
		setErrors(nextErrors);
		if (nextErrors.message !== undefined || nextErrors.song !== undefined)
			return;
		setTurnstileToken(null);
		goTo("preview");
	};

	const handlePublish = async () => {
		if (!selectedSong || publishing) return;

		setPublishing(true);
		setPublishError(null);

		try {
			const response = await fetch("/api/submit", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					message,
					recipient: to,
					visibility,
					song: selectedSong,
					turnstileToken,
					thumbmark,
				}),
			});
			const result = (await response.json()) as {
				slug?: string;
				error?: string;
			};

			if (!response.ok || !result.slug) {
				throw new Error(result.error ?? "Could not publish.");
			}

			setShareId(result.slug);
			goTo("done");
		} catch (error) {
			setPublishError(
				error instanceof Error ? error.message : "Could not publish.",
			);
			setTurnstileToken(null);
			setTurnstileKey((key) => key + 1);
		} finally {
			setPublishing(false);
		}
	};

	const copyLink = async () => {
		try {
			await navigator.clipboard.writeText(shareUrl);
			setCopied(true);
		} catch {
			setCopied(false);
		}
	};

	const reset = () => {
		setMessage("");
		setTo("");
		setVisibility("unlisted");
		setSelectedSong(null);
		setSongQuery("");
		setErrors({});
		setShareId("");
		setCopied(false);
		setTurnstileToken(null);
		setTurnstileKey((key) => key + 1);
		setPublishing(false);
		setPublishError(null);
		goTo("write");
	};

	if (step === "preview" && selectedSong !== null) {
		return (
			<Preview
				message={message}
				song={selectedSong}
				to={to}
				visibility={visibility}
				onEdit={() => goTo("write")}
				onPublish={handlePublish}
				onToken={setTurnstileToken}
				turnstileKey={turnstileKey}
				publishing={publishing}
				canPublish={turnstileToken !== null}
				error={publishError}
			/>
		);
	}

	if (step === "done") {
		return (
			<Done
				shareUrl={shareUrl}
				visibility={visibility}
				copied={copied}
				onCopy={copyLink}
				onReset={reset}
			/>
		);
	}

	return (
		<Page>
			<BackLink />

			<h1 className="display display-page mt-8 max-w-[12em]">
				What&rsquo;s left <em>unsaid?</em>
			</h1>
			<p className="lede mt-5">
				Write something you&rsquo;ve been meaning to say. To someone, to
				yourself, or maybe just to get it out of your head. Whatever it is, this
				is a place for it.
			</p>

			<form
				className="mt-12 space-y-10"
				onSubmit={(event) => {
					event.preventDefault();
					handlePreview();
				}}
			>
				<div>
					<label htmlFor="message" className="eyebrow">
						Your message
					</label>
					<textarea
						id="message"
						value={message}
						onChange={(event) => {
							setMessage(event.target.value);
							setErrors((previous) => ({ ...previous, message: undefined }));
						}}
						maxLength={500}
						rows={6}
						aria-invalid={errors.message !== undefined}
						placeholder="I've been wanting to tell you that..."
						className="field field-area mt-3 min-h-[190px]"
					/>
					<div className="mt-2 flex items-start justify-between gap-4">
						<p className="type-meta font-semibold text-error">
							{errors.message}
						</p>
						<p className="type-meta ml-auto tabular-nums">
							{message.length} / 500
						</p>
					</div>
				</div>

				<div>
					<p className="eyebrow">Find a song that feels right</p>

					{selectedSong === null ? (
						<div className="relative mt-3">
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
								ref={songInputRef}
								type="text"
								autoComplete="off"
								value={songQuery}
								onFocus={() => setSongOpen(true)}
								onChange={(event) => {
									setSongQuery(event.target.value);
									setSongOpen(true);
								}}
								onKeyDown={(event) => {
									if (event.key === "Escape") setSongOpen(false);
								}}
								onBlur={(event) => {
									const next = event.relatedTarget;
									if (
										next instanceof Node &&
										songDropdownRef.current?.contains(next)
									)
										return;
									setSongOpen(false);
								}}
								placeholder="Search song or artist..."
								aria-invalid={errors.song !== undefined}
								className="field h-12 pr-5 pl-11"
							/>

							{songOpen && songQuery.trim().length >= 2 && (
								<div
									ref={songDropdownRef}
									className="note-sheet absolute z-20 mt-2 max-h-[19rem] w-full overflow-auto p-1.5"
								>
									{songLoading ? (
										<p className="px-3 py-6 text-center type-meta">
											Searching...
										</p>
									) : songError ? (
										<p className="px-3 py-6 text-center type-meta text-error">
											Couldn&rsquo;t reach the song library. Try again.
										</p>
									) : songResults.length === 0 ? (
										<p className="px-3 py-6 text-center type-meta">
											No songs match &ldquo;{songQuery.trim()}&rdquo;.
										</p>
									) : (
										<ul>
											{songResults.map((song) => (
												<li key={song.id}>
													<button
														type="button"
														onClick={() => selectSong(song)}
														className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-pill active:bg-pill"
													>
														<SongArt song={song} className="size-9" />
														<span className="min-w-0">
															<span className="type-label block truncate text-ink">
																{song.title}
															</span>
															<span className="type-meta block truncate">
																{song.artist}
															</span>
														</span>
													</button>
												</li>
											))}
										</ul>
									)}
								</div>
							)}
						</div>
					) : (
						<div className="note-sheet song-slip mt-3 flex items-center gap-3 p-3">
							<SongArt song={selectedSong} className="size-14" />
							<div className="min-w-0 flex-1">
								<p className="type-title truncate text-ink">
									{selectedSong.title}
								</p>
								<p className="type-meta truncate">{selectedSong.artist}</p>
							</div>
							<button type="button" onClick={changeSong} className="action-sm">
								Change
							</button>
						</div>
					)}

					<p className="type-meta mt-2">
						Choose a song that says what you can&rsquo;t.
					</p>
					{errors.song !== undefined && (
						<p className="type-meta mt-1 font-semibold text-error">
							{errors.song}
						</p>
					)}
				</div>

				<div>
					<label htmlFor="to" className="eyebrow">
						Who is this for?
					</label>
					<input
						id="to"
						type="text"
						value={to}
						maxLength={80}
						onChange={(event) => setTo(event.target.value)}
						placeholder="Someone special, yourself, or anyone..."
						className="field mt-3 h-12 px-5"
					/>
					<p className="type-meta mt-2">
						Optional. You don&rsquo;t have to reveal who they are.
					</p>
				</div>

				<fieldset>
					<legend className="eyebrow">Share your message</legend>
					<div className="mt-3 grid gap-3 sm:grid-cols-2">
						<label className="choice">
							<input
								type="radio"
								name="visibility"
								value="unlisted"
								checked={visibility === "unlisted"}
								onChange={() => setVisibility("unlisted")}
								className="mt-0.5 size-4 shrink-0 accent-ink"
							/>
							<span>
								<span className="type-small flex flex-wrap items-center gap-2 font-bold text-ink">
									Unlisted
									<span className="type-micro rounded-full bg-pill px-2 py-0.5">
										Default
									</span>
								</span>
								<span className="type-meta mt-1 block">
									Only people with your message link can see it.
								</span>
							</span>
						</label>

						<label className="choice">
							<input
								type="radio"
								name="visibility"
								value="public"
								checked={visibility === "public"}
								onChange={() => setVisibility("public")}
								className="mt-0.5 size-4 shrink-0 accent-ink"
							/>
							<span>
								<span className="type-small block font-bold text-ink">
									Public
								</span>
								<span className="type-meta mt-1 block">
									Your message can appear in the public collection.
								</span>
							</span>
						</label>
					</div>
				</fieldset>

				<div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
					<Capsule type="submit">Preview message</Capsule>
					<p className="type-meta">
						No account needed. Just say what you need to say.
					</p>
				</div>
			</form>
		</Page>
	);
}

function Preview({
	message,
	song,
	to,
	visibility,
	onEdit,
	onPublish,
	onToken,
	turnstileKey,
	publishing,
	canPublish,
	error,
}: {
	message: string;
	song: Song;
	to: string;
	visibility: Visibility;
	onEdit: () => void;
	onPublish: () => void;
	onToken: (token: string | null) => void;
	turnstileKey: number;
	publishing: boolean;
	canPublish: boolean;
	error: string | null;
}) {
	const meta = `${to.trim() === "" ? "Anonymous" : `To ${to.trim()}`} · ${
		visibility === "public" ? "Public" : "Unlisted"
	}`;

	return (
		<Page>
			<p className="eyebrow">Message preview</p>

			<article className="note-sheet taped mt-6 p-6 sm:p-8">
				<p className="serif-quote-lg text-balance">{message}</p>

				<div className="mt-8 flex items-center gap-3 border-t border-ink/10 pt-5">
					<SongArt song={song} className="size-12" />
					<div className="min-w-0">
						<p className="type-title truncate text-ink">{song.title}</p>
						<p className="type-meta truncate">{song.artist}</p>
					</div>
				</div>

				<div className="mt-5 flex items-end justify-between gap-4">
					<p className="type-micro">{meta}</p>
					<span className="stamp shrink-0" aria-hidden="true">
						preview
					</span>
				</div>
			</article>

			<div className="mt-8 max-w-[360px]">
				<Turnstile key={turnstileKey} action="submit" onToken={onToken} />
			</div>

			{error && <p className="type-meta mt-3 text-error">{error}</p>}

			<div className="mt-4 flex flex-wrap items-center gap-5">
				<Capsule onClick={onPublish} disabled={publishing || !canPublish}>
					{publishing ? "Publishing..." : "Publish message"}
				</Capsule>
				<button type="button" onClick={onEdit} className="action">
					Edit message
				</button>
			</div>

			{!canPublish && (
				<p className="type-meta mt-3">
					Complete verification to enable publishing.
				</p>
			)}

			<p className="type-meta mt-5 max-w-[36em]">
				Publishing stores an anonymous cookie and a browser fingerprint signal,
				and Cloudflare Turnstile checks this browser.{" "}
				<a href="/privacy" className="underline">
					Privacy note
				</a>
				.
			</p>
		</Page>
	);
}

function Done({
	shareUrl,
	visibility,
	copied,
	onCopy,
	onReset,
}: {
	shareUrl: string;
	visibility: Visibility;
	copied: boolean;
	onCopy: () => void;
	onReset: () => void;
}) {
	return (
		<Page>
			<p className="eyebrow">Shared</p>

			<h1 className="display display-page mt-5 max-w-[12em]">
				Your message <em>is ready.</em>
			</h1>

			<div className="mt-6">
				<span className="stamp stamp-sent" aria-hidden="true">
					sent
				</span>
			</div>

			<p className="lede mt-5">
				{visibility === "public"
					? "It can now be found in the public collection."
					: "Only people with this link can see it."}
			</p>

			<div className="mt-8 flex flex-col gap-3 sm:flex-row">
				<input
					readOnly
					value={shareUrl}
					aria-label="Message link"
					onClick={(event) => event.currentTarget.select()}
					className="field h-13 min-w-0 flex-1 px-5"
				/>
				<Capsule onClick={onCopy} className="min-w-[140px]">
					{copied ? (
						<>
							<svg
								className="copy-check"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								aria-hidden="true"
							>
								<path
									d="m5 13 4 4L19 7"
									stroke="currentColor"
									strokeWidth="2.4"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							Copied
						</>
					) : (
						"Copy link"
					)}
				</Capsule>
				<span className="sr-only" aria-live="polite">
					{copied ? "Link copied to clipboard" : ""}
				</span>
			</div>

			<p className="type-meta mt-4">
				Keep this link somewhere safe. Anyone with it can read your message.
			</p>

			<div className="mt-10 flex flex-wrap items-center gap-6">
				<a href="/from-someone" className="action">
					Read other messages
				</a>
				<button type="button" onClick={onReset} className="action action-muted">
					Share another
				</button>
			</div>
		</Page>
	);
}

function BackLink() {
	return (
		<a href="/from-someone" className="action-sm action-muted">
			<svg
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				aria-hidden="true"
			>
				<path
					d="M19 12H5m0 0 6-6m-6 6 6 6"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
			Back to messages
		</a>
	);
}

function Page({ children }: { children: ReactNode }) {
	return (
		<div className="page">
			<div className="page-inner step-in">{children}</div>
		</div>
	);
}
