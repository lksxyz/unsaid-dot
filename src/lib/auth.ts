import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { db } from "#/db";
import * as schema from "#/db/schema";
import { OWNER_EMAIL } from "#/lib/owner";

const google =
	process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
		? {
				google: {
					clientId: process.env.GOOGLE_CLIENT_ID,
					clientSecret: process.env.GOOGLE_CLIENT_SECRET,
				},
			}
		: undefined;

const trustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
	.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

export const auth = betterAuth({
	appName: "Unsaid",
	baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
	secret:
		process.env.BETTER_AUTH_SECRET ??
		"unsaid-development-secret-change-before-deploy",
	database: drizzleAdapter(db, { provider: "pg", schema }),
	emailAndPassword: { enabled: false },
	socialProviders: google,
	trustedOrigins,
	databaseHooks: {
		user: {
			create: {
				before: async (user) => {
					if (user.email.toLowerCase() !== OWNER_EMAIL) return false;
					return { data: user };
				},
			},
		},
	},
	plugins: [tanstackStartCookies()],
});
