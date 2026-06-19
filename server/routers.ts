import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { cmsRouter } from "./cmsRouter";
import { z } from "zod";
import { getDb } from "./db";
import { applications, programs, scholarships, activityLog } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { notifyOwner } from "./_core/notification";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { payments } from "../drizzle/schema";
import { PROGRAMS, getProgramById, getPriceForCurrency, type ProgramCurrency } from "./stripeProducts";

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key, { apiVersion: "2026-04-22.dahlia" });
}

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  return next({ ctx });
});

async function seedPrograms() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(programs).limit(1);
  if (existing.length > 0) return;
  await db.insert(programs).values([
    { name: "Mérida Campus Program", location: "merida", description: "Full STEAM curriculum at our flagship Mérida, Mexico campus", currency: "MXN", baseTuition: "26000.00" },
    { name: "USA Residency Program", location: "usa_residency", description: "Athletic & academic residency in Dallas or Denver, USA", currency: "USD", baseTuition: "1500.00" },
    { name: "UK Residency Camp", location: "uk_residency", description: "Nottingham, UK residential camp program", currency: "GBP", baseTuition: "1500.00" },
    { name: "Austria Residency Camp", location: "austria_residency", description: "Vienna, Austria European immersion program", currency: "EUR", baseTuition: "1500.00" },
  ]);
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

export const appRouter = router({
  system: systemRouter,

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
      .input(z.object({ leadId: z.string().min(1), email: z.string().email() }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const results = await db.select().from(applications)
          .where(eq(applications.leadId, input.leadId.toUpperCase()))
          .limit(1);
        const app = results[0];
        if (!app) throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
        if (app.parentEmail.toLowerCase() !== input.email.toLowerCase())
          throw new TRPCError({ code: "NOT_FOUND", message: "Application not found" });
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
  }),

  admissions: router({
    submit: publicProcedure
      .input(z.object({
        studentFirstName: z.string().min(1),
        studentLastName: z.string().min(1),
        studentAge: z.number().optional(),
        parentName: z.string().min(1),
        parentEmail: z.string().email(),
        parentPhone: z.string().optional(),
        country: z.string().optional(),
        programId: z.number().optional(),
        academicInterest: z.string().optional(),
        inquiryType: z.string().optional(),
        message: z.string().optional(),
        entryPoint: z.string().optional(),
        referralName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const leadId = nanoid(12).toUpperCase();
        await db.insert(applications).values({ ...input, leadId, status: "prospective" });
        await notifyOwner({
          title: "New Admissions Inquiry",
          content: `New application from ${input.parentName} for student ${input.studentFirstName} ${input.studentLastName}. Lead ID: ${leadId}. Country: ${input.country || "Unknown"}.`,
        });
        return { leadId, success: true };
      }),

    list: adminProcedure
      .input(z.object({ status: z.string().optional(), search: z.string().optional() }).optional())
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return [];
        const results = await db.select().from(applications).orderBy(desc(applications.createdAt));
        if (!input) return results;
        let filtered = results;
        if (input.status) filtered = filtered.filter(a => a.status === input.status);
        if (input.search) {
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

    get: adminProcedure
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

    stats: adminProcedure.query(async () => {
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

  cms: cmsRouter,
});

export type AppRouter = typeof appRouter;
