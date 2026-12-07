import { createFileRoute } from "@tanstack/react-router";
import { handleSubmit } from "#/server/write";

export const Route = createFileRoute("/api/submit")({
	server: {
		handlers: {
			POST: ({ request }) => handleSubmit(request),
		},
	},
});
