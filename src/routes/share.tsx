import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import { Capsule } from "#/components/capsule";
import { SongArt } from "#/components/song-art";
import type { Song } from "#/data/song";
import { searchSongs } from "#/lib/itunes";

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

	const shareUrl =
		shareId === "" ? "" : `${window.location.origin}/m/${shareId}`;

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
		goTo("preview");
	};

	const handlePublish = () => {
		setShareId(crypto.randomUUID().slice(0, 8));
		goTo("done");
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

			<h1 className="mt-8 max-w-[12em] text-[clamp(38px,5.6vw,72px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
				What&rsquo;s left <span className="text-lead">unsaid?</span>
			</h1>
			<p className="mt-5 max-w-[36em] text-[clamp(17px,1.4vw,19px)] leading-[1.55] text-lead text-pretty">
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
					<label
						htmlFor="message"
						className="text-[13px] font-bold tracking-[0.14em] text-meta uppercase"
					>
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
						className={[
							"mt-3 min-h-[190px] w-full resize-none rounded-[20px] border bg-white/80 px-5 py-4 text-[17px] leading-[1.6] text-ink",
							"transition-colors placeholder:text-ghost focus:bg-white",
							errors.message === undefined
								? "border-ink/10 focus:border-ink/25"
								: "border-error/50",
						].join(" ")}
					/>
					<div className="mt-2 flex items-start justify-between gap-4">
						<p className="text-[13px] font-semibold text-error">
							{errors.message}
						</p>
						<p className="ml-auto text-[12px] tabular-nums text-meta">
							{message.length} / 500
						</p>
					</div>
				</div>

				<div>
					<p className="text-[13px] font-bold tracking-[0.14em] text-meta uppercase">
						Find a song that feels right
					</p>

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
								className={[
									"h-12 w-full rounded-full border bg-white/80 pr-5 pl-11 text-[15px] text-ink",
									"transition-colors placeholder:text-ghost focus:bg-white",
									errors.song === undefined
										? "border-ink/10 focus:border-ink/25"
										: "border-error/50",
								].join(" ")}
							/>

							{songOpen && songQuery.trim().length >= 2 && (
								<div
									ref={songDropdownRef}
									className="absolute z-20 mt-2 max-h-[19rem] w-full overflow-auto rounded-2xl border border-ink/10 bg-white p-1.5 shadow-[0_18px_40px_-18px_rgb(31_27_22/0.35)]"
								>
									{songLoading ? (
										<p className="px-3 py-6 text-center text-[13px] text-meta">
											Searching...
										</p>
									) : songError ? (
										<p className="px-3 py-6 text-center text-[13px] text-error">
											Couldn&rsquo;t reach the song library. Try again.
										</p>
									) : songResults.length === 0 ? (
										<p className="px-3 py-6 text-center text-[13px] text-meta">
											No songs match &ldquo;{songQuery.trim()}&rdquo;.
										</p>
									) : (
										<ul>
											{songResults.map((song) => (
												<li key={song.id}>
													<button
														type="button"
														onClick={() => selectSong(song)}
														className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-pill"
													>
														<SongArt song={song} className="size-9" />
														<span className="min-w-0">
															<span className="block truncate text-[14px] font-semibold text-ink">
																{song.title}
															</span>
															<span className="block truncate text-[12px] text-meta">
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
						<div className="mt-3 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/80 p-3">
							<SongArt song={selectedSong} className="size-14" />
							<div className="min-w-0 flex-1">
								<p className="truncate text-[15px] font-semibold text-ink">
									{selectedSong.title}
								</p>
								<p className="truncate text-[13px] text-meta">
									{selectedSong.artist}
								</p>
							</div>
							<button
								type="button"
								onClick={changeSong}
								className="cursor-pointer rounded-full px-3 py-2 text-[13px] font-bold text-meta transition-colors hover:bg-pill hover:text-ink"
							>
								Change
							</button>
						</div>
					)}

					<p className="mt-2 text-[13px] text-meta">
						Choose a song that says what you can&rsquo;t.
					</p>
					{errors.song !== undefined && (
						<p className="mt-1 text-[13px] font-semibold text-error">
							{errors.song}
						</p>
					)}
				</div>

				<div>
					<label
						htmlFor="to"
						className="text-[13px] font-bold tracking-[0.14em] text-meta uppercase"
					>
						Who is this for?
					</label>
					<input
						id="to"
						type="text"
						value={to}
						maxLength={80}
						onChange={(event) => setTo(event.target.value)}
						placeholder="Someone special, yourself, or anyone..."
						className="mt-3 h-12 w-full rounded-full border border-ink/10 bg-white/80 px-5 text-[15px] text-ink transition-colors placeholder:text-ghost focus:border-ink/25 focus:bg-white"
					/>
					<p className="mt-2 text-[13px] text-meta">
						Optional. You don&rsquo;t have to reveal who they are.
					</p>
				</div>

				<fieldset>
					<legend className="text-[13px] font-bold tracking-[0.14em] text-meta uppercase">
						Share your message
					</legend>
					<div className="mt-3 grid gap-3 sm:grid-cols-2">
						<label className="flex cursor-pointer gap-3 rounded-2xl border border-ink/10 bg-white/55 p-4 transition-colors has-[:checked]:border-ink/25 has-[:checked]:bg-white">
							<input
								type="radio"
								name="visibility"
								value="unlisted"
								checked={visibility === "unlisted"}
								onChange={() => setVisibility("unlisted")}
								className="mt-0.5 size-4 shrink-0 accent-ink"
							/>
							<span>
								<span className="flex flex-wrap items-center gap-2 text-[14px] font-bold text-ink">
									Unlisted
									<span className="rounded-full bg-pill px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] text-meta uppercase">
										Default
									</span>
								</span>
								<span className="mt-1 block text-[13px] leading-5 text-meta">
									Only people with your message link can see it.
								</span>
							</span>
						</label>

						<label className="flex cursor-pointer gap-3 rounded-2xl border border-ink/10 bg-white/55 p-4 transition-colors has-[:checked]:border-ink/25 has-[:checked]:bg-white">
							<input
								type="radio"
								name="visibility"
								value="public"
								checked={visibility === "public"}
								onChange={() => setVisibility("public")}
								className="mt-0.5 size-4 shrink-0 accent-ink"
							/>
							<span>
								<span className="block text-[14px] font-bold text-ink">
									Public
								</span>
								<span className="mt-1 block text-[13px] leading-5 text-meta">
									Your message can appear in the public collection.
								</span>
							</span>
						</label>
					</div>
				</fieldset>

				<div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
					<Capsule type="submit">Preview message</Capsule>
					<p className="text-[13px] text-meta">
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
}: {
	message: string;
	song: Song;
	to: string;
	visibility: Visibility;
	onEdit: () => void;
	onPublish: () => void;
}) {
	const meta = `${to.trim() === "" ? "Anonymous" : `To ${to.trim()}`} · ${
		visibility === "public" ? "Public" : "Unlisted"
	}`;

	return (
		<Page>
			<p className="text-[12px] font-bold tracking-[0.14em] text-meta uppercase">
				Message preview
			</p>

			<article className="mt-5 rounded-[28px] border border-ink/[0.08] bg-white/85 p-6 shadow-[0_1px_1px_rgb(31_27_22/0.04),0_28px_56px_-36px_rgb(31_27_22/0.4)] sm:p-8">
				<p className="text-[clamp(22px,3vw,32px)] leading-[1.35] font-semibold tracking-[-0.02em] text-balance">
					{message}
				</p>

				<div className="mt-8 flex items-center gap-3 border-t border-ink/[0.08] pt-5">
					<SongArt song={song} className="size-12" />
					<div className="min-w-0">
						<p className="truncate text-[15px] font-semibold text-ink">
							{song.title}
						</p>
						<p className="truncate text-[13px] text-meta">{song.artist}</p>
					</div>
				</div>

				<p className="mt-5 text-[12px] font-semibold tracking-[0.06em] text-meta uppercase">
					{meta}
				</p>
			</article>

			<div className="mt-8 flex flex-wrap items-center gap-5">
				<Capsule onClick={onPublish}>Publish message</Capsule>
				<button
					type="button"
					onClick={onEdit}
					className="inline-flex min-h-11 cursor-pointer items-center px-1 text-[15px] font-bold text-ink transition-colors hover:text-meta"
				>
					Edit message
				</button>
			</div>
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
			<p className="text-[12px] font-bold tracking-[0.14em] text-meta uppercase">
				Shared
			</p>

			<h1 className="mt-5 max-w-[12em] text-[clamp(38px,5.6vw,72px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
				Your message <span className="text-lead">is ready.</span>
			</h1>
			<p className="mt-5 max-w-[34em] text-[clamp(17px,1.4vw,19px)] leading-[1.55] text-lead text-pretty">
				{visibility === "public"
					? "It can now be found in the public collection."
					: "Only people with this link can see it."}
			</p>

			<div className="mt-8 flex flex-col gap-3 sm:flex-row">
				<input
					readOnly
					value={shareUrl}
					aria-label="Message link"
					className="h-13 min-w-0 flex-1 rounded-full border border-ink/10 bg-white/80 px-5 text-[13px] text-meta"
				/>
				<Capsule onClick={onCopy}>{copied ? "Copied" : "Copy link"}</Capsule>
			</div>

			<p className="mt-4 text-[13px] text-meta">
				Keep this link somewhere safe. Anyone with it can read your message.
			</p>

			<div className="mt-10 flex flex-wrap items-center gap-6">
				<a
					href="/from-someone"
					className="inline-flex min-h-11 items-center text-[15px] font-bold text-ink no-underline transition-colors hover:text-meta"
				>
					Read other messages
				</a>
				<button
					type="button"
					onClick={onReset}
					className="inline-flex min-h-11 cursor-pointer items-center text-[15px] font-bold text-meta transition-colors hover:text-ink"
				>
					Share another
				</button>
			</div>
		</Page>
	);
}

function BackLink() {
	return (
		<a
			href="/from-someone"
			className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-meta no-underline transition-colors hover:text-ink"
		>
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
		<div className="min-h-[calc(100svh-var(--header-h))] bg-[linear-gradient(180deg,#fbf7f0_0%,#f1ebfa_100%)]">
			<div className="mx-auto w-full max-w-[760px] px-[var(--gutter)] pt-12 pb-24">
				{children}
			</div>
		</div>
	);
}
