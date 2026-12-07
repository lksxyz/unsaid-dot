import { createFileRoute } from "@tanstack/react-router";

import { Capsule } from "#/components/capsule";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<section
			className="relative isolate overflow-hidden"
			aria-labelledby="hero-title"
		>
			<HeroBackdrop />

			<div className="relative z-10 mx-auto flex min-h-[calc(100svh-var(--header-h))] w-full max-w-[1280px] flex-col justify-center px-[var(--gutter)] pt-16 pb-20">
				<h1
					id="hero-title"
					className="rise-in mt-6 max-w-[10em] text-[clamp(40px,7.6vw,112px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance"
					style={{ animationDelay: "0.15s" }}
				>
					<span className="text-lead">Some</span>{" "}
					<span className="whitespace-nowrap text-ink">
						feelings
						<span
							aria-hidden="true"
							className="ml-[0.12em] inline-grid size-[0.8em] -rotate-[30deg] place-items-center rounded-[0.22em] bg-white align-[-0.05em] shadow-[0_0.04em_0.12em_rgb(31_27_22/0.16),inset_0_0_0_1px_rgb(31_27_22/0.05)]"
						>
							<img
								src="/heart.png"
								alt=""
								className="size-[62%] object-contain"
							/>
						</span>
					</span>{" "}
					<span className="text-lead">deserve to be</span> said
					<span
						aria-hidden="true"
						className="bg-gradient-to-br from-[#b7aef0] to-[#6f5fd6] bg-clip-text text-transparent"
					>
						.
					</span>
					<span
						aria-hidden="true"
						className="ml-[0.14em] inline-grid size-[0.8em] rotate-[30deg] place-items-center rounded-[0.22em] bg-white align-[-0.05em] shadow-[0_0.04em_0.12em_rgb(31_27_22/0.16),inset_0_0_0_1px_rgb(31_27_22/0.05)]"
					>
						<img
							src="/silence.png"
							alt=""
							className="size-[68%] object-contain"
						/>
					</span>
				</h1>

				<p
					className="rise-in mt-7 max-w-[34em] text-[clamp(17px,1.4vw,20px)] leading-[1.55] text-lead text-pretty"
					style={{ animationDelay: "0.35s" }}
				>
					For the words left <span className="text-ink font-bold">unsaid</span>,
					the <span className="text-ink font-bold">moments</span> that stay with
					us, and the <span className="text-ink font-bold">feelings</span> that
					never quite fade. Put them into a message, find the{" "}
					<span className="text-ink font-bold">song</span> that feels right, and
					give those <span className="text-ink font-bold">feelings</span> a
					place to be heard.
				</p>

				<div
					className="rise-in mt-10 flex flex-wrap items-center gap-5"
					style={{ animationDelay: "0.45s" }}
				>
					<Capsule href="/share">Share your unsaid</Capsule>

					<a
						href="/from-someone"
						className="group inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-ink no-underline"
					>
						From someone
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							aria-hidden="true"
							className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
						>
							<path
								d="M7 17 17 7M9 7h8v8"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</a>
				</div>
			</div>
		</section>
	);
}

function HeroBackdrop() {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#fbf7f0_0%,#f1ebfa_100%)]"
		/>
	);
}
