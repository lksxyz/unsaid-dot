import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "#/lib/auth";
import { OWNER_EMAIL } from "#/lib/owner";

export async function requireOwner() {
	const session = await auth.api.getSession({
		headers: getRequestHeaders(),
	});

	if (!session || session.user.email.toLowerCase() !== OWNER_EMAIL) {
		throw new Error("Unauthorized");
	}

	return session;
}

export async function getOwnerSessionData() {
	const session = await auth.api.getSession({
		headers: getRequestHeaders(),
	});

	if (!session || session.user.email.toLowerCase() !== OWNER_EMAIL) {
		return null;
	}

	return {
		user: {
			id: session.user.id,
			name: session.user.name,
			email: session.user.email,
			image: session.user.image ?? null,
		},
	};
}
