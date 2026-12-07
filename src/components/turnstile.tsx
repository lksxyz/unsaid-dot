import { useEffect, useRef, useState } from "react";

type TurnstileOptions = {
	sitekey: string;
	action?: string;
	size?: "normal" | "compact" | "flexible";
	theme?: "light" | "dark" | "auto";
	callback?: (token: string) => void;
	"expired-callback"?: () => void;
	"error-callback"?: () => void;
};

type TurnstileApi = {
	render: (element: HTMLElement, options: TurnstileOptions) => string;
	reset: (widgetId?: string) => void;
	remove: (widgetId: string) => void;
};

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstile() {
	if (window.turnstile) return Promise.resolve();
	if (scriptPromise) return scriptPromise;

	const { promise, resolve, reject } = Promise.withResolvers<void>();
	const script = document.createElement("script");
	script.src =
		"https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
	script.async = true;
	script.defer = true;
	script.onload = () => resolve();
	script.onerror = () => reject(new Error("Turnstile failed to load"));
	document.head.appendChild(script);
	scriptPromise = promise;

	return promise;
}

export function Turnstile({
	action,
	onToken,
}: {
	action: "submit" | "report";
	onToken: (token: string | null) => void;
}) {
	const container = useRef<HTMLDivElement>(null);
	const widgetId = useRef<string | null>(null);
	const tokenCallback = useRef(onToken);
	tokenCallback.current = onToken;
	const [failed, setFailed] = useState(false);

	const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

	useEffect(() => {
		if (!siteKey) {
			tokenCallback.current(null);
			return;
		}

		let cancelled = false;
		setFailed(false);

		loadTurnstile()
			.then(() => {
				if (cancelled || !container.current || !window.turnstile) return;

				widgetId.current = window.turnstile.render(container.current, {
					sitekey: siteKey,
					action,
					size: "flexible",
					theme: "light",
					callback: (token) => tokenCallback.current(token),
					"expired-callback": () => tokenCallback.current(null),
					"error-callback": () => {
						tokenCallback.current(null);
						if (!cancelled) setFailed(true);
					},
				});
			})
			.catch(() => {
				tokenCallback.current(null);
				if (!cancelled) setFailed(true);
			});

		return () => {
			cancelled = true;
			if (widgetId.current && window.turnstile) {
				window.turnstile.remove(widgetId.current);
			}
			widgetId.current = null;
		};
	}, [action]);

	if (!siteKey) {
		return (
			<p className="type-meta">
				Verification is not configured. Set VITE_TURNSTILE_SITE_KEY.
			</p>
		);
	}

	return (
		<div>
			<div ref={container} className="min-h-[65px] w-full" />
			{failed && (
				<p className="type-meta mt-2 text-error">
					Verification couldn&rsquo;t load. Turn off tracker blockers or reload
					the page, then try again.
				</p>
			)}
		</div>
	);
}
