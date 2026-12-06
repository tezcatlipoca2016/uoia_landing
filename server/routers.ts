import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { cmsRouter } from "./cmsRouter";
import { z } from "zod";
import { getDb } from "./db";
import { applications, programs, scholarships, activityLog, newsletterSubscribers, visitRequests, journals, journalReviews, staffAccounts, staffApplications, adminGoogleAccounts, emailTemplates, emailLogs, parentContacts, trackSelections } from "../drizzle/schema";
import { sendEmail, buildHtmlEmail, type EmailAttachment } from "./emailService";
import { eq, desc, and, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { nanoid } from "nanoid";
import { notifyOwner } from "./_core/notification";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { payments } from "../drizzle/schema";
import { PROGRAMS, getProgramById, getPriceForCurrency, type ProgramCurrency } from "./stripeProducts";
import { getMerchCheckoutProduct } from "./merchProducts";
import { invokeLLM } from "./_core/llm";
import { COMPANY_CHAT_SYSTEM_PROMPT } from "./companyKnowledge";
import { getChatLanguageInstruction } from "@shared/chatLanguage";
import { PARENT_STORIES, isParentTestimonialQuestion, parentStoryLinkCopy, parentStoryUrl, suggestedParentStory } from "@shared/parentStories";
import { sendFamilyResourcesEmail } from "./admissionsFamilyResources";
import { storageGetSignedUrl } from "./storage";
import { enrollmentRouter } from "./enrollmentRouter";
import { requireEnrollmentStaff } from "./enrollmentService";
import { edTechLicenseRouter } from "./edTechLicenseRouter";
import { academyAccessRouter } from "./academyAccessRouter";
import { schoolEmailRouter } from "./schoolEmailRouter";

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key, { apiVersion: "2026-04-22.dahlia" });
}

export const becaPionerosInput = z.object({
  parentName: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(8).max(50),
  childName: z.string().trim().min(2).max(200),
  childAge: z.number().int().min(5).max(17),
  city: z.string().trim().min(2).max(140),
  schoolChallenge: z.enum(["morning_motivation", "math_stem", "academic_challenge", "languages", "other"]),
  motivation: z.string().trim().min(12).max(1500),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(180).optional(),
  referralName: z.string().trim().max(200).optional(),
});

export const admissionsSubmitInput = z.object({
  studentFirstName: z.string().trim().min(1).max(100),
  studentLastName: z.string().trim().min(1).max(100).optional(),
  studentAge: z.number().int().min(3).max(25).optional(),
  parentName: z.string().trim().min(1).max(200).optional(),
  parentEmail: z.string().trim().email().max(320),
  parentPhone: z.string().trim().max(50).optional(),
  country: z.string().trim().max(100).optional(),
  programId: z.number().int().positive().optional(),
  academicInterest: z.string().trim().max(100).optional(),
  inquiryType: z.string().trim().max(100).optional(),
  message: z.string().trim().max(50_000).optional(),
  entryPoint: z.string().trim().max(100).optional(),
  referralName: z.string().trim().max(200).optional(),
  scholarshipRequest: z.boolean().optional(),
  monthlyBudget: z.string().trim().max(100).optional(),
  scholarshipEssay: z.string().trim().max(50_000).optional(),
  gradesDescription: z.string().trim().max(500).optional(),
  extracurriculars: z.string().trim().max(50_000).optional(),
  isReturning: z.boolean().optional(),
  existingStudentId: z.string().trim().max(32).optional(),
  currentTuition: z.string().trim().max(32).optional(),
  tuitionCurrency: z.string().trim().max(10).optional(),
  enrollmentYear: z.number().int().min(2010).max(2100).optional(),
  yearsEnrolled: z.number().int().min(1).max(25).optional(),
  nextYearTuition: z.string().trim().max(32).optional(),
  returningStudents: z.string().max(50_000).optional(),
  returningDocumentKeys: z.string().max(50_000).optional(),
  scholarshipAttendanceViolation: z.boolean().optional(),
  attendanceViolationDetails: z.string().trim().max(50_000).optional(),
  preferredLanguage: z.enum(["en", "es"]).optional(),
}).superRefine((input, ctx) => {
  if (input.isReturning) return;
  if (!input.studentLastName) {
    ctx.addIssue({ code: "custom", path: ["studentLastName"], message: "Student last name is required." });
  }
  if (!input.parentName) {
    ctx.addIssue({ code: "custom", path: ["parentName"], message: "Parent or guardian name is required." });
  }
});

const MAX_BULK_EMAIL_RECIPIENTS = 200;
const MAX_EMAIL_ATTACHMENTS = 3;
const MAX_EMAIL_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const MAX_EMAIL_ATTACHMENT_TOTAL_BYTES = 25 * 1024 * 1024;
const STAFF_EMAIL_ATTACHMENT_PREFIX = "staff-email-attachments/";

export const emailAttachmentInput = z.object({
  key: z.string().trim().min(1).max(500),
  fileName: z.string().trim().min(1).max(140),
  mimeType: z.enum([
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.ms-powerpoint",
  ]),
  sizeBytes: z.number().int().positive().max(MAX_EMAIL_ATTACHMENT_BYTES),
}).superRefine((attachment, ctx) => {
  if (!attachment.key.startsWith(STAFF_EMAIL_ATTACHMENT_PREFIX)) {
    ctx.addIssue({ code: "custom", path: ["key"], message: "Only staff-uploaded attachments can be sent." });
  }
});

type EmailAttachmentReference = z.infer<typeof emailAttachmentInput>;

function normalizeEmailAttachments(attachments: EmailAttachmentReference[] = []) {
  const unique = Array.from(new Map(attachments.map(attachment => [attachment.key, attachment])).values());
  if (unique.length > MAX_EMAIL_ATTACHMENTS) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "A parent email can include up to three attachments." });
  }
  const totalBytes = unique.reduce((sum, attachment) => sum + attachment.sizeBytes, 0);
  if (totalBytes > MAX_EMAIL_ATTACHMENT_TOTAL_BYTES) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "The combined attachment size must stay under 25 MB." });
  }
  return unique;
}

async function prepareEmailAttachments(references: EmailAttachmentReference[] = []): Promise<EmailAttachment[]> {
  const attachments = normalizeEmailAttachments(references);
  const prepared: EmailAttachment[] = [];
  let totalBytes = 0;

  for (const attachment of attachments) {
    if (!attachment.key.startsWith(STAFF_EMAIL_ATTACHMENT_PREFIX)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Only staff-uploaded attachments can be sent." });
    }
    const signedUrl = await storageGetSignedUrl(attachment.key);
    const response = await fetch(signedUrl);
    if (!response.ok) {
      throw new TRPCError({ code: "BAD_REQUEST", message: `The attachment “${attachment.fileName}” is no longer available. Upload it again before sending.` });
    }
    const content = Buffer.from(await response.arrayBuffer());
    if (content.length === 0 || content.length > MAX_EMAIL_ATTACHMENT_BYTES) {
      throw new TRPCError({ code: "BAD_REQUEST", message: `The attachment “${attachment.fileName}” exceeds the allowed size.` });
    }
    totalBytes += content.length;
    if (totalBytes > MAX_EMAIL_ATTACHMENT_TOTAL_BYTES) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "The combined attachment size must stay under 25 MB." });
    }
    prepared.push({ fileName: attachment.fileName, mimeType: attachment.mimeType, content });
  }
  return prepared;
}

function attachmentAuditMetadata(attachments: EmailAttachmentReference[] = []) {
  const normalized = normalizeEmailAttachments(attachments);
  return normalized.length > 0
    ? JSON.stringify(normalized.map(({ fileName, mimeType, sizeBytes }) => ({ fileName, mimeType, sizeBytes })))
    : null;
}

export const bulkParentEmailRecipientInput = z.object({
  source: z.enum(["application", "contact", "paste"]),
  applicationId: z.number().int().positive().optional(),
  contactId: z.number().int().positive().optional(),
  parentName: z.string().trim().max(200).optional(),
  studentName: z.string().trim().max(200).optional(),
  email: z.string().trim().email().max(320),
}).superRefine((recipient, ctx) => {
  if (recipient.source === "application" && !recipient.applicationId) {
    ctx.addIssue({ code: "custom", path: ["applicationId"], message: "An application recipient needs an application ID." });
  }
  if (recipient.source === "contact" && !recipient.contactId) {
    ctx.addIssue({ code: "custom", path: ["contactId"], message: "A saved parent contact needs a contact ID." });
  }
});

export const bulkParentEmailInput = z.object({
  recipients: z.array(bulkParentEmailRecipientInput).min(1).max(MAX_BULK_EMAIL_RECIPIENTS),
  subject: z.string().trim().min(1).max(256),
  body: z.string().trim().min(1).max(50_000),
  templateId: z.number().int().positive().optional(),
  templateName: z.string().trim().max(128).optional(),
  attachments: z.array(emailAttachmentInput).max(MAX_EMAIL_ATTACHMENTS).optional(),
  confirmRecipientCount: z.number().int().min(1).max(MAX_BULK_EMAIL_RECIPIENTS),
  confirmSend: z.literal(true),
}).superRefine((input, ctx) => {
  if (input.confirmRecipientCount !== input.recipients.length) {
    ctx.addIssue({ code: "custom", path: ["confirmRecipientCount"], message: "Recipient count changed. Review the recipients again before sending." });
  }
});

export const parentContactImportInput = z.object({
  contacts: z.array(z.object({
    parentName: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    phone: z.string().trim().max(50).optional(),
    studentName: z.string().trim().max(500).optional(),
  })).min(1).max(MAX_BULK_EMAIL_RECIPIENTS),
});

function escapeBulkEmailValue(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function fillBulkEmailPlaceholders(
  text: string,
  recipient: { parentName?: string | null; studentName?: string | null; email: string },
  html: boolean,
): string {
  const parentName = recipient.parentName?.trim() || "Parent or Guardian";
  const studentName = recipient.studentName?.trim() || "your student";
  const values = {
    parentName: html ? escapeBulkEmailValue(parentName) : parentName,
    studentName: html ? escapeBulkEmailValue(studentName) : studentName,
    name: html ? escapeBulkEmailValue(parentName) : parentName,
    email: html ? escapeBulkEmailValue(recipient.email) : recipient.email,
  };
  return text
    .replace(/\{parentName\}/g, values.parentName)
    .replace(/\{studentName\}/g, values.studentName)
    .replace(/\{name\}/g, values.name)
    .replace(/\{email\}/g, values.email);
}

/**
 * The staff dashboard uses its own HttpOnly staff_session cookie rather than
 * Manus OAuth. Resolve either an owner-level Manus admin or an active UOIA
 * staff admin into the same trusted admin identity before a protected CRM
 * procedure runs. The database lookup makes deactivation take effect
 * immediately instead of trusting a previously issued seven-day staff token.
 */
const adminProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role === "admin") {
    return next({ ctx: { ...ctx, user: ctx.user } });
  }

  const cookieHeader = ctx.req.headers.cookie || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
  if (!match) throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });

  let payload: Awaited<ReturnType<typeof jwtVerify>>["payload"];
  try {
    ({ payload } = await jwtVerify(match[1], getStaffSecret()));
  } catch {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }

  if (payload.role !== "admin" || typeof payload.staffId !== "number" || typeof payload.email !== "string") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }

  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  // Use the same active-email query as the established staffAuth.login flow,
  // then cross-check the signed staff ID below. This avoids a legacy adapter
  // failure on the staff_accounts ID lookup without trusting token claims.
  const [staff] = await db.select().from(staffAccounts)
    .where(and(
      eq(staffAccounts.email, payload.email.toLowerCase()),
      eq(staffAccounts.isActive, true),
    ))
    .limit(1);

  if (!staff || staff.id !== payload.staffId || staff.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }

  return next({
    ctx: {
      ...ctx,
      user: {
        id: staff.id,
        openId: `staff-${staff.id}`,
        name: staff.name,
        email: staff.email,
        loginMethod: "staff",
        role: "admin",
        createdAt: staff.createdAt,
        updatedAt: staff.updatedAt,
        lastSignedIn: staff.lastLoginAt || staff.createdAt,
      },
    },
  });
});

// Admissions can read the pipeline and open private document review, but
// destructive/account/pricing/status mutations remain administrator-only.
const admissionsReadProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "admin") await requireEnrollmentStaff(ctx);
  ctx.res.setHeader?.("Cache-Control", "no-store");
  return next();
});

async function seedPrograms() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(programs).limit(1);
  if (existing.length === 0) {
    await db.insert(programs).values([
      { name: "Mérida Campus Program", location: "merida", description: "Full STEAM curriculum at our flagship Mérida, Mexico campus", currency: "MXN", baseTuition: "15000.00" },
      { name: "USA Residency Program", location: "usa_residency", description: "Denver learning residency pathway; Denver program: USD $1,500 per month for five months", currency: "USD", baseTuition: "1500.00" },
      { name: "Online Academy · 4 Hours Daily", location: "online", description: "Four hours of live online learning per day with the UOIA academic team", currency: "USD", baseTuition: "199.00" },
    ]);
    return;
  }

  const existingOnline = await db.select({ id: programs.id }).from(programs).where(eq(programs.location, "online")).limit(1);
  if (existingOnline.length === 0) {
    await db.insert(programs).values({
      name: "Online Academy · 4 Hours Daily",
      location: "online",
      description: "Four hours of live online learning per day with the UOIA academic team",
      currency: "USD",
      baseTuition: "199.00",
    });
  }
}

async function seedScholarships() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(scholarships).limit(1);
  if (existing.length > 0) return;
  await db.insert(scholarships).values([
    { name: "Knowledge Seekers Award", description: "For academically exceptional students demonstrating curiosity and innovation", percentMin: "10.00", percentMax: "30.00" },
    { name: "Athletic Excellence Scholarship", description: "For student-athletes with demonstrated competitive achievement", percentMin: "20.00", percentMax: "50.00" },
    { name: "Global Citizenship Grant", description: "For students from underrepresented regions promoting cultural diversity", percentMin: "15.00", percentMax: "40.00" },
    { name: "STEAM Innovation Award", description: "For students with exceptional STEAM project portfolios", percentMin: "25.00", percentMax: "60.00" },
    { name: "Leadership Recognition Award", description: "Awarded to all full-pay families in recognition of their commitment", percentMin: "0.00", percentMax: "0.00" },
    { name: "Ambassador Scholarship", description: "For students who refer other families to Universal One", percentMin: "10.00", percentMax: "20.00" },
  ]);
}

async function seedDemoAdmissions() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(applications).limit(1);
  if (existing.length > 0) return;
  const demoApps = [
    { leadId: "DEMO001UOIA", studentFirstName: "Sofia", studentLastName: "Martinez", studentAge: 12, parentName: "Carlos Martinez", parentEmail: "carlos.martinez@example.com", parentPhone: "+52 999 123 4567", country: "Mexico", academicInterest: "STEAM & Robotics", inquiryType: "enrollment", message: "Interested in the Mérida campus full program for my daughter who loves science and math.", status: "under_review" as const, programId: 1 },
    { leadId: "DEMO002UOIA", studentFirstName: "Liam", studentLastName: "Johnson", studentAge: 15, parentName: "Sarah Johnson", parentEmail: "sarah.j@example.com", parentPhone: "+1 214 555 0198", country: "USA", academicInterest: "Athletic Excellence & STEAM", inquiryType: "gap_year", message: "My son is a competitive swimmer looking for the USA residency athletic program.", status: "interview_scheduled" as const, programId: 2 },
    { leadId: "DEMO003UOIA", studentFirstName: "Amara", studentLastName: "Osei", studentAge: 10, parentName: "Kwame Osei", parentEmail: "k.osei@example.com", parentPhone: "+44 7700 900123", country: "Ghana", academicInterest: "Polyglot & Global Citizenship", inquiryType: "enrollment", message: "Looking for a school that teaches multiple languages and has a global perspective.", status: "scholarship_review" as const, programId: 1 },
    { leadId: "DEMO004UOIA", studentFirstName: "Mateo", studentLastName: "Rossi", studentAge: 8, parentName: "Elena Rossi", parentEmail: "elena.rossi@example.com", parentPhone: "+43 1 234 5678", country: "Austria", academicInterest: "Early STEAM", inquiryType: "enrollment", message: "We are relocating to Vienna and would love the Austria residency camp for our son.", status: "accepted" as const, programId: 4, scholarshipName: "Knowledge Seekers Award", scholarshipPercent: "25.00", scholarshipAmount: "375.00", familyInvestment: "1125.00", studentId: "UNI-MATEO001", acceptedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { leadId: "DEMO005UOIA", studentFirstName: "Yuki", studentLastName: "Tanaka", studentAge: 14, parentName: "Hiroshi Tanaka", parentEmail: "h.tanaka@example.com", parentPhone: "+81 3 1234 5678", country: "Japan", academicInterest: "AI & Technology", inquiryType: "enrollment", message: "Interested in the AI Academy program. My daughter wants to study machine learning.", status: "prospective" as const, programId: 1 },
    { leadId: "DEMO006UOIA", studentFirstName: "Diego", studentLastName: "Herrera", studentAge: 16, parentName: "Ana Herrera", parentEmail: "ana.herrera@example.com", parentPhone: "+34 91 123 4567", country: "Spain", academicInterest: "Athletics & Leadership", inquiryType: "gap_year", message: "Diego plays football at regional level and is looking for an international athletic program.", status: "enrolled" as const, programId: 2, scholarshipName: "Athletic Excellence Scholarship", scholarshipPercent: "40.00", scholarshipAmount: "600.00", familyInvestment: "900.00", studentId: "UNI-DIEGO002", acceptedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), enrolledAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
  ];
  for (const app of demoApps) {
    await db.insert(applications).values({ ...app, status: app.status });
  }
}

// ─── Staff Auth Router ──────────────────────────────────────────────────────
const STAFF_COOKIE = "staff_session";
const STAFF_JWT_ALG = "HS256";

function getStaffSecret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET not set");
  return new TextEncoder().encode(s + "_staff");
}

const staffAuthRouter = router({
  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string().min(1) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [staff] = await db.select().from(staffAccounts)
        .where(and(eq(staffAccounts.email, input.email.toLowerCase()), eq(staffAccounts.isActive, true)))
        .limit(1);
      if (!staff) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      const valid = await bcrypt.compare(input.password, staff.passwordHash);
      if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
      await db.update(staffAccounts).set({ lastLoginAt: new Date() }).where(eq(staffAccounts.id, staff.id));
      const token = await new SignJWT({ staffId: staff.id, role: staff.role, name: staff.name, email: staff.email })
        .setProtectedHeader({ alg: STAFF_JWT_ALG })
        .setExpirationTime("7d")
        .sign(getStaffSecret());
      const cookieOpts = getSessionCookieOptions(ctx.req);
      ctx.res.setHeader("Set-Cookie", `${STAFF_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}${cookieOpts.secure ? "; Secure" : ""}`);
      return { success: true, name: staff.name, role: staff.role };
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    ctx.res.setHeader("Set-Cookie", `${STAFF_COOKIE}=; Path=/; HttpOnly; Max-Age=0`);
    return { success: true };
  }),

  me: publicProcedure.query(async ({ ctx }) => {
    const cookieHeader = ctx.req.headers.cookie || "";
    const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
    if (!match) return null;
    try {
      const { payload } = await jwtVerify(match[1], getStaffSecret());
      return { staffId: payload.staffId as number, role: payload.role as string, name: payload.name as string, email: payload.email as string };
    } catch {
      return null;
    }
  }),

  list: publicProcedure.query(async ({ ctx }) => {
    const cookieHeader = ctx.req.headers.cookie || "";
    const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
    if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
    const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
    if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    const staff = await db.select({ id: staffAccounts.id, name: staffAccounts.name, email: staffAccounts.email, role: staffAccounts.role, isActive: staffAccounts.isActive, lastLoginAt: staffAccounts.lastLoginAt, createdAt: staffAccounts.createdAt }).from(staffAccounts).orderBy(desc(staffAccounts.createdAt));
    return staff;
  }),

  create: publicProcedure
    .input(z.object({ name: z.string().min(1), email: z.string().email(), password: z.string().min(8), role: z.enum(["admin", "teacher", "admissions"]) }))
    .mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const hash = await bcrypt.hash(input.password, 12);
      await db.insert(staffAccounts).values({ name: input.name, email: input.email.toLowerCase(), passwordHash: hash, role: input.role });
      return { success: true };
    }),

  toggleActive: publicProcedure
    .input(z.object({ id: z.number(), isActive: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(staffAccounts).set({ isActive: input.isActive }).where(eq(staffAccounts.id, input.id));
      return { success: true };
    }),

  resetPassword: publicProcedure
    .input(z.object({ id: z.number(), newPassword: z.string().min(8) }))
    .mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const hash = await bcrypt.hash(input.newPassword, 12);
      await db.update(staffAccounts).set({ passwordHash: hash }).where(eq(staffAccounts.id, input.id));
      return { success: true };
    }),

  seedAdmin: publicProcedure
    .input(z.object({ name: z.string(), email: z.string().email(), password: z.string().min(8) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const existing = await db.select({ id: staffAccounts.id }).from(staffAccounts).limit(1);
      if (existing.length > 0) throw new TRPCError({ code: "FORBIDDEN", message: "Admin already seeded" });
      const hash = await bcrypt.hash(input.password, 12);
      await db.insert(staffAccounts).values({ name: input.name, email: input.email.toLowerCase(), passwordHash: hash, role: "admin" });
      return { success: true };
    }),
});

// ─── Main App Router ─────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,
  enrollment: enrollmentRouter,
  edTechLicenses: edTechLicenseRouter,
  academyAccess: academyAccessRouter,
  schoolEmail: schoolEmailRouter,

  becaPioneros: router({
    submit: publicProcedure.input(becaPionerosInput).mutation(async ({ input }) => {
      // Honeypot entries receive a normal response without creating a record.
      if (input.website) return { success: true } as const;

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const nameParts = input.childName.trim().split(/\s+/);
      const studentFirstName = nameParts.shift() || input.childName.trim();
      const studentLastName = nameParts.join(" ") || "No indicado";
      const leadId = `BPIA-${nanoid(10).toUpperCase()}`;
      const schoolChallengeLabels = {
        morning_motivation: "Motivación en las mañanas",
        math_stem: "Matemáticas o S.T.E.M.",
        academic_challenge: "Necesita mayor reto académico",
        languages: "Aprendizaje de idiomas",
        other: "Otro desafío",
      } as const;
      const schoolChallenge = schoolChallengeLabels[input.schoolChallenge];

      await db.insert(applications).values({
        leadId,
        studentFirstName,
        studentLastName,
        studentAge: input.childAge,
        parentName: input.parentName,
        parentEmail: input.email.toLowerCase(),
        parentPhone: input.phone,
        academicInterest: "Beca Pioneros en IA",
        inquiryType: "scholarship",
        entryPoint: "beca-pioneros-ia",
        scholarshipRequest: true,
        scholarshipEssay: input.motivation,
        referralName: input.referralName || undefined,
        message: `Solicitud Beca Pioneros en IA. Ciudad: ${input.city}\nReferido por: ${input.referralName || "No indicado"}\nPrincipal desafío escolar: ${schoolChallenge}\n\nMotivación de la familia:\n${input.motivation}`,
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
        status: "prospective",
      });

      await notifyOwner({
        title: "Nueva solicitud · Beca Pioneros en IA",
        content: `Solicitud de ${input.parentName} para ${input.childName}. Lead ID: ${leadId}. Ciudad: ${input.city}. Referido por: ${input.referralName || "No indicado"}. Desafío: ${schoolChallenge}.`,
      });

      try {
        await sendFamilyResourcesEmail({
          db,
          parentName: input.parentName,
          parentEmail: input.email,
          language: "es",
          source: "scholarship_inquiry",
        });
      } catch (error) {
        console.error(`[Admissions] Scholarship inquiry ${leadId} was saved, but resource email failed:`, error);
      }

      return { leadId, success: true } as const;
    }),
  }),

  companyChat: router({
    ask: publicProcedure
      .input(z.object({
        messages: z.array(z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(1200),
        })).min(1).max(8),
        language: z.enum(["en", "es"]).default("en"),
      }))
      .mutation(async ({ input }) => {
        const latestQuestion = input.messages.filter((message) => message.role === "user").at(-1)?.content ?? "";
        const privateDataRequest = /\b(applicant records?|application status|payment details?|credit card|card number|password|passport|medical records?|staff accounts?|private messages?)\b/i.test(latestQuestion);
        if (privateDataRequest) {
          return {
            answer: "I can’t access, retrieve, or share private applicant, payment, staff, or account information. For help with your own case, please contact Admissions through [Contact UOIA](/contact).",
          };
        }
        const parentStory = suggestedParentStory(latestQuestion);
        if (parentStory && isParentTestimonialQuestion(latestQuestion)) {
          const intro = input.language === "es"
            ? "Escucha cuatro entrevistas originales con familias actuales de Universal One. Son experiencias personales, no garantías de resultados."
            : "Hear four original interviews with current Universal One families. These are personal experiences, not guarantees of results.";
          const library = input.language === "es" ? "[Ver todos los testimonios](https://universaloneacademy.com/parent-stories)" : "[Explore all parent stories](https://universaloneacademy.com/parent-stories)";
          return { answer: `${intro}\n\n${parentStoryLinkCopy(parentStory, input.language)}\n\n${library}` };
        }
        await seedPrograms();
        const db = await getDb();
        const publicPrograms = db
          ? await db.select({ name: programs.name, currency: programs.currency, baseTuition: programs.baseTuition, description: programs.description }).from(programs).where(eq(programs.active, true))
          : [];
        const pricingContext = publicPrograms.length
          ? `\nCURRENT PUBLIC PROGRAM PRICING (use only when directly relevant):\n${publicPrograms.map((program) => `- ${program.name}: ${program.currency} ${program.baseTuition}. ${program.description ?? ""}`).join("\n")}`
          : "\nCurrent public pricing was unavailable. Do not quote a price; direct the visitor to Admissions.";

        try {
          const result = await invokeLLM({
            model: "gpt-5-mini",
            maxTokens: 700,
            messages: [
              { role: "system", content: `${COMPANY_CHAT_SYSTEM_PROMPT}${pricingContext}${getChatLanguageInstruction(input.language)}` },
              ...input.messages,
            ],
          });
          const content = result.choices[0]?.message.content;
          const answer = typeof content === "string"
            ? content.trim()
            : Array.isArray(content)
              ? content.filter((part) => part.type === "text").map((part) => part.text).join("\n").trim()
              : "";
          if (!answer) throw new Error("The company information assistant returned no answer.");
          const linkedAnswer = PARENT_STORIES.reduce((text, story) => text.replaceAll(`](/parent-stories/${story.slug})`, `](${parentStoryUrl(story.slug)})`), answer)
            .replaceAll("](/parent-stories)", `](${parentStoryUrl()})`);
          return { answer: parentStory && !linkedAnswer.includes("/parent-stories") ? `${linkedAnswer}\n\n${parentStoryLinkCopy(parentStory, input.language)}` : linkedAnswer };
        } catch (error) {
          console.error("[companyChat.ask]", error);
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The UOIA Guide is unavailable right now. Please contact Admissions or try again shortly." });
        }
      }),
  }),

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  programs: router({
    list: publicProcedure.query(async () => {
      await seedPrograms();
      const db = await getDb();
      if (!db) return [];
      return db.select().from(programs).where(eq(programs.active, true));
    }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        baseTuition: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(programs).set({
          baseTuition: input.baseTuition.toString(),
          ...(input.name && { name: input.name }),
          ...(input.description && { description: input.description }),
        }).where(eq(programs.id, input.id));
        return { success: true };
      }),
  }),

  scholarships: router({
    list: publicProcedure.query(async () => {
      await seedScholarships();
      const db = await getDb();
      if (!db) return [];
      return db.select().from(scholarships).where(eq(scholarships.active, true));
    }),
  }),

  portal: router({
    lookup: publicProcedure
      .input(z.object({
        leadId: z.string().optional(),
        email: z.string().optional(),
      }).refine(d => (d.leadId && d.leadId.trim().length > 0) || (d.email && d.email.trim().length > 0), {
        message: "Provide at least a Lead ID or email address",
      }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        let results: typeof applications.$inferSelect[] = [];

        // Search by Lead ID first (most specific)
        if (input.leadId && input.leadId.trim().length > 0) {
          results = await db.select().from(applications)
            .where(eq(applications.leadId, input.leadId.trim().toUpperCase()))
            .limit(1);
        }

        // If not found by leadId, try email
        if (results.length === 0 && input.email && input.email.trim().length > 0) {
          results = await db.select().from(applications)
            .where(eq(applications.parentEmail, input.email.trim().toLowerCase()))
            .orderBy(applications.createdAt)
            .limit(1);
        }

        const app = results[0];
        if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });

        return {
          leadId: app.leadId,
          studentId: app.studentId,
          studentFirstName: app.studentFirstName,
          studentLastName: app.studentLastName,
          status: app.status,
          scholarshipName: app.scholarshipName,
          scholarshipPercent: app.scholarshipPercent,
          scholarshipAmount: app.scholarshipAmount,
          familyInvestment: app.familyInvestment,
          startDate: app.startDate,
          residentialPlacement: app.residentialPlacement,
          acceptedAt: app.acceptedAt,
          enrolledAt: app.enrolledAt,
        };
      }),
  }),

  payment: router({
    createMerchCheckout: publicProcedure
      .input(z.object({
        items: z.array(z.object({
          productId: z.string(),
          quantity: z.number().int().min(1).max(10),
        })).min(1).max(9),
        origin: z.string().url(),
      }))
      .mutation(async ({ input, ctx }) => {
        const selectedItems = new Map<string, number>();
        for (const item of input.items) {
          const product = getMerchCheckoutProduct(item.productId);
          if (!product) throw new TRPCError({ code: "BAD_REQUEST", message: "A selected merchandise item is no longer available." });
          selectedItems.set(product.id, (selectedItems.get(product.id) || 0) + item.quantity);
        }

        const quantityTotal = Array.from(selectedItems.values()).reduce((total, quantity) => total + quantity, 0);
        if (quantityTotal > 20) throw new TRPCError({ code: "BAD_REQUEST", message: "Please limit each order to 20 items." });

        const selectedProducts = Array.from(selectedItems.entries()).map(([productId, quantity]) => ({
          product: getMerchCheckoutProduct(productId)!,
          quantity,
        }));
        const totalAmount = selectedProducts.reduce((total, item) => total + item.product.price * item.quantity, 0);
        const orderSummary = selectedProducts.map(item => `${item.product.name} × ${item.quantity}`).join(" · ");
        const requestOrigin = ctx.req.headers.origin || input.origin;
        const originUrl = new URL(requestOrigin);
        const isApprovedCheckoutOrigin = ["universaloneacademy.com", "www.universaloneacademy.com", "localhost"].includes(originUrl.hostname)
          || originUrl.hostname.endsWith(".manus.space")
          || originUrl.hostname.endsWith(".manus.computer");
        if (!isApprovedCheckoutOrigin) throw new TRPCError({ code: "FORBIDDEN", message: "Unapproved checkout return origin." });
        const origin = originUrl.origin;
        const stripe = getStripe();
        const db = await getDb();

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          mode: "payment",
          allow_promotion_codes: true,
          customer_creation: "always",
          line_items: selectedProducts.map(({ product, quantity }) => ({
            price_data: {
              currency: "mxn",
              unit_amount: product.price,
              product_data: {
                name: product.name,
                description: product.description,
              },
            },
            quantity,
          })),
          metadata: {
            payment_type: "merchandise",
            merchandise_summary: orderSummary.slice(0, 450),
            merchandise_item_count: String(quantityTotal),
          },
          success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&type=merch`,
          cancel_url: `${origin}/payment-cancel?type=merch`,
        });

        if (db) {
          await db.insert(payments).values({
            stripeSessionId: session.id,
            programId: "merchandise",
            programName: "LIOTA × UOIA Merchandise",
            currency: "mxn",
            amount: totalAmount,
            status: "pending",
          });
        }

        if (!session.url) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe did not return a checkout link." });
        return { checkoutUrl: session.url };
      }),

    createCheckout: publicProcedure
      .input(z.object({
        programId: z.string(),
        currency: z.enum(["usd", "eur", "gbp", "mxn"]),
        leadId: z.string().optional(),
        customerEmail: z.string().email().optional(),
        customerName: z.string().optional(),
        origin: z.string(),
      }))
      .mutation(async ({ input }) => {
        const stripe = getStripe();
        const program = getProgramById(input.programId);
        if (!program) throw new TRPCError({ code: "NOT_FOUND", message: "Program not found" });
        const price = getPriceForCurrency(program, input.currency as ProgramCurrency);
        if (!price) throw new TRPCError({ code: "BAD_REQUEST", message: `This program is not available in ${input.currency.toUpperCase()}` });
        const db = await getDb();
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          mode: "payment",
          allow_promotion_codes: true,
          customer_email: input.customerEmail,
          line_items: [{
            price_data: {
              currency: input.currency,
              unit_amount: price.amount,
              product_data: {
                name: `${program.name} — Enrollment Deposit`,
                description: program.description,
                images: [],
              },
            },
            quantity: 1,
          }],
          metadata: {
            program_id: program.id,
            program_name: program.name,
            currency: input.currency,
            lead_id: input.leadId || "",
            customer_email: input.customerEmail || "",
            customer_name: input.customerName || "",
          },
          client_reference_id: input.leadId || undefined,
          success_url: `${input.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&lead_id=${input.leadId || ""}`,
          cancel_url: `${input.origin}/payment-cancel`,
        });
        if (db) {
          await db.insert(payments).values({
            stripeSessionId: session.id,
            programId: program.id,
            programName: program.name,
            currency: input.currency,
            amount: price.amount,
            status: "pending",
            customerEmail: input.customerEmail || null,
            customerName: input.customerName || null,
            leadId: input.leadId || null,
          });
        }
        return { checkoutUrl: session.url };
      }),

    listByLead: publicProcedure
      .input(z.object({ leadId: z.string().min(1) }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        return db.select().from(payments).where(eq(payments.leadId, input.leadId));
      }),

    adminList: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(payments).orderBy(desc(payments.createdAt)).limit(100);
    }),

    createAssessmentFeeCheckout: publicProcedure
      .input(z.object({
        leadId: z.string().optional(),
        customerEmail: z.string().email().optional(),
        customerName: z.string().optional(),
        studentName: z.string().optional(),
        origin: z.string(),
      }))
      .mutation(async ({ input }) => {
        const stripe = getStripe();
        const db = await getDb();
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          mode: "payment",
          allow_promotion_codes: true,
          customer_email: input.customerEmail,
          line_items: [{
            price_data: {
              currency: "usd",
              unit_amount: 9900, // $99.00 USD
              product_data: {
                name: "Application & Assessment Fee — 2026–2027 School Year",
                description: `Student assessment for ${input.studentName || "applicant"} · Includes: Math, Reading (English & Spanish), Typing, Art, Writing. Scheduled after payment.`,
                images: [],
              },
            },
            quantity: 1,
          }],
          metadata: {
            payment_type: "assessment_fee",
            lead_id: input.leadId || "",
            student_name: input.studentName || "",
            customer_email: input.customerEmail || "",
            customer_name: input.customerName || "",
          },
          client_reference_id: input.leadId || undefined,
          success_url: `${input.origin}/payment-success?session_id={CHECKOUT_SESSION_ID}&lead_id=${input.leadId || ""}&type=assessment`,
          cancel_url: `${input.origin}/apply`,
        });
        if (db) {
          await db.insert(payments).values({
            stripeSessionId: session.id,
            programId: "assessment_fee",
            programName: "Application & Assessment Fee 2026–2027",
            currency: "usd",
            amount: 9900,
            status: "pending",
            customerEmail: input.customerEmail || null,
            customerName: input.customerName || null,
            leadId: input.leadId || null,
          });
        }
        return { checkoutUrl: session.url };
      }),
  }),

  admissions: router({
    submit: publicProcedure
      .input(admissionsSubmitInput)
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const leadId = nanoid(12).toUpperCase();
        let parentName = input.parentName;
        let studentLastName = input.studentLastName;

        // Returning families can confirm their re-enrollment with the email and first
        // name already on file. The lookup stays server-side and returns no existing
        // record to the browser; it only fills the required fields for the new record.
        if (input.isReturning && (!parentName || !studentLastName)) {
          const existingRecord = await db
            .select({ parentName: applications.parentName, studentLastName: applications.studentLastName })
            .from(applications)
            .where(and(eq(applications.parentEmail, input.parentEmail), eq(applications.studentFirstName, input.studentFirstName)))
            .orderBy(desc(applications.createdAt))
            .limit(1);
          parentName ??= existingRecord[0]?.parentName;
          studentLastName ??= existingRecord[0]?.studentLastName;
        }

        if (!parentName || !studentLastName) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "We could not match this returning family. Please provide the parent or guardian name and the student's last name.",
          });
        }
        const { preferredLanguage = "en", ...applicationInput } = { ...input, parentName, studentLastName };
        try {
          await db.insert(applications).values({
            ...applicationInput,
            leadId,
            status: "prospective",
            // Persist new returning-student enhancement fields explicitly
            returningStudents: input.returningStudents ?? null,
            returningDocumentKeys: input.returningDocumentKeys ?? null,
            scholarshipAttendanceViolation: input.scholarshipAttendanceViolation ?? null,
            attendanceViolationDetails: input.attendanceViolationDetails ?? null,
          });
        } catch (error) {
          console.error("[Admissions] Failed to save enrollment inquiry:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "We could not save this enrollment inquiry. Please try again or contact Admissions.",
          });
        }
        const scholarshipNote = applicationInput.scholarshipRequest
          ? ` | Scholarship requested — monthly budget: ${applicationInput.monthlyBudget || "not stated"}`
          : "";
        const attendanceNote = applicationInput.isReturning && applicationInput.scholarshipAttendanceViolation !== undefined
          ? applicationInput.scholarshipAttendanceViolation
            ? ` | ⚠️ ATTENDANCE CONCERN: ${applicationInput.attendanceViolationDetails || "No details provided"}`
            : " | ✓ Attendance confirmed consistent"
          : "";
        const multiStudentNote = applicationInput.isReturning && applicationInput.returningStudents
          ? (() => {
              try {
                const students = JSON.parse(applicationInput.returningStudents) as Array<{ name: string; previousTuition: string; nextTuition: string; currency: string }>;
                return students.length > 0
                  ? ` | Additional students: ${students.map(s => `${s.name || "unnamed"} (${s.currency} ${s.previousTuition} → ${s.nextTuition})`).join(", ")}`
                  : "";
              } catch { return ""; }
            })()
          : "";
        const returningNote = applicationInput.isReturning
          ? ` | RETURNING FAMILY — Student ID: ${applicationInput.existingStudentId || "not provided"}, Current tuition: ${applicationInput.tuitionCurrency || ""}${applicationInput.currentTuition || "?"}, Next year (6% increase): ${applicationInput.tuitionCurrency || ""}${applicationInput.nextYearTuition || "?"}${multiStudentNote}${attendanceNote}`
          : "";
        try {
          const notificationDelivered = await notifyOwner({
            title: applicationInput.isReturning ? "Re-Enrollment Request" : "New Admissions Inquiry",
            content: `${applicationInput.isReturning ? "Re-enrollment" : "New application"} from ${applicationInput.parentName} for student ${applicationInput.studentFirstName} ${applicationInput.studentLastName}. Lead ID: ${leadId}. Country: ${applicationInput.country || "Unknown"}.${scholarshipNote}${returningNote}`,
          });
          if (!notificationDelivered) console.warn(`[Admissions] Inquiry ${leadId} was saved, but the owner notification was not delivered.`);
        } catch (error) {
          console.error(`[Admissions] Inquiry ${leadId} was saved, but owner notification failed:`, error);
        }
        try {
          await sendFamilyResourcesEmail({
            db,
            parentName: applicationInput.parentName,
            parentEmail: applicationInput.parentEmail,
            language: preferredLanguage,
            source: "admissions_inquiry",
          });
        } catch (error) {
          console.error(`[Admissions] Inquiry ${leadId} was saved, but resource email failed:`, error);
        }
        return { leadId, success: true, parentName: applicationInput.parentName, studentLastName: applicationInput.studentLastName };
      }),

    list: admissionsReadProcedure
      .input(z.object({ status: z.string().optional(), search: z.string().optional(), showArchived: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        await seedDemoAdmissions();
        const db = await getDb();
        if (!db) return [];
        const results = await db.select().from(applications).orderBy(desc(applications.createdAt));
        // Never show hard-deleted records
        let filtered = results.filter(a => !a.isDeleted);
        // By default hide archived; show only when showArchived=true
        if (!input?.showArchived) filtered = filtered.filter(a => !a.isArchived);
        if (input?.status) filtered = filtered.filter(a => a.status === input.status);
        if (input?.search) {
          const s = input.search.toLowerCase();
          filtered = filtered.filter(a =>
            a.studentFirstName.toLowerCase().includes(s) ||
            a.studentLastName.toLowerCase().includes(s) ||
            a.parentEmail.toLowerCase().includes(s) ||
            a.leadId.toLowerCase().includes(s)
          );
        }
        return filtered;
      }),

    archive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(applications).set({ isArchived: true, archivedAt: new Date() }).where(eq(applications.id, input.id));
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: "Application archived",
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        return { success: true };
      }),

    unarchive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(applications).set({ isArchived: false, archivedAt: null }).where(eq(applications.id, input.id));
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: "Application restored from archive",
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        // Soft delete — mark as deleted, never physically remove
        await db.update(applications).set({ isDeleted: true, deletedAt: new Date() }).where(eq(applications.id, input.id));
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: "Application deleted by admin",
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        return { success: true };
      }),

    get: admissionsReadProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const result = await db.select().from(applications).where(eq(applications.id, input.id)).limit(1);
        if (!result[0]) throw new TRPCError({ code: "NOT_FOUND" });
        const logs = await db.select().from(activityLog).where(eq(activityLog.applicationId, input.id)).orderBy(desc(activityLog.createdAt));
        return { application: result[0], logs };
      }),

    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["prospective", "under_review", "interview_scheduled", "scholarship_review", "accepted", "enrolled", "declined", "withdrawn"]),
        note: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const updates: Record<string, unknown> = { status: input.status };
        if (input.status === "accepted") updates.acceptedAt = new Date();
        if (input.status === "enrolled") updates.enrolledAt = new Date();
        await db.update(applications).set(updates).where(eq(applications.id, input.id));
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: `Status changed to: ${input.status}`,
          note: input.note || null,
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        return { success: true };
      }),

    assignScholarship: adminProcedure
      .input(z.object({
        id: z.number(),
        scholarshipName: z.string(),
        scholarshipPercent: z.number().min(0).max(100),
        customAmount: z.number().optional(),
        startDate: z.string().optional(),
        residentialPlacement: z.string().optional(),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const appResult = await db.select().from(applications).where(eq(applications.id, input.id)).limit(1);
        const app = appResult[0];
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        let baseTuition = 1500;
        if (app.programId) {
          const prog = await db.select().from(programs).where(eq(programs.id, app.programId)).limit(1);
          if (prog[0]) baseTuition = parseFloat(prog[0].baseTuition);
        }
        const scholarshipAmount = input.customAmount ?? (baseTuition * input.scholarshipPercent / 100);
        const familyInvestment = baseTuition - scholarshipAmount;
        const studentId = app.studentId || `UNI-${nanoid(8).toUpperCase()}`;
        await db.update(applications).set({
          scholarshipName: input.scholarshipName,
          scholarshipPercent: input.scholarshipPercent.toString(),
          scholarshipAmount: scholarshipAmount.toString(),
          familyInvestment: familyInvestment.toString(),
          startDate: input.startDate || null,
          residentialPlacement: input.residentialPlacement || null,
          adminNotes: input.adminNotes || null,
          studentId,
          status: "accepted",
          acceptedAt: new Date(),
        }).where(eq(applications.id, input.id));
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: `Scholarship assigned: ${input.scholarshipName} (${input.scholarshipPercent}%)`,
          note: `Award: ${scholarshipAmount} | Family Investment: ${familyInvestment}`,
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        return { success: true, studentId, scholarshipAmount, familyInvestment };
      }),

    generateAwardLetter: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const result = await db.select().from(applications).where(eq(applications.id, input.id)).limit(1);
        const app = result[0];
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        if (app.status !== "accepted" && app.status !== "enrolled")
          throw new TRPCError({ code: "BAD_REQUEST", message: "Application must be accepted before generating award letter" });
        let programName = "Universal One International Academy";
        let currency = "USD";
        let baseTuition = 1500;
        if (app.programId) {
          const prog = await db.select().from(programs).where(eq(programs.id, app.programId)).limit(1);
          if (prog[0]) { programName = prog[0].name; currency = prog[0].currency; baseTuition = parseFloat(prog[0].baseTuition); }
        }
        const currencySymbols: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", MXN: "MX$" };
        const sym = currencySymbols[currency] || "$";
        const awardAmount = parseFloat(app.scholarshipAmount || "0");
        const familyInvestment = parseFloat(app.familyInvestment || baseTuition.toString());
        const scholarshipPct = parseFloat(app.scholarshipPercent || "0");
        const issueDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        return {
          studentId: app.studentId,
          leadId: app.leadId,
          studentFirstName: app.studentFirstName,
          studentLastName: app.studentLastName,
          parentName: app.parentName,
          parentEmail: app.parentEmail,
          programName,
          currency,
          sym,
          baseTuition,
          scholarshipName: app.scholarshipName || "Recognition Award",
          scholarshipPct,
          awardAmount,
          familyInvestment,
          startDate: app.startDate || "To be confirmed",
          residentialPlacement: app.residentialPlacement || "To be confirmed",
          issueDate,
          acceptedAt: app.acceptedAt,
        };
      }),

    notifyFamily: adminProcedure
      .input(z.object({
        id: z.number(),
        message: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const result = await db.select().from(applications).where(eq(applications.id, input.id)).limit(1);
        const app = result[0];
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        await db.insert(activityLog).values({
          applicationId: input.id,
          action: "Family notified",
          note: input.message,
          performedBy: ctx.user.name || ctx.user.email || "Admin",
        });
        await notifyOwner({
          title: `Family Notification Sent — ${app.studentFirstName} ${app.studentLastName}`,
          content: `Message sent to ${app.parentName} (${app.parentEmail}): ${input.message}`,
        });
        return { success: true };
      }),

    scheduleVisit: publicProcedure
      .input(z.object({
        parentName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        studentName: z.string().optional(),
        studentAge: z.string().optional(),
        preferredDate: z.string().min(1),
        preferredTime: z.string().optional(),
        visitType: z.string().optional(),
        questions: z.string().optional(),
        leadId: z.string().optional(),
        preferredLanguage: z.enum(["en", "es"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
        await db.insert(visitRequests).values({
          parentName: input.parentName,
          email: input.email,
          phone: input.phone || null,
          studentName: input.studentName || null,
          studentAge: input.studentAge || null,
          preferredDate: input.preferredDate,
          preferredTime: input.preferredTime || "10:00 AM",
          visitType: input.visitType || "campus_tour",
          questions: input.questions || null,
          leadId: input.leadId || null,
          status: "pending",
        });
        await notifyOwner({
          title: `Campus Visit Request — ${input.parentName}`,
          content: `${input.parentName} (${input.email}) has requested a campus visit.\nStudent: ${input.studentName || "Not specified"}, Age: ${input.studentAge || "N/A"}\nDate: ${input.preferredDate} at ${input.preferredTime || "10:00 AM"}\nVisit type: ${input.visitType || "campus_tour"}\nLead ID: ${input.leadId || "New visitor"}\nQuestions: ${input.questions || "None"}`,
        });
        try {
          await sendFamilyResourcesEmail({
            db,
            parentName: input.parentName,
            parentEmail: input.email,
            language: input.preferredLanguage || "en",
            source: "visit_request",
          });
        } catch (error) {
          console.error("[Admissions] Visit was saved, but resource email failed:", error);
        }
        return { success: true };
      }),

    stats: admissionsReadProcedure.query(async () => {
      const db = await getDb();
      if (!db) return { total: 0, byStatus: {} as Record<string, number>, recentCount: 0, totalRevenue: 0 };
      const all = await db.select().from(applications);
      const byStatus: Record<string, number> = {};
      for (const a of all) {
        byStatus[a.status] = (byStatus[a.status] || 0) + 1;
      }
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const recentCount = all.filter(a => new Date(a.createdAt) > weekAgo).length;
      const enrolled = all.filter(a => a.status === "enrolled");
      const totalRevenue = enrolled.reduce((sum, a) => sum + parseFloat(a.familyInvestment || "0"), 0);
      return { total: all.length, byStatus, recentCount, totalRevenue };
    }),
  }),

  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({ email: z.string().email(), source: z.string().optional() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        // Upsert — ignore duplicate emails silently
        try {
          await db.insert(newsletterSubscribers).values({
            email: input.email.trim().toLowerCase(),
            source: input.source || "popup",
          });
        } catch {
          // Duplicate email — already subscribed, treat as success
        }
        await notifyOwner({
          title: "New Newsletter Subscriber",
          content: `${input.email} subscribed via ${input.source || "popup"}.`,
        });
        return { success: true };
      }),

    adminList: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.subscribedAt));
    }),
  }),

    journal: router({
    // Student: submit a new weekly journal entry
    submit: protectedProcedure
      .input(z.object({
        weekNumber: z.number().int().min(1).max(52),
        schoolYear: z.string().optional(),
        sportsAndPractice: z.object({
          sport: z.string().optional(),
          schedule: z.string().optional(),
          performanceReflection: z.string().optional(),
          coachFeedback: z.string().optional(),
          goals: z.string().optional(),
        }),
        academics: z.object({
          classes: z.string().optional(),
          assignments: z.string().optional(),
          performance: z.string().optional(),
          challenges: z.string().optional(),
          improvements: z.string().optional(),
        }),
        homeDormLife: z.object({
          livingSituation: z.string().optional(),
          wellbeing: z.string().optional(),
          nutrition: z.string().optional(),
          sleep: z.string().optional(),
          roommates: z.string().optional(),
        }),
        communityAndSocial: z.object({
          communityInteractions: z.string().optional(),
          culturalAdjustment: z.string().optional(),
          friendships: z.string().optional(),
          activities: z.string().optional(),
        }),
        overallReflection: z.object({
          learnings: z.string().optional(),
          gratitude: z.string().optional(),
          growthAreas: z.string().optional(),
          nextWeekGoals: z.string().optional(),
        }),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.insert(journals).values({
          studentId: ctx.user.id,
          weekNumber: input.weekNumber,
          schoolYear: input.schoolYear || "2026-2027",
          sportsAndPractice: JSON.stringify(input.sportsAndPractice),
          academics: JSON.stringify(input.academics),
          homeDormLife: JSON.stringify(input.homeDormLife),
          communityAndSocial: JSON.stringify(input.communityAndSocial),
          overallReflection: JSON.stringify(input.overallReflection),
          status: "pending",
        });
        await notifyOwner({
          title: "New Weekly Journal Submitted",
          content: `${ctx.user.name || ctx.user.email} submitted Week ${input.weekNumber} journal for ${input.schoolYear || "2026-2027"}.`,
        });
        return { success: true };
      }),

    // Student: list own journal entries
    myJournals: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(journals)
        .where(eq(journals.studentId, ctx.user.id))
        .orderBy(desc(journals.submittedAt));
    }),

    // Student: get a single journal entry (own only)
    getMyEntry: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const result = await db.select().from(journals)
          .where(eq(journals.id, input.id)).limit(1);
        if (!result[0]) throw new TRPCError({ code: "NOT_FOUND" });
        if (result[0].studentId !== ctx.user.id && ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN" });
        const review = await db.select().from(journalReviews)
          .where(eq(journalReviews.journalId, input.id)).limit(1);
        return { journal: result[0], review: review[0] || null };
      }),

    // Admin: list all journals with optional status filter
    adminList: adminProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const all = await db.select().from(journals).orderBy(desc(journals.submittedAt));
        if (input?.status) return all.filter(j => j.status === input.status);
        return all;
      }),

    // Admin: get full journal detail with student info and review
    adminGet: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const result = await db.select().from(journals).where(eq(journals.id, input.id)).limit(1);
        if (!result[0]) throw new TRPCError({ code: "NOT_FOUND" });
        // student info is available via the journal record's studentId
        const review = await db.select().from(journalReviews).where(eq(journalReviews.journalId, input.id)).limit(1);
        return { journal: result[0], review: review[0] || null };
      }),

    // Admin: review a journal (approve / hold / reject)
    review: adminProcedure
      .input(z.object({
        journalId: z.number(),
        decision: z.enum(["approved", "held", "rejected"]),
        internalNotes: z.string().optional(),
        parentEmail: z.string().email().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const newStatus = input.decision === "approved" ? "approved" : input.decision === "held" ? "held" : "rejected";
        await db.update(journals).set({ status: newStatus }).where(eq(journals.id, input.journalId));
        // Upsert review record
        const existing = await db.select().from(journalReviews).where(eq(journalReviews.journalId, input.journalId)).limit(1);
        if (existing[0]) {
          await db.update(journalReviews).set({
            decision: input.decision,
            internalNotes: input.internalNotes || null,
            parentEmail: input.parentEmail || null,
            adminId: ctx.user.id,
            reviewedAt: new Date(),
          }).where(eq(journalReviews.id, existing[0].id));
        } else {
          await db.insert(journalReviews).values({
            journalId: input.journalId,
            adminId: ctx.user.id,
            decision: input.decision,
            internalNotes: input.internalNotes || null,
            parentEmail: input.parentEmail || null,
            forwardedToParent: false,
          });
        }
        return { success: true };
      }),

    // Admin: forward approved journal to parent email
    forwardToParent: adminProcedure
      .input(z.object({
        journalId: z.number(),
        parentEmail: z.string().email(),
        studentName: z.string(),
        weekNumber: z.number(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        // Mark as forwarded in the review record
        const review = await db.select().from(journalReviews).where(eq(journalReviews.journalId, input.journalId)).limit(1);
        if (review[0]) {
          await db.update(journalReviews).set({
            forwardedToParent: true,
            forwardedAt: new Date(),
            parentEmail: input.parentEmail,
          }).where(eq(journalReviews.id, review[0].id));
        }
        await db.update(journals).set({ status: "forwarded_to_parent" }).where(eq(journals.id, input.journalId));
        // Notify owner that it was forwarded
        await notifyOwner({
          title: "Journal Forwarded to Parent",
          content: `Week ${input.weekNumber} journal for ${input.studentName} was forwarded to ${input.parentEmail}.`,
        });
        return { success: true, message: `Journal forwarded to ${input.parentEmail}` };
      }),
  }),

  cms: cmsRouter,
  staffAuth: staffAuthRouter,

  staffApplications: router({
    // Public: submit a new staff/job application
    submit: publicProcedure
      .input(z.object({
        fullName: z.string().min(2),
        email: z.string().email(),
        phone: z.string().optional(),
        positionInterest: z.string().min(2),
        cvKey: z.string().optional(),
        cvUrl: z.string().optional(),
        coverLetter: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const appId = "STAFF-" + nanoid(8).toUpperCase();
        await db.insert(staffApplications).values({
          appId,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone || null,
          positionInterest: input.positionInterest,
          cvKey: input.cvKey || null,
          cvUrl: input.cvUrl || null,
          coverLetter: input.coverLetter || null,
          status: "new",
        });
        await notifyOwner({
          title: `New Staff Application — ${input.positionInterest}`,
          content: `${input.fullName} (${input.email}) applied for: ${input.positionInterest}.${input.phone ? ` Phone: ${input.phone}.` : ""} Application ID: ${appId}.${input.coverLetter ? ` Cover letter submitted.` : ""} ${input.cvUrl ? `CV uploaded.` : "No CV uploaded."}`,
        });
        return { success: true, appId };
      }),

    // Admin: list all staff applications
    adminList: adminProcedure
      .input(z.object({ status: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const all = await db.select().from(staffApplications).orderBy(desc(staffApplications.createdAt));
        if (input?.status && input.status !== "all") return all.filter(a => a.status === input.status);
        return all;
      }),

    // Admin: update status / add notes
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "reviewing", "interview", "hired", "declined"]).optional(),
        adminNotes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(staffApplications).set({
          ...(input.status && { status: input.status }),
          ...(input.adminNotes !== undefined && { adminNotes: input.adminNotes }),
        }).where(eq(staffApplications.id, input.id));
        return { success: true };
      }),
  }),

  // Google Admin Accounts (whitelist management for Gmail login)
  googleAdmins: router({
    list: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) return [];
      return db.select().from(adminGoogleAccounts).orderBy(adminGoogleAccounts.createdAt);
    }),
    add: publicProcedure
      .input(z.object({ email: z.string().email(), name: z.string().optional(), role: z.enum(["admin", "teacher"]).default("teacher") }))
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const existing = await db.select().from(adminGoogleAccounts).where(eq(adminGoogleAccounts.email, input.email.toLowerCase())).limit(1);
        if (existing.length > 0) throw new TRPCError({ code: "CONFLICT", message: "This email is already whitelisted." });
        await db.insert(adminGoogleAccounts).values({ email: input.email.toLowerCase(), name: input.name ?? null, role: input.role, isActive: true, addedBy: payload.email as string ?? "admin" });
        return { success: true };
      }),
    toggleActive: publicProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(adminGoogleAccounts).set({ isActive: input.isActive }).where(eq(adminGoogleAccounts.id, input.id));
        return { success: true };
      }),
    updateRole: publicProcedure
      .input(z.object({ id: z.number(), role: z.enum(["admin", "teacher"]) }))
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.update(adminGoogleAccounts).set({ role: input.role }).where(eq(adminGoogleAccounts.id, input.id));
        return { success: true };
      }),
    remove: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        await db.delete(adminGoogleAccounts).where(eq(adminGoogleAccounts.id, input.id));
        return { success: true };
      }),
  }),
  // ─── Email Templates (CRUD, staff-auth required) ───────────────────────────
  emailTemplates: router({
    list: router({
      all: publicProcedure.query(async ({ ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        const db = await getDb();
        if (!db) return [];
        return db.select().from(emailTemplates).orderBy(desc(emailTemplates.createdAt));
      }),
    }),
    ensureEnrollmentTemplates: publicProcedure.mutation(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });

      const enrollmentTemplates = [
        {
          name: "Enrollment 2026–2027 · Español",
          subject: "Actualización de inscripción 2026–2027 | Universal One International Academy / LIOTA",
          category: "admissions" as const,
          body: `<p>Estimados padres y tutores,</p><p>¡Esperamos que este mensaje los encuentre muy bien!</p><p>Mientras nos preparamos para el ciclo escolar 2026–2027, estamos actualizando nuestros sistemas con un nuevo software de gestión. Esta mejora busca agilizar los procesos de inscripción, facilitar los trámites y brindar una comunicación más rápida, clara y eficiente entre el colegio y las familias.</p><p>Para completar este proceso, les pedimos que actualicen sus datos y completen la inscripción digital de su(s) hijo(s) directamente en nuestro sitio web.</p><p><a href="https://universaloneacademy.com/apply">Actualizar datos y completar la inscripción</a></p><p>Agradecemos su apoyo y colaboración para seguir fortaleciendo nuestra comunidad educativa.</p><p>Atentamente,<br><strong>Dirección Escolar<br>Universal One International Academy / LIOTA</strong></p>`,
        },
        {
          name: "Enrollment 2026–2027 · English",
          subject: "2026–2027 Digital Registration Update | Universal One International Academy / LIOTA",
          category: "admissions" as const,
          body: `<p>Dear Parents and Guardians,</p><p>We hope this message finds you well!</p><p>As we prepare for the 2026–2027 school year, we are upgrading our systems with new management software. This improvement is designed to streamline registration, simplify administrative tasks, and provide faster, clearer communication between the school and families.</p><p>Please update your information and complete your child’s digital registration for the upcoming school year directly on our website.</p><p><a href="https://universaloneacademy.com/apply">Update information and complete registration</a></p><p>Thank you for your continued support and partnership as we strengthen our school community.</p><p>Warm regards,<br><strong>School Administration<br>Universal One International Academy / LIOTA</strong></p>`,
        },
      ];

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const existing = await db.select({ name: emailTemplates.name }).from(emailTemplates)
        .where(inArray(emailTemplates.name, enrollmentTemplates.map(template => template.name)));
      const existingNames = new Set(existing.map(template => template.name));
      const templatesToCreate = enrollmentTemplates
        .filter(template => !existingNames.has(template.name))
        .map(template => ({ ...template, createdBy: "Enrollment workspace" }));
      if (templatesToCreate.length > 0) await db.insert(emailTemplates).values(templatesToCreate);
      return { created: templatesToCreate.map(template => template.name) };
    }),
    create: publicProcedure.input(z.object({
      name: z.string().min(1),
      subject: z.string().min(1),
      body: z.string().min(1),
      category: z.enum(["admissions", "staff", "general"]).default("general"),
    })).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const createdBy = (payload.name as string) ?? (payload.email as string) ?? "admin";
      await db.insert(emailTemplates).values({ ...input, createdBy });
      return { success: true };
    }),
    update: publicProcedure.input(z.object({
      id: z.number(),
      name: z.string().min(1),
      subject: z.string().min(1),
      body: z.string().min(1),
      category: z.enum(["admissions", "staff", "general"]),
    })).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const { id, ...rest } = input;
      await db.update(emailTemplates).set({ ...rest, updatedAt: new Date() }).where(eq(emailTemplates.id, id));
      return { success: true };
    }),
    delete: publicProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.delete(emailTemplates).where(eq(emailTemplates.id, input.id));
      return { success: true };
    }),
  }),

  // ─── Email Send + Logs (staff-auth required) ─────────────────────────────────
  email: router({
    deliveryStatus: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });
      return { configured: Boolean(process.env.RESEND_API_KEY) };
    }),

    importParentContacts: publicProcedure.input(parentContactImportInput).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN", message: "Admissions or administrator access is required." });

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const uniqueContacts = Array.from(new Map(input.contacts.map(contact => [contact.email.trim().toLowerCase(), {
        ...contact,
        email: contact.email.trim().toLowerCase(),
      }])).values());
      const createdBy = (payload.name as string) ?? (payload.email as string) ?? "staff";
      const now = new Date();

      for (const contact of uniqueContacts) {
        await db.insert(parentContacts).values({
          parentName: contact.parentName,
          email: contact.email,
          phone: contact.phone || null,
          studentNames: contact.studentName || null,
          source: "UOIA parent list import 2026-2027",
          tags: "parent,UOIA-import,2026-2027",
          notes: "Imported from the UOIA parent enrollment list for private staff email communication.",
          isActive: true,
          createdBy,
          updatedAt: now,
        }).onDuplicateKeyUpdate({
          set: {
            parentName: contact.parentName,
            phone: contact.phone || null,
            studentNames: contact.studentName || null,
            source: "UOIA parent list import 2026-2027",
            tags: "parent,UOIA-import,2026-2027",
            notes: "Imported from the UOIA parent enrollment list for private staff email communication.",
            isActive: true,
            createdBy,
            updatedAt: now,
          },
        });
      }

      return { stored: uniqueContacts.length };
    }),

    bulkRecipients: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });

      const db = await getDb();
      if (!db) return [];
      const importedContacts = await db.select({
        id: parentContacts.id,
        parentName: parentContacts.parentName,
        email: parentContacts.email,
        studentNames: parentContacts.studentNames,
        createdAt: parentContacts.createdAt,
      }).from(parentContacts).where(eq(parentContacts.isActive, true)).orderBy(desc(parentContacts.createdAt));
      const savedApplications = await db.select({
        id: applications.id,
        parentName: applications.parentName,
        parentEmail: applications.parentEmail,
        studentFirstName: applications.studentFirstName,
        studentLastName: applications.studentLastName,
        createdAt: applications.createdAt,
      }).from(applications).where(and(eq(applications.isDeleted, false), eq(applications.isArchived, false))).orderBy(desc(applications.createdAt));

      const grouped = new Map<string, { source: "application" | "contact"; applicationId?: number; contactId?: number; parentName: string; email: string; studentNames: string[]; createdAt: Date }>();
      for (const contact of importedContacts) {
        const email = contact.email.trim().toLowerCase();
        if (!email || grouped.has(email)) continue;
        grouped.set(email, {
          source: "contact",
          contactId: contact.id,
          parentName: contact.parentName,
          email,
          studentNames: contact.studentNames?.split(";").map(name => name.trim()).filter(Boolean) ?? [],
          createdAt: contact.createdAt,
        });
      }
      for (const application of savedApplications) {
        const email = application.parentEmail.trim().toLowerCase();
        if (!email) continue;
        const studentName = `${application.studentFirstName} ${application.studentLastName}`.trim();
        const existing = grouped.get(email);
        if (existing) {
          if (studentName && !existing.studentNames.includes(studentName)) existing.studentNames.push(studentName);
          continue;
        }
        grouped.set(email, {
          source: "application",
          applicationId: application.id,
          parentName: application.parentName,
          email,
          studentNames: studentName ? [studentName] : [],
          createdAt: application.createdAt,
        });
      }
      return Array.from(grouped.values());
    }),

    bulkHistory: publicProcedure
      .input(z.object({ limit: z.number().int().min(1).max(200).default(100) }).optional())
      .query(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });

        const db = await getDb();
        if (!db) return [];
        const logs = await db.select({
          id: emailLogs.id,
          toEmail: emailLogs.toEmail,
          toName: emailLogs.toName,
          subject: emailLogs.subject,
          templateName: emailLogs.templateName,
          attachments: emailLogs.attachments,
          sentBy: emailLogs.sentBy,
          status: emailLogs.status,
          errorMessage: emailLogs.errorMessage,
          sentAt: emailLogs.sentAt,
        }).from(emailLogs).orderBy(desc(emailLogs.sentAt));
        const limit = input?.limit ?? 100;
        return logs
          .filter(log => log.templateName?.startsWith("Bulk parent: ") || log.templateName === "Bulk parent email" || log.templateName === "2026–2027 registration update")
          .slice(0, limit)
          .map(log => ({
            ...log,
            deliveryState: log.status === "sent" ? "accepted_by_email_provider" as const : "failed" as const,
          }));
      }),

    bulkSend: publicProcedure.input(bulkParentEmailInput).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN", message: "Admissions or administrator access is required." });
      if (!process.env.RESEND_API_KEY) {
        throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Email delivery is not configured. Add RESEND_API_KEY in Settings → Secrets before sending." });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const applicationIds = Array.from(new Set(input.recipients.filter(recipient => recipient.source === "application").map(recipient => recipient.applicationId!)));
      const contactIds = Array.from(new Set(input.recipients.filter(recipient => recipient.source === "contact").map(recipient => recipient.contactId!)));
      const savedApplications = applicationIds.length > 0
        ? await db.select({
            id: applications.id,
            parentName: applications.parentName,
            parentEmail: applications.parentEmail,
            studentFirstName: applications.studentFirstName,
            studentLastName: applications.studentLastName,
          }).from(applications).where(and(inArray(applications.id, applicationIds), eq(applications.isDeleted, false), eq(applications.isArchived, false)))
        : [];
      const savedContacts = contactIds.length > 0
        ? await db.select({
            id: parentContacts.id,
            parentName: parentContacts.parentName,
            email: parentContacts.email,
            studentNames: parentContacts.studentNames,
          }).from(parentContacts).where(and(inArray(parentContacts.id, contactIds), eq(parentContacts.isActive, true)))
        : [];
      const applicationsById = new Map(savedApplications.map(application => [application.id, application]));
      const contactsById = new Map(savedContacts.map(contact => [contact.id, contact]));

      const recipientsByEmail = new Map<string, {
        email: string;
        parentName?: string;
        studentName?: string;
        applicationId?: number;
      }>();
      for (const recipient of input.recipients) {
        let resolved = {
          email: recipient.email.trim().toLowerCase(),
          parentName: recipient.parentName,
          studentName: recipient.studentName,
          applicationId: recipient.applicationId,
        };
        if (recipient.source === "application") {
          const savedApplication = applicationsById.get(recipient.applicationId!);
          if (!savedApplication) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "A saved parent contact is no longer available. Refresh and review the recipients again." });
          }
          resolved = {
            email: savedApplication.parentEmail.trim().toLowerCase(),
            parentName: savedApplication.parentName,
            studentName: `${savedApplication.studentFirstName} ${savedApplication.studentLastName}`.trim(),
            applicationId: savedApplication.id,
          };
        }
        if (recipient.source === "contact") {
          const savedContact = contactsById.get(recipient.contactId!);
          if (!savedContact) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "A saved parent contact is no longer available. Refresh and review the recipients again." });
          }
          resolved = {
            email: savedContact.email.trim().toLowerCase(),
            parentName: savedContact.parentName,
            studentName: savedContact.studentNames ?? undefined,
            applicationId: undefined,
          };
        }
        if (!recipientsByEmail.has(resolved.email)) recipientsByEmail.set(resolved.email, resolved);
      }

      const recipients = Array.from(recipientsByEmail.values());
      if (recipients.length === 0) throw new TRPCError({ code: "BAD_REQUEST", message: "Select at least one recipient with a valid email address." });
      if (recipients.length > MAX_BULK_EMAIL_RECIPIENTS) throw new TRPCError({ code: "BAD_REQUEST", message: `A single send is limited to ${MAX_BULK_EMAIL_RECIPIENTS} parents.` });

      const attachmentReferences = normalizeEmailAttachments(input.attachments ?? []);
      const attachments = await prepareEmailAttachments(attachmentReferences);
      const attachmentMetadata = attachmentAuditMetadata(attachmentReferences);
      const sentBy = (payload.name as string) ?? (payload.email as string) ?? "staff";
      const templateName = `Bulk parent: ${(input.templateName ?? "Parent email").slice(0, 114)}`;
      const failures: Array<{ email: string; error: string }> = [];
      let sent = 0;

      for (const recipient of recipients) {
        const personalizedBody = fillBulkEmailPlaceholders(input.body, recipient, true);
        const personalizedSubject = fillBulkEmailPlaceholders(input.subject, recipient, false);
        const result = await sendEmail({
          to: recipient.email,
          toName: recipient.parentName,
          subject: personalizedSubject,
          html: buildHtmlEmail(personalizedBody, personalizedSubject),
          attachments: attachments.length > 0 ? attachments : undefined,
        });
        await db.insert(emailLogs).values({
          toEmail: recipient.email,
          toName: recipient.parentName ?? null,
          subject: personalizedSubject,
          body: personalizedBody,
          templateId: input.templateId ?? null,
          templateName,
          attachments: attachmentMetadata,
          applicationId: recipient.applicationId ?? null,
          sentBy,
          status: result.success ? "sent" : "failed",
          errorMessage: result.error ?? null,
        });
        if (result.success) {
          sent += 1;
        } else {
          failures.push({ email: recipient.email, error: result.error ?? "Unknown delivery error" });
        }
      }

      return { success: failures.length === 0, sent, failed: failures.length, total: recipients.length, failures };
    }),

    send: publicProcedure.input(z.object({
      toEmail: z.string().email(),
      toName: z.string().optional(),
      cc: z.array(z.string().email()).optional(),
      bcc: z.array(z.string().email()).optional(),
      subject: z.string().min(1),
      body: z.string().min(1),
      templateId: z.number().optional(),
      templateName: z.string().optional(),
      attachments: z.array(emailAttachmentInput).max(MAX_EMAIL_ATTACHMENTS).optional(),
      applicationId: z.number().optional(),
      staffAppId: z.number().optional(),
    })).mutation(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      const sentBy = (payload.name as string) ?? (payload.email as string) ?? "admin";
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const attachmentReferences = normalizeEmailAttachments(input.attachments ?? []);
      const attachments = await prepareEmailAttachments(attachmentReferences);
      const attachmentMetadata = attachmentAuditMetadata(attachmentReferences);
      const html = buildHtmlEmail(input.body, input.subject);
      const result = await sendEmail({
        to: input.toEmail,
        toName: input.toName,
        cc: input.cc,
        bcc: input.bcc,
        subject: input.subject,
        html,
        attachments: attachments.length > 0 ? attachments : undefined,
      });
      await db.insert(emailLogs).values({
        toEmail: input.toEmail,
        toName: input.toName ?? null,
        cc: input.cc ? input.cc.join(", ") : null,
        bcc: input.bcc ? input.bcc.join(", ") : null,
        subject: input.subject,
        body: input.body,
        templateId: input.templateId ?? null,
        templateName: input.templateName ?? null,
        attachments: attachmentMetadata,
        applicationId: input.applicationId ?? null,
        staffAppId: input.staffAppId ?? null,
        sentBy,
        status: result.success ? "sent" : "failed",
        errorMessage: result.error ?? null,
      });
      if (!result.success) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: result.error ?? "Failed to send email" });
      }
      return { success: true, messageId: result.messageId };
    }),

    logs: publicProcedure.input(z.object({
      applicationId: z.number().optional(),
      staffAppId: z.number().optional(),
    })).query(async ({ input, ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      const db = await getDb();
      if (!db) return [];
      const conditions = [];
      if (input.applicationId) conditions.push(eq(emailLogs.applicationId, input.applicationId));
      if (input.staffAppId) conditions.push(eq(emailLogs.staffAppId, input.staffAppId));
      if (conditions.length === 0) return [];
      return db.select().from(emailLogs).where(and(...conditions)).orderBy(desc(emailLogs.sentAt));
    }),
  }),

  visitRequests: router({
    list: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });
      const db = await getDb();
      if (!db) return [];
      return db.select().from(visitRequests).orderBy(desc(visitRequests.createdAt));
    }),
    updateStatus: publicProcedure
      .input(z.object({ id: z.number(), status: z.string(), notes: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const cookieHeader = ctx.req.headers.cookie || "";
        const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
        if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { payload } = await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
        if (payload.role !== "admin" && payload.role !== "admissions") throw new TRPCError({ code: "FORBIDDEN" });
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const updateData: Record<string, unknown> = { status: input.status };
        if (input.notes !== undefined) updateData.questions = input.notes;
        await db.update(visitRequests).set(updateData).where(eq(visitRequests.id, input.id));
        return { success: true };
      }),
  }),
  trackSelections: router({
    submit: publicProcedure.input(z.object({
      studentName: z.string().min(2),
      gradeLevel: z.string().min(1),
      parentName: z.string().min(2),
      contactEmail: z.string().email(),
      whatsapp: z.string().optional(),
      choice1: z.string().min(1),
      choice2: z.string().min(1),
      choice3: z.string().min(1),
      intensiveBlock: z.string().min(1),
      priorExperience: z.string().optional(),
      deviceConfirmed: z.boolean(),
      parentSignature: z.string().min(2),
    })).mutation(async ({ input }) => {
      if (input.choice1 === input.choice2 || input.choice1 === input.choice3 || input.choice2 === input.choice3) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Each track choice must be different." });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.insert(trackSelections).values({
        studentName: input.studentName,
        gradeLevel: input.gradeLevel,
        parentName: input.parentName,
        contactEmail: input.contactEmail,
        whatsapp: input.whatsapp ?? null,
        choice1: input.choice1,
        choice2: input.choice2,
        choice3: input.choice3,
        intensiveBlock: input.intensiveBlock,
        priorExperience: input.priorExperience ?? null,
        deviceConfirmed: input.deviceConfirmed,
        parentSignature: input.parentSignature,
      });
      await notifyOwner({
        title: `New Track Selection: ${input.studentName}`,
        content: `${input.parentName} submitted track selections for ${input.studentName} (${input.gradeLevel}).\n1st: ${input.choice1}\n2nd: ${input.choice2}\n3rd: ${input.choice3}\nIntensive: ${input.intensiveBlock}`,
      });
      return { success: true };
    }),

    list: publicProcedure.query(async ({ ctx }) => {
      const cookieHeader = ctx.req.headers.cookie || "";
      const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${STAFF_COOKIE}=([^;]+)`));
      if (!match) throw new TRPCError({ code: "UNAUTHORIZED" });
      await jwtVerify(match[1], getStaffSecret()).catch(() => { throw new TRPCError({ code: "UNAUTHORIZED" }); });
      const db = await getDb();
      if (!db) return [];
      return db.select().from(trackSelections).orderBy(desc(trackSelections.submittedAt));
    }),
  }),
});
export type AppRouter = typeof appRouter;
