import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { Capsule } from "#/components/capsule";

const links = [
	{ label: "From someone", href: "/from-someone" },
	{ label: "About", href: "/about" },
] as const;

export function SiteHeader() {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const [scrolled, setScrolled] = useState(false);
	const [hidden, setHidden] = useState(false);

	useEffect(() => {
		let lastY = window.scrollY;
		let frame = 0;

		const update = () => {
			frame = 0;
			const y = window.scrollY;
			setScrolled(y > 8);
			setHidden(y > 120 && y > lastY);
			lastY = y;
		};

		const onScroll = () => {
			if (frame === 0) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener("scroll", onScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame !== 0) cancelAnimationFrame(frame);
		};
	}, []);

	const lastPath = useRef(pathname);

	useEffect(() => {
		if (lastPath.current === pathname) return;
		lastPath.current = pathname;
		setHidden(false);
	}, [pathname]);

	return (
		<>
			<a
				href="#main"
				className="fixed top-[calc(12px+env(safe-area-inset-top))] left-3 z-60 -translate-y-[200%] rounded-[10px] bg-ink px-3.5 py-2.5 text-sm font-semibold text-paper transition-transform focus:translate-y-0"
			>
				Skip to content
			</a>

			<header
				className={[
					"fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b pt-[env(safe-area-inset-top)] backdrop-blur-[22px] backdrop-saturate-[1.5]",
					"transition-[background-color,border-color,transform] duration-[400ms] ease-[var(--ease-out)] motion-reduce:transition-none",
					scrolled
						? "border-ink/10 bg-paper/70"
						: "border-transparent bg-transparent",
					hidden ? "-translate-y-full" : "translate-y-0",
				].join(" ")}
			>
				<div className="mx-auto flex h-full w-full max-w-[var(--page-max)] items-center gap-6 px-[var(--gutter)]">
					<Link
						to="/"
						aria-label="Unsaid, home"
						className="wordmark inline-flex items-baseline text-ink no-underline"
					>
						Unsaid
						<span aria-hidden="true" className="text-accent">
							.
						</span>
					</Link>

					<nav
						aria-label="Sections"
						className="ml-auto hidden items-center gap-1 min-[761px]:flex"
					>
						{links.map((link) => {
							const current = pathname === link.href;

							return (
								<a
									key={link.href}
									href={link.href}
									aria-current={current ? "page" : undefined}
									className={[
										"inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold no-underline transition-[color,background-color,transform] duration-200 active:scale-[0.97] active:duration-100",
										current
											? "text-ink"
											: "text-meta hover:bg-pill hover:text-ink",
									].join(" ")}
								>
									{link.label}
								</a>
							);
						})}
					</nav>

					<Capsule href="/share" size="sm" className="ml-auto min-[761px]:ml-0">
						Share your unsaid
					</Capsule>
				</div>
			</header>
		</>
	);
}
