import {
	boolean,
	index,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import type { Song } from "#/data/song";

export const actorStatus = pgEnum("actor_status", ["active", "banned"]);
export const submissionVisibility = pgEnum("submission_visibility", [
	"public",
	"unlisted",
]);
export const submissionStatus = pgEnum("submission_status", [
	"published",
	"hidden",
]);
export const reportReason = pgEnum("report_reason", [
	"hate",
	"gambling",
	"harassment",
	"spam",
	"other",
]);
export const reportStatus = pgEnum("report_status", [
	"open",
	"resolved",
	"dismissed",
]);

export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text("image"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", {
		withTimezone: true,
	}),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
		withTimezone: true,
	}),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});

export const actors = pgTable("actors", {
	id: uuid("id").defaultRandom().primaryKey(),
	tokenHash: text("token_hash").notNull().unique(),
	thumbmarkHash: text("thumbmark_hash"),
	status: actorStatus("status").default("active").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	bannedAt: timestamp("banned_at", { withTimezone: true }),
});

export const submissions = pgTable(
	"submissions",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		actorId: uuid("actor_id")
			.notNull()
			.references(() => actors.id, { onDelete: "restrict" }),
		message: text("message").notNull(),
		recipient: text("recipient"),
		song: jsonb("song").$type<Song>().notNull(),
		visibility: submissionVisibility("visibility").notNull(),
		status: submissionStatus("status").default("published").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		hiddenAt: timestamp("hidden_at", { withTimezone: true }),
		hiddenBy: text("hidden_by").references(() => user.id, {
			onDelete: "set null",
		}),
	},
	(table) => [
		index("submissions_actor_idx").on(table.actorId),
		index("submissions_status_created_idx").on(table.status, table.createdAt),
		index("submissions_visibility_status_idx").on(
			table.visibility,
			table.status,
		),
	],
);

export const reports = pgTable(
	"reports",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		submissionId: uuid("submission_id")
			.notNull()
			.references(() => submissions.id, { onDelete: "restrict" }),
		reporterActorId: uuid("reporter_actor_id")
			.notNull()
			.references(() => actors.id, { onDelete: "restrict" }),
		reason: reportReason("reason").notNull(),
		status: reportStatus("status").default("open").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		resolvedAt: timestamp("resolved_at", { withTimezone: true }),
		resolvedBy: text("resolved_by").references(() => user.id, {
			onDelete: "set null",
		}),
	},
	(table) => [
		uniqueIndex("reports_submission_reporter_unique").on(
			table.submissionId,
			table.reporterActorId,
		),
		index("reports_status_created_idx").on(table.status, table.createdAt),
		index("reports_submission_idx").on(table.submissionId),
	],
);

export type Actor = typeof actors.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type Report = typeof reports.$inferSelect;
