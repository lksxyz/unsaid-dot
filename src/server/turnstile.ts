export type TurnstileAction = "submit" | "report";

type SiteverifyResponse = {
	success?: boolean;
	action?: string;
	"error-codes"?: string[];
};

export async function verifyTurnstile(
	request: Request,
	token: unknown,
	action: TurnstileAction,
) {
	if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
		return false;
	}

	const secret = process.env.TURNSTILE_SECRET_KEY;
	if (!secret) return false;

	const ip =
		request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
		request.headers.get("cf-connecting-ip");

	const body = new URLSearchParams({
		secret,
		response: token,
		idempotency_key: crypto.randomUUID(),
	});
	if (ip) body.set("remoteip", ip);

	try {
		const response = await fetch(
			"https://challenges.cloudflare.com/turnstile/v0/siteverify",
			{ method: "POST", body },
		);
		if (!response.ok) return false;

		const result = (await response.json()) as SiteverifyResponse;
		if (!result.success) return false;
		if (result.action && result.action !== action) return false;

		return true;
	} catch {
		return false;
	}
}
