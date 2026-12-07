import { createServerFn } from "@tanstack/react-start";

// Dynamic imports keep .server modules out of the client bundle. Start's
// import protection rejects a static import from a route-reachable module.
export const getDashboardData = createServerFn({ method: "GET" }).handler(
	async () => {
		const { getDashboard } = await import("#/server/moderation.server");
		return getDashboard();
	},
);

export const setSubmissionHidden = createServerFn({ method: "POST" })
	.validator((data: { submissionId: string; hidden: boolean }) => data)
	.handler(async ({ data }) => {
		const { hideSubmission } = await import("#/server/moderation.server");
		return hideSubmission(data.submissionId, data.hidden);
	});

export const setActorBanned = createServerFn({ method: "POST" })
	.validator((data: { actorId: string; banned: boolean }) => data)
	.handler(async ({ data }) => {
		const { banActor } = await import("#/server/moderation.server");
		return banActor(data.actorId, data.banned);
	});

export const setReportStatus = createServerFn({ method: "POST" })
	.validator(
		(data: { reportId: string; status: "open" | "resolved" | "dismissed" }) =>
			data,
	)
	.handler(async ({ data }) => {
		const { resolveReport } = await import("#/server/moderation.server");
		return resolveReport(data.reportId, data.status);
	});
