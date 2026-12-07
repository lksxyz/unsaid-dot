import {
	createFileRoute,
	Link,
	redirect,
	useRouter,
} from "@tanstack/react-router";
import { useState } from "react";

import { authClient } from "#/lib/auth-client";
import {
	getDashboardData,
	setActorBanned,
	setReportStatus,
	setSubmissionHidden,
} from "#/server/moderation";
import { getOwnerSession } from "#/server/owner";

export const Route = createFileRoute("/admin")({
	beforeLoad: async () => {
		const session = await getOwnerSession();
		if (!session) throw redirect({ to: "/login" });
		return { user: session.user };
	},
	loader: () => getDashboardData(),
	component: Admin,
});

const REASON_LABELS: Record<string, string> = {
	hate: "Hate or racism",
	gambling: "Gambling",
	harassment: "Harassment",
	spam: "Spam",
	other: "Other",
};

function excerpt(value: string) {
	return value.length > 180 ? `${value.slice(0, 177)}...` : value;
}

function Admin() {
	const data = Route.useLoaderData();
	const router = useRouter();
	const [pending, setPending] = useState<string | null>(null);
	const [error, setError] = useState("");

	const run = async (key: string, action: () => Promise<unknown>) => {
		setPending(key);
		setError("");
		try {
			await action();
			await router.invalidate();
		} catch {
			setError("That moderation action failed.");
		} finally {
			setPending(null);
		}
	};

	const signOut = async () => {
		await authClient.signOut();
		await router.invalidate();
		await router.navigate({ to: "/login" });
	};

	const reports = [...data.reports].sort((left, right) => {
		if (left.status === right.status) return 0;
		if (left.status === "open") return -1;
		if (right.status === "open") return 1;
		return 0;
	});

	return (
		<div className="page">
			<div className="page-inner page-inner-wide step-in">
				<header className="flex flex-wrap items-end justify-between gap-6">
					<div>
						<p className="eyebrow">Owner dashboard</p>
						<h1 className="display display-page mt-4">
							The <em>queue.</em>
						</h1>
						<p className="type-meta mt-3">{data.owner.email}</p>
					</div>

					<button type="button" onClick={signOut} className="action-sm">
						Sign out
					</button>
				</header>

				<div className="mt-10 grid gap-4 sm:grid-cols-3">
					<div className="note-card p-5">
						<p className="type-micro">Open reports</p>
						<p className="display mt-2 text-[40px] leading-none">
							{data.stats.openReports}
						</p>
					</div>
					<div className="note-card p-5">
						<p className="type-micro">Hidden messages</p>
						<p className="display mt-2 text-[40px] leading-none">
							{data.stats.hiddenSubmissions}
						</p>
					</div>
					<div className="note-card p-5">
						<p className="type-micro">Banned browsers</p>
						<p className="display mt-2 text-[40px] leading-none">
							{data.stats.bannedActors}
						</p>
					</div>
				</div>

				{error && <p className="type-meta mt-4 text-error">{error}</p>}

				<section className="mt-12" aria-labelledby="reports-heading">
					<div className="flex items-end justify-between gap-4">
						<h2 id="reports-heading" className="display display-section">
							Reports
						</h2>
						<p className="type-meta">{reports.length} total</p>
					</div>

					{reports.length === 0 ? (
						<p className="type-meta mt-4">No reports yet.</p>
					) : (
						<div className="mt-5 grid gap-4 lg:grid-cols-2">
							{reports.map((report) => (
								<article key={report.id} className="note-sheet p-5">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="type-micro">
											{REASON_LABELS[report.reason] ?? report.reason}
										</span>
										<span className="type-micro">{report.status}</span>
									</div>

									<p className="type-small mt-3 text-ink/85">
										{excerpt(report.message)}
									</p>

									<p className="type-meta mt-3">
										{report.visibility} · message {report.submissionStatus} ·
										reporter {report.reporterStatus}
									</p>

									<div className="mt-4 flex flex-wrap items-center gap-4">
										{report.submissionStatus === "published" && (
											<Link
												to="/m/$slug"
												params={{ slug: report.slug }}
												className="action-sm"
											>
												Open
											</Link>
										)}

										{report.status === "open" && (
											<>
												<button
													type="button"
													className="action-sm"
													disabled={pending !== null}
													onClick={() =>
														run(`resolve-${report.id}`, () =>
															setReportStatus({
																data: {
																	reportId: report.id,
																	status: "resolved",
																},
															}),
														)
													}
												>
													Resolve
												</button>
												<button
													type="button"
													className="action-sm action-muted"
													disabled={pending !== null}
													onClick={() =>
														run(`dismiss-${report.id}`, () =>
															setReportStatus({
																data: {
																	reportId: report.id,
																	status: "dismissed",
																},
															}),
														)
													}
												>
													Dismiss
												</button>
											</>
										)}

										{report.submissionStatus === "published" && (
											<button
												type="button"
												className="action-sm action-muted"
												disabled={pending !== null}
												onClick={() =>
													run(`hide-${report.id}`, () =>
														setSubmissionHidden({
															data: {
																submissionId: report.submissionId,
																hidden: true,
															},
														}),
													)
												}
											>
												Hide message
											</button>
										)}

										{report.authorStatus === "active" && (
											<button
												type="button"
												className="action-sm text-accent"
												disabled={pending !== null}
												onClick={() =>
													run(`ban-${report.authorId}`, () =>
														setActorBanned({
															data: {
																actorId: report.authorId,
																banned: true,
															},
														}),
													)
												}
											>
												Ban author
											</button>
										)}
									</div>
								</article>
							))}
						</div>
					)}
				</section>

				<section className="mt-14" aria-labelledby="submissions-heading">
					<div className="flex items-end justify-between gap-4">
						<h2 id="submissions-heading" className="display display-section">
							Submissions
						</h2>
						<p className="type-meta">{data.submissions.length} shown</p>
					</div>

					<div className="mt-5 grid gap-4 lg:grid-cols-2">
						{data.submissions.map((submission) => (
							<article key={submission.id} className="note-sheet p-5">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<span className="type-micro">
										{submission.visibility} · {submission.status}
									</span>
									<span className="type-micro">
										{submission.reportCount} open reports
									</span>
								</div>

								<p className="type-small mt-3 text-ink/85">
									{excerpt(submission.message)}
								</p>

								<p className="type-meta mt-3">
									author {submission.actorId.slice(0, 8)} ·{" "}
									{submission.actorStatus}
									{submission.linkedActors > 0
										? ` · ${submission.linkedActors} linked browser${
												submission.linkedActors === 1 ? "" : "s"
											}`
										: ""}
								</p>

								<div className="mt-4 flex flex-wrap items-center gap-4">
									{submission.status === "published" && (
										<Link
											to="/m/$slug"
											params={{ slug: submission.slug }}
											className="action-sm"
										>
											Open
										</Link>
									)}

									<button
										type="button"
										className="action-sm"
										disabled={pending !== null}
										onClick={() =>
											run(`visibility-${submission.id}`, () =>
												setSubmissionHidden({
													data: {
														submissionId: submission.id,
														hidden: submission.status === "published",
													},
												}),
											)
										}
									>
										{submission.status === "published" ? "Hide" : "Unhide"}
									</button>

									<button
										type="button"
										className={
											submission.actorStatus === "active"
												? "action-sm text-accent"
												: "action-sm"
										}
										disabled={pending !== null}
										onClick={() =>
											run(`ban-actor-${submission.actorId}`, () =>
												setActorBanned({
													data: {
														actorId: submission.actorId,
														banned: submission.actorStatus === "active",
													},
												}),
											)
										}
									>
										{submission.actorStatus === "active"
											? "Ban author"
											: "Unban author"}
									</button>
								</div>
							</article>
						))}
					</div>
				</section>
			</div>
		</div>
	);
}
