import { bigint, index, int, mysqlEnum, mysqlTable, primaryKey, text, mediumtext, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Programs with multi-currency pricing
export const programs = mysqlTable("programs", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 100 }).notNull(),
  description: text("description"),
  currency: varchar("currency", { length: 10 }).notNull(),
  baseTuition: decimal("baseTuition", { precision: 12, scale: 2 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Program = typeof programs.$inferSelect;
export type InsertProgram = typeof programs.$inferInsert;

// Student applications
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  leadId: varchar("leadId", { length: 32 }).notNull().unique(),
  studentFirstName: varchar("studentFirstName", { length: 100 }).notNull(),
  studentLastName: varchar("studentLastName", { length: 100 }).notNull(),
  studentAge: int("studentAge"),
  parentName: varchar("parentName", { length: 200 }).notNull(),
  parentEmail: varchar("parentEmail", { length: 320 }).notNull(),
  parentPhone: varchar("parentPhone", { length: 50 }),
  country: varchar("country", { length: 100 }),
  programId: int("programId"),
  academicInterest: varchar("academicInterest", { length: 100 }),
  inquiryType: varchar("inquiryType", { length: 100 }),
  message: text("message"),
  entryPoint: varchar("entryPoint", { length: 100 }).default("website"),
  // Marketing attribution preserved for campaign reporting and admissions context.
  utmSource: varchar("utmSource", { length: 120 }),
  utmMedium: varchar("utmMedium", { length: 120 }),
  utmCampaign: varchar("utmCampaign", { length: 180 }),
  referralName: varchar("referralName", { length: 200 }),
  status: mysqlEnum("status", [
    "prospective",
    "under_review",
    "interview_scheduled",
    "scholarship_review",
    "accepted",
    "enrolled",
    "declined",
    "withdrawn"
  ]).default("prospective").notNull(),
  scholarshipName: varchar("scholarshipName", { length: 200 }),
  scholarshipPercent: decimal("scholarshipPercent", { precision: 5, scale: 2 }),
  scholarshipAmount: decimal("scholarshipAmount", { precision: 12, scale: 2 }),
  familyInvestment: decimal("familyInvestment", { precision: 12, scale: 2 }),
  startDate: varchar("startDate", { length: 50 }),
  residentialPlacement: varchar("residentialPlacement", { length: 200 }),
  studentId: varchar("studentId", { length: 32 }),
  adminNotes: text("adminNotes"),
  // Parent-stated scholarship affordability (from Apply form)
  scholarshipRequest: boolean("scholarshipRequest").default(false),
  monthlyBudget: varchar("monthlyBudget", { length: 100 }),
  scholarshipEssay: text("scholarshipEssay"),
  gradesDescription: varchar("gradesDescription", { length: 500 }),
  extracurriculars: text("extracurriculars"),
  // Returning student fields
  isReturning: boolean("isReturning").default(false),
  existingStudentId: varchar("existingStudentId", { length: 32 }),
  currentTuition: decimal("currentTuition", { precision: 12, scale: 2 }),
  tuitionCurrency: varchar("tuitionCurrency", { length: 10 }),
  enrollmentYear: int("enrollmentYear"),
  yearsEnrolled: int("yearsEnrolled"),
  nextYearTuition: decimal("nextYearTuition", { precision: 12, scale: 2 }),
  // Multi-student family: JSON array of { name, previousTuition, nextTuition, currency }
  returningStudents: text("returningStudents"),
  // Uploaded document S3 keys: JSON array of { key, url, label }
  returningDocumentKeys: text("returningDocumentKeys"),
  // Scholarship attendance compliance
  scholarshipAttendanceViolation: boolean("scholarshipAttendanceViolation"),
  attendanceViolationDetails: text("attendanceViolationDetails"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  acceptedAt: timestamp("acceptedAt"),
  enrolledAt: timestamp("enrolledAt"),
  isArchived: boolean("isArchived").default(false).notNull(),
  archivedAt: timestamp("archivedAt"),
  isDeleted: boolean("isDeleted").default(false).notNull(),
  deletedAt: timestamp("deletedAt"),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

// Scholarship types
export const scholarships = mysqlTable("scholarships", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  percentMin: decimal("percentMin", { precision: 5, scale: 2 }).notNull(),
  percentMax: decimal("percentMax", { precision: 5, scale: 2 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Scholarship = typeof scholarships.$inferSelect;
export type InsertScholarship = typeof scholarships.$inferInsert;

// Activity log
export const activityLog = mysqlTable("activity_log", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId").notNull(),
  action: varchar("action", { length: 200 }).notNull(),
  note: text("note"),
  performedBy: varchar("performedBy", { length: 200 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLog.$inferSelect;

// Stripe payments tracking
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: int("applicationId"),
  stripeSessionId: varchar("stripeSessionId", { length: 255 }).notNull().unique(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  programId: varchar("programId", { length: 100 }).notNull(),
  programName: varchar("programName", { length: 255 }).notNull(),
  currency: varchar("currency", { length: 10 }).notNull(),
  amount: int("amount").notNull(), // in smallest currency unit
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerName: varchar("customerName", { length: 200 }),
  leadId: varchar("leadId", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// Blog posts / News articles
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(), // Rich HTML content from TipTap
  coverImage: varchar("coverImage", { length: 1000 }),
  category: varchar("category", { length: 100 }).default("news"),
  tags: varchar("tags", { length: 500 }),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  authorId: int("authorId"),
  authorName: varchar("authorName", { length: 200 }),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// Page content blocks (editable sections per page)
export const pageContent = mysqlTable("page_content", {
  id: int("id").autoincrement().primaryKey(),
  page: varchar("page", { length: 100 }).notNull(), // e.g. 'home', 'about', 'athletics'
  section: varchar("section", { length: 100 }).notNull(), // e.g. 'hero', 'philosophy'
  key: varchar("key", { length: 100 }).notNull(), // e.g. 'title', 'subtitle', 'body'
  value: text("value").notNull(),
  updatedBy: varchar("updatedBy", { length: 200 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PageContent = typeof pageContent.$inferSelect;
export type InsertPageContent = typeof pageContent.$inferInsert;

// Staff members
export const staff = mysqlTable("staff", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  role: mysqlEnum("role", ["admin", "staff", "admissions", "content"]).default("staff").notNull(),
  department: varchar("department", { length: 100 }),
  campus: varchar("campus", { length: 100 }),
  active: boolean("active").default(true).notNull(),
  invitedAt: timestamp("invitedAt").defaultNow().notNull(),
  lastActive: timestamp("lastActive"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Staff = typeof staff.$inferSelect;
export type InsertStaff = typeof staff.$inferInsert;

// Site settings (key-value store for global config)
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  label: varchar("label", { length: 200 }),
  group: varchar("group", { length: 100 }).default("general"),
  updatedBy: varchar("updatedBy", { length: 200 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;

// CMS media assets keep lightweight metadata while the actual file bytes remain in project storage.
export const mediaAssets = mysqlTable("media_assets", {
  id: int("id").autoincrement().primaryKey(),
  url: varchar("url", { length: 1000 }).notNull(),
  storageKey: varchar("storageKey", { length: 500 }).notNull().unique(),
  filename: varchar("filename", { length: 500 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 }).notNull(),
  altText: varchar("altText", { length: 500 }),
  caption: text("caption"),
  uploadedBy: varchar("uploadedBy", { length: 200 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type InsertMediaAsset = typeof mediaAssets.$inferInsert;

// Newsletter subscribers
export const newsletterSubscribers = mysqlTable("newsletter_subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  source: varchar("source", { length: 100 }).default("popup"),
  subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

export const visitRequests = mysqlTable("visit_requests", {
  id: int("id").autoincrement().primaryKey(),
  parentName: varchar("parentName", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  studentName: varchar("studentName", { length: 200 }),
  studentAge: varchar("studentAge", { length: 10 }),
  preferredDate: varchar("preferredDate", { length: 20 }).notNull(),
  preferredTime: varchar("preferredTime", { length: 20 }),
  visitType: varchar("visitType", { length: 50 }).default("campus_tour"),
  questions: text("questions"),
  leadId: varchar("leadId", { length: 30 }),
  status: varchar("status", { length: 50 }).default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type VisitRequest = typeof visitRequests.$inferSelect;
export type InsertVisitRequest = typeof visitRequests.$inferInsert;

// Weekly Journal entries submitted by students
export const journals = mysqlTable("journals", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(), // FK → users.id
  weekNumber: int("weekNumber").notNull(),
  schoolYear: varchar("schoolYear", { length: 20 }).default("2026-2027"),
  // Five sections stored as JSON strings
  sportsAndPractice: text("sportsAndPractice"), // JSON
  academics: text("academics"), // JSON
  homeDormLife: text("homeDormLife"), // JSON
  communityAndSocial: text("communityAndSocial"), // JSON
  overallReflection: text("overallReflection"), // JSON
  status: mysqlEnum("status", ["pending", "approved", "held", "forwarded_to_parent", "rejected"]).default("pending").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Journal = typeof journals.$inferSelect;
export type InsertJournal = typeof journals.$inferInsert;

// Admin reviews of journal entries
export const journalReviews = mysqlTable("journal_reviews", {
  id: int("id").autoincrement().primaryKey(),
  journalId: int("journalId").notNull(), // FK → journals.id
  adminId: int("adminId").notNull(), // FK → users.id
  decision: mysqlEnum("decision", ["approved", "held", "rejected"]).notNull(),
  internalNotes: text("internalNotes"),
  forwardedToParent: boolean("forwardedToParent").default(false).notNull(),
  forwardedAt: timestamp("forwardedAt"),
  parentEmail: varchar("parentEmail", { length: 320 }),
  reviewedAt: timestamp("reviewedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type JournalReview = typeof journalReviews.$inferSelect;
export type InsertJournalReview = typeof journalReviews.$inferInsert;

// ─── Staff / Job Applications (submitted via /apply Work With Us section) ─────────
export const staffApplications = mysqlTable("staff_applications", {
  id: int("id").autoincrement().primaryKey(),
  appId: varchar("appId", { length: 32 }).notNull().unique(), // e.g. STAFF-XXXXXX
  fullName: varchar("fullName", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  positionInterest: varchar("positionInterest", { length: 200 }).notNull(),
  cvKey: varchar("cvKey", { length: 500 }), // S3 key for uploaded CV/resume PDF
  cvUrl: varchar("cvUrl", { length: 1000 }),
  coverLetter: text("coverLetter"),
  status: mysqlEnum("staffAppStatus", ["new", "reviewing", "interview", "hired", "declined"]).default("new").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StaffApplication = typeof staffApplications.$inferSelect;
export type InsertStaffApplication = typeof staffApplications.$inferInsert;

// ─── Staff Accounts (independent email+password login for admin/teacher access) ─
// ─── Google OAuth Admin Accounts (Gmail login for admin team) ───────────────────
export const adminGoogleAccounts = mysqlTable("admin_google_accounts", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 200 }),
  googleId: varchar("googleId", { length: 128 }).unique(), // populated on first login
  role: mysqlEnum("googleAdminRole", ["admin", "teacher"]).default("teacher").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  sessionVersion: int("sessionVersion").default(0).notNull(),
  addedBy: varchar("addedBy", { length: 200 }),
  lastLoginAt: timestamp("lastLoginAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminGoogleAccount = typeof adminGoogleAccounts.$inferSelect;
export type InsertAdminGoogleAccount = typeof adminGoogleAccounts.$inferInsert;

export const staffAccounts = mysqlTable("staff_accounts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 256 }).notNull(),
  role: mysqlEnum("staffRole", ["admin", "teacher", "admissions"]).default("teacher").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  sessionVersion: int("sessionVersion").default(0).notNull(),
  lastLoginAt: timestamp("lastLoginAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// ─── Email Templates ──────────────────────────────────────────────────────────
export const emailTemplates = mysqlTable("email_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull(),
  subject: varchar("subject", { length: 256 }).notNull(),
  body: text("body").notNull(),
  // The production table was established with this database column name;
  // retain the ergonomic `category` property in TypeScript.
  category: mysqlEnum("emailTemplateCategory", ["admissions", "staff", "general"]).default("general").notNull(),
  createdBy: varchar("createdBy", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;

// ─── Email Logs ───────────────────────────────────────────────────────────────
export const emailLogs = mysqlTable("email_logs", {
  id: int("id").autoincrement().primaryKey(),
  toEmail: varchar("toEmail", { length: 320 }).notNull(),
  toName: varchar("toName", { length: 128 }),
  cc: text("cc"),
  bcc: text("bcc"),
  subject: varchar("subject", { length: 256 }).notNull(),
  // Unicode school replies can exceed TEXT's byte capacity at the character limit.
  body: mediumtext("body").notNull(),
  templateId: int("templateId"),
  templateName: varchar("templateName", { length: 128 }),
  // JSON metadata only: file names, MIME types, and sizes. File bytes remain in managed storage.
  attachments: text("attachments"),
  applicationId: int("applicationId"),
  staffAppId: int("staffAppId"),
  sentBy: varchar("sentBy", { length: 128 }).notNull(),
  // The production table uses this enum column name; the app property remains `status`.
  status: mysqlEnum("emailLogStatus", ["sent", "failed"]).default("sent").notNull(),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
});

export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertEmailLog = typeof emailLogs.$inferInsert;

// ─── Parent Contacts ──────────────────────────────────────────────────────────
// Dedicated family contacts imported by authorized staff for the private parent-email
// workspace. These are intentionally separate from admissions applications so that
// importing a family does not create a false application record.
export const parentContacts = mysqlTable("parent_contacts", {
  id: int("id").autoincrement().primaryKey(),
  parentName: varchar("parentName", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }),
  studentNames: text("studentNames"),
  source: varchar("source", { length: 100 }).default("staff_import").notNull(),
  tags: varchar("tags", { length: 500 }),
  notes: text("notes"),
  isActive: boolean("isActive").default(true).notNull(),
  createdBy: varchar("createdBy", { length: 128 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ParentContact = typeof parentContacts.$inferSelect;
export type InsertParentContact = typeof parentContacts.$inferInsert;

// ─── Track Selections ─────────────────────────────────────────────────────────
export const trackSelections = mysqlTable("track_selections", {
  id: int("id").autoincrement().primaryKey(),
  studentName: varchar("studentName", { length: 128 }).notNull(),
  gradeLevel: varchar("gradeLevel", { length: 64 }).notNull(),
  parentName: varchar("parentName", { length: 128 }).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 64 }),
  choice1: varchar("choice1", { length: 128 }).notNull(),
  choice2: varchar("choice2", { length: 128 }).notNull(),
  choice3: varchar("choice3", { length: 128 }).notNull(),
  intensiveBlock: varchar("intensiveBlock", { length: 64 }).notNull(),
  priorExperience: text("priorExperience"),
  deviceConfirmed: boolean("deviceConfirmed").default(false).notNull(),
  parentSignature: varchar("parentSignature", { length: 128 }).notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});
export type TrackSelection = typeof trackSelections.$inferSelect;
export type InsertTrackSelection = typeof trackSelections.$inferInsert;

// Private full-enrollment upload workflow, separate from initial admissions inquiries.
export { enrollmentPackets, enrollmentDocuments, enrollmentAccessChallenges } from "./enrollmentSchema";

// Dedicated staff-authored school inbox reply history; incoming mail stays at Resend.
export { schoolEmailReplies } from "./schoolEmailSchema";

// Purpose-separated keyed digests only: no email, IP, bearer token or OAuth code.
export const identityThrottles = mysqlTable("identity_throttles", {
  keyHash: varchar("keyHash", { length: 64 }).primaryKey(),
  attempts: int("attempts").notNull().default(0),
  windowEndsAtMs: bigint("windowEndsAtMs", { mode: "number" }).notNull(),
  blockedUntilMs: bigint("blockedUntilMs", { mode: "number" }).notNull().default(0),
}, table => [index("identity_throttle_expiry_idx").on(table.windowEndsAtMs)]);

export const identitySessions = mysqlTable("identity_sessions", {
  tokenHash: varchar("tokenHash", { length: 64 }).primaryKey(),
  purpose: varchar("purpose", { length: 32 }).notNull(),
  principalHash: varchar("principalHash", { length: 64 }).notNull(),
  bindingHash: varchar("bindingHash", { length: 64 }).notNull(),
  createdAtMs: bigint("createdAtMs", { mode: "number" }).notNull(),
  expiresAtMs: bigint("expiresAtMs", { mode: "number" }).notNull(),
  lastSeenAtMs: bigint("lastSeenAtMs", { mode: "number" }).notNull(),
  revokedAtMs: bigint("revokedAtMs", { mode: "number" }),
}, table => [index("identity_session_expiry_idx").on(table.expiresAtMs)]);

export const identityOAuthStates = mysqlTable("identity_oauth_states", {
  stateHash: varchar("stateHash", { length: 64 }).primaryKey(),
  browserHash: varchar("browserHash", { length: 64 }).notNull(),
  purpose: varchar("purpose", { length: 32 }).notNull(),
  expiresAtMs: bigint("expiresAtMs", { mode: "number" }).notNull(),
  consumedAtMs: bigint("consumedAtMs", { mode: "number" }),
}, table => [index("identity_oauth_expiry_idx").on(table.expiresAtMs)]);

// Shared canonical-email principal prevents password/Google fallback bypass.
// Secrets are AES-GCM encrypted; offline recovery codes are keyed digests only.
export const identityMfaCredentials = mysqlTable("identity_mfa_credentials", {
  principalHash: varchar("principalHash", { length: 64 }).primaryKey(),
  secretCiphertext: text("secretCiphertext"),
  pendingCiphertext: text("pendingCiphertext"),
  pendingExpiresAtMs: bigint("pendingExpiresAtMs", { mode: "number" }),
  enabledAtMs: bigint("enabledAtMs", { mode: "number" }),
  lastUsedStep: bigint("lastUsedStep", { mode: "number" }).notNull().default(-1),
  recoveryHashes: text("recoveryHashes").notNull(),
});

// Durable attempted-upload budgets contain only keyed digests and counters.
export const uploadRateBuckets = mysqlTable("upload_rate_buckets", {
  bucketKey: varchar("bucket_key", { length: 64 }).notNull(),
  windowStart: bigint("window_start", { mode: "number", unsigned: true }).notNull(),
  attempts: int("attempts", { unsigned: true }).notNull().default(0),
  reservedBytes: bigint("reserved_bytes", { mode: "number", unsigned: true }).notNull().default(0),
  expiresAt: bigint("expires_at", { mode: "number", unsigned: true }).notNull(),
}, table => [
  primaryKey({ columns: [table.bucketKey, table.windowStart] }),
  index("upload_rate_buckets_expiry").on(table.expiresAt),
]);
