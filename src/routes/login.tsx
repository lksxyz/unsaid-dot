import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { authClient } from "#/lib/auth-client";
import { getOwnerSession } from "#/server/owner";

export const Route = createFileRoute("/login")({
	beforeLoad: async () => {
		const session = await getOwnerSession();
		if (session) throw redirect({ to: "/admin" });
	},
	component: Login,
});

function Login() {
	const router = useRouter();
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	const signIn = async () => {
		setLoading(true);
		setError("");

		try {
			await authClient.signIn.social({
				provider: "google",
				callbackURL: "/admin",
			});
			router.invalidate();
		} catch {
			setError("This dashboard is private.");
			setLoading(false);
		}
	};

	return (
		<div className="page">
			<div className="page-inner step-in">
				<p className="eyebrow">Owner only</p>
				<h1 className="display display-page mt-4 max-w-[10em]">
					Moderation <em>door.</em>
				</h1>
				<p className="lede mt-5">
					Sign in with the single Google account that runs this site. Visitors
					never sign in, and no other account is accepted.
				</p>

				<div className="note-sheet mt-10 max-w-[420px] p-6">
					<button
						type="button"
						onClick={signIn}
						disabled={loading}
						className="action"
					>
						{loading ? "Opening Google..." : "Continue with Google"}
					</button>
					{error && <p className="type-meta mt-3 text-error">{error}</p>}
					<p className="type-meta mt-4">
						The allowlist is enforced on the server. A different Google account
						will be rejected even if it completes the flow.
					</p>
				</div>

				<p className="type-meta mt-8">
					<a href="/" className="underline">
						Back to Unsaid
					</a>
				</p>
			</div>
		</div>
	);
}
