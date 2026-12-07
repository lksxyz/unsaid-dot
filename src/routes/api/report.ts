import { createFileRoute } from "@tanstack/react-router";
import { handleReport } from "#/server/write";

export const Route = createFileRoute("/api/report")({
	server: {
		handlers: {
			POST: ({ request }) => handleReport(request),
		},
	},
});
