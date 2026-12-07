import type { Request } from "express";
import { TRPCError } from "@trpc/server";
import { and, desc, eq } from "drizzle-orm";
import { applications, payments } from "../drizzle/schema";
import { getDb } from "./db";
import { requireEnrollmentFamily } from "./enrollmentService";
import { normalizeEnrollmentEmail, secureEqual } from "./enrollmentSecurity";

/** Email and Lead ID locate a record, but never prove the right to read it. */
export async function verifiedPortalApplication(
  req: Request,
  requested: { leadId?: string; email?: string } = {},
) {
  const family = await requireEnrollmentFamily(req);
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Family file is unavailable." });
  const [application] = await db.select().from(applications).where(and(
    eq(applications.id, family.applicationId),
    eq(applications.isDeleted, false),
    eq(applications.isArchived, false),
  )).limit(1);
  if (
    !application || application.isDeleted || application.isArchived ||
    family.expiresAtMs <= Date.now() ||
    !secureEqual(normalizeEnrollmentEmail(application.parentEmail), family.email) ||
    (requested.leadId !== undefined && requested.leadId.trim().toUpperCase() !== application.leadId) ||
    (requested.email !== undefined && normalizeEnrollmentEmail(requested.email) !== family.email)
  ) {
    // The same response covers nonexistent, archived and another family's IDs.
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Please verify access to this family's file." });
  }
  return application;
}

export async function getFamilyPortalStatus(req: Request, requested: { leadId?: string; email?: string } = {}) {
  const app = await verifiedPortalApplication(req, requested);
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
}

export async function getFamilyPaymentHistory(req: Request, leadId: string) {
  const app = await verifiedPortalApplication(req, { leadId });
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Payment history is unavailable." });
  // Never expose Stripe IDs, customer addresses, internal notes or complete rows.
  return db.select({
    id: payments.id,
    programName: payments.programName,
    currency: payments.currency,
    amount: payments.amount,
    status: payments.status,
    createdAt: payments.createdAt,
  }).from(payments).where(eq(payments.leadId, app.leadId)).orderBy(desc(payments.createdAt));
}
