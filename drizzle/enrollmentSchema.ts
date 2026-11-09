import { bigint, int, mysqlEnum, mysqlTable, text, varchar, index, uniqueIndex } from "drizzle-orm/mysql-core";

// UTC millisecond timestamps; files are encrypted in managed storage, never stored here.
export const enrollmentPackets = mysqlTable("enrollment_packets", {
  id: varchar("id", { length: 36 }).primaryKey(),
  applicationId: int("applicationId").notNull().unique(),
  schoolLevel: varchar("schoolLevel", { length: 32 }),
  profile: text("profile"),
  status: mysqlEnum("status", ["draft", "submitted", "changes_requested", "verified"]).default("draft").notNull(),
  revision: int("revision").default(0).notNull(),
  createdAtMs: bigint("createdAtMs", { mode: "number" }).notNull(),
  updatedAtMs: bigint("updatedAtMs", { mode: "number" }).notNull(),
  submittedAtMs: bigint("submittedAtMs", { mode: "number" }),
  reviewedAtMs: bigint("reviewedAtMs", { mode: "number" }),
  reviewedBy: varchar("reviewedBy", { length: 200 }),
  reviewNote: text("reviewNote"),
}, (table) => [index("enrollment_packet_status_idx").on(table.status)]);

export const enrollmentDocuments = mysqlTable("enrollment_documents", {
  id: varchar("id", { length: 36 }).primaryKey(),
  packetId: varchar("packetId", { length: 36 }).notNull(),
  requirementId: varchar("requirementId", { length: 60 }).notNull(),
  storageKey: varchar("storageKey", { length: 500 }).notNull(),
  fileName: varchar("fileName", { length: 140 }).notNull(),
  mimeType: varchar("mimeType", { length: 60 }).notNull(),
  sizeBytes: int("sizeBytes").notNull(),
  contentHash: varchar("contentHash", { length: 64 }).notNull(),
  uploadedAtMs: bigint("uploadedAtMs", { mode: "number" }).notNull(),
}, (table) => [uniqueIndex("enrollment_document_requirement_idx").on(table.packetId, table.requirementId)]);

export const enrollmentAccessChallenges = mysqlTable("enrollment_access_challenges", {
  id: varchar("id", { length: 36 }).primaryKey(),
  applicationId: int("applicationId").notNull(),
  codeHash: varchar("codeHash", { length: 64 }).notNull(),
  attempts: int("attempts").default(0).notNull(),
  createdAtMs: bigint("createdAtMs", { mode: "number" }).notNull(),
  expiresAtMs: bigint("expiresAtMs", { mode: "number" }).notNull(),
  consumedAtMs: bigint("consumedAtMs", { mode: "number" }),
}, (table) => [index("enrollment_access_application_idx").on(table.applicationId, table.createdAtMs)]);
