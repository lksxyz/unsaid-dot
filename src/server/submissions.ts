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

export type SubmissionsPage = {
	items: SubmissionView[];
	nextCursor: string | null;
};

type PageInput = { cursor?: string; limit?: number };

export const getPublicSubmissions = createServerFn({ method: "GET" })
	.validator((data: PageInput | undefined): PageInput => data ?? {})
	.handler(async ({ data }) => {
		const { listPublicSubmissions } = await import(
			"#/server/submissions.server"
		);
		return listPublicSubmissions(data);
	});

export const getSubmissionBySlug = createServerFn({ method: "GET" })
	.validator((data: { slug: string }) => data)
	.handler(async ({ data }) => {
		const { findSubmissionBySlug } = await import(
			"#/server/submissions.server"
		);
		return findSubmissionBySlug(data.slug);
	});
