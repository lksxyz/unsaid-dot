import { createServerFn } from "@tanstack/react-start";

// Dynamic import keeps the .server module out of the client bundle. Start's
// import protection rejects a static import from a route-reachable module.
export const getOwnerSession = createServerFn({ method: "GET" }).handler(
	async () => {
		const { getOwnerSessionData } = await import("#/server/owner.server");
		return getOwnerSessionData();
	},
);
