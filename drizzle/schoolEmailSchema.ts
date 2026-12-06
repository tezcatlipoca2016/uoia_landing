import {
  bigint,
  index,
  mediumtext,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

/** Incoming messages/files stay at Resend. Only staff-authored replies are stored locally. */
export const schoolEmailReplies = mysqlTable(
  "school_email_replies",
  {
    requestId: varchar("requestId", { length: 36 }).primaryKey(),
    receivedEmailId: varchar("receivedEmailId", { length: 36 }).notNull(),
    fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
    state: mysqlEnum("state", ["pending", "accepted", "failed"])
      .default("pending")
      .notNull(),
    providerMessageId: varchar("providerMessageId", { length: 128 }),
    subject: varchar("subject", { length: 256 }).notNull(),
    // MEDIUMTEXT accommodates the 20,000-character limit even for four-byte Unicode.
    body: mediumtext("body").notNull(),
    recipient: varchar("recipient", { length: 320 }).notNull(),
    mailbox: varchar("mailbox", { length: 320 }).notNull(),
    actor: varchar("actor", { length: 128 }).notNull(),
    createdAtMs: bigint("createdAtMs", { mode: "number" }).notNull(),
    updatedAtMs: bigint("updatedAtMs", { mode: "number" }).notNull(),
    error: text("error"),
    // Exact original JSON send payload, including escaped branded HTML and safe thread
    // headers: a deploy/template change must not change an idempotent retry payload.
    // Never expose this field through the API.
    outboundPayload: mediumtext("outboundPayload").notNull(),
  },
  table => [
    index("school_email_replies_received_idx").on(
      table.receivedEmailId,
      table.createdAtMs
    ),
  ]
);

export type SchoolEmailReply = typeof schoolEmailReplies.$inferSelect;
export type InsertSchoolEmailReply = typeof schoolEmailReplies.$inferInsert;
