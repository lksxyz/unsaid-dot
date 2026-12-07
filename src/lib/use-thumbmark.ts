import { useEffect, useState } from "react";

export function useThumbmark() {
	const [thumbmark, setThumbmark] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;

		import("@thumbmarkjs/thumbmarkjs")
			.then(({ Thumbmark }) => {
				const client = new Thumbmark({ logging: false });
				return client.get();
			})
			.then((result) => {
				if (!cancelled) setThumbmark(result.thumbmark || null);
			})
			.catch(() => {
				if (!cancelled) setThumbmark(null);
			});

		return () => {
			cancelled = true;
		};
	}, []);

	return thumbmark;
}
