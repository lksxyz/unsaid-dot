import { eq } from "drizzle-orm";
import { db } from "#/db";
import { actors } from "#/db/schema";

const COOKIE_NAME = "unsaid_actor";
const PEPPER =
	process.env.ACTOR_PEPPER ??
	process.env.BETTER_AUTH_SECRET ??
	"unsaid-development-actor-pepper";

let keyPromise: Promise<CryptoKey> | null = null;

function hmacKey() {
	if (!keyPromise) {
		keyPromise = crypto.subtle.importKey(
			"raw",
			new TextEncoder().encode(PEPPER),
			{ name: "HMAC", hash: "SHA-256" },
			false,
			["sign"],
		);
	}
	return keyPromise;
}

export async function hashValue(value: string) {
	const signature = await crypto.subtle.sign(
		"HMAC",
		await hmacKey(),
		new TextEncoder().encode(value),
	);

	return Array.from(new Uint8Array(signature))
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("");
}

function readCookie(request: Request, name: string) {
	const header = request.headers.get("cookie");
	if (!header) return null;

	for (const part of header.split(";")) {
		const [key, ...value] = part.trim().split("=");
		if (key === name) return decodeURIComponent(value.join("="));
	}

	return null;
}

function cookieHeader(token: string) {
	const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
	return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`;
}

export async function resolveActor(request: Request, thumbmark: string | null) {
	const token = readCookie(request, COOKIE_NAME);
	const thumbmarkHash = thumbmark ? await hashValue(thumbmark) : null;

	if (token) {
		const [existing] = await db
			.select()
			.from(actors)
			.where(eq(actors.tokenHash, await hashValue(token)))
			.limit(1);

		if (existing) {
			const [updated] = await db
				.update(actors)
				.set({
					lastSeenAt: new Date(),
					...(thumbmarkHash ? { thumbmarkHash } : {}),
				})
				.where(eq(actors.id, existing.id))
				.returning();

			return { actor: updated, cookie: null };
		}
	}

	const newToken = Buffer.from(
		crypto.getRandomValues(new Uint8Array(32)),
	).toString("base64url");

	const [created] = await db
		.insert(actors)
		.values({
			tokenHash: await hashValue(newToken),
			thumbmarkHash,
		})
		.returning();

	return { actor: created, cookie: cookieHeader(newToken) };
}
