import { createServerFn } from "@tanstack/react-start";

import type { Song } from "#/data/song";

// Dynamic imports keep .server modules out of the client bundle. Start's
// import protection rejects a static import from a route-reachable module.
export type SubmissionView = {
	id: string;
	slug: string;
	message: string;
	recipient: string | null;
	song: Song;
	visibility: "public" | "unlisted";
	createdAt: string;
};

export const getPublicSubmissions = createServerFn({ method: "GET" }).handler(
	async () => {
		const { listPublicSubmissions } = await import(
			"#/server/submissions.server"
		);
		return listPublicSubmissions();
	},
);

export const getSubmissionBySlug = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		const { findSubmissionBySlug } = await import(
			"#/server/submissions.server"
		);
		return findSubmissionBySlug(data.slug);
	});
