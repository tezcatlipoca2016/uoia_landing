import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { SignJWT } from "jose";
import { enrollmentTestDb } from "./enrollmentTestDb";
import { enrollmentKey, signEnrollmentSession } from "./enrollmentSecurity";
const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
import { appRouter } from "./routers";

let store: ReturnType<typeof enrollmentTestDb>;
const familyRecord = (id = 1) => ({
  id, leadId: `PRIVATE-${id}`, parentEmail: `family${id}@example.test`,
  studentFirstName: `Student ${id}`, studentLastName: "Private surname",
  parentName: "Private guardian", parentPhone: "private phone",
  passportNumber: "never-return", internalNotes: "never-return",
  isDeleted: false, isArchived: false, status: "accepted",
  studentId: "UOIA-TEST", scholarshipName: "Mock Award", scholarshipPercent: 50,
  scholarshipAmount: "1000", familyInvestment: "1000", startDate: "2027-01-01",
  residentialPlacement: "Mérida", acceptedAt: null, enrolledAt: null,
});
const context = (cookie = "") => ({
  user: null,
  req: { headers: { cookie, origin: "https://school.test", host: "school.test" }, protocol: "https" },
  res: { setHeader: vi.fn(), cookie: vi.fn(), clearCookie: vi.fn() },
}) as unknown as TrpcContext;
async function familyContext(id = 1) {
  return context(`enrollment_session=${await signEnrollmentSession(id, `family${id}@example.test`)}`);
}
beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET = "mock-family-portal-security-not-production";
  store = enrollmentTestDb();
  store.data.applications.push(familyRecord(), familyRecord(2));
  store.data.payments = [
    { id: 1, leadId: "PRIVATE-1", programName: "Mock program", amount: "1000", currency: "MXN", status: "completed", createdAt: new Date(), stripeCustomerId: "cus_private", stripePaymentIntentId: "pi_private", customerEmail: "private@example.test", customerName: "Private billing name", notes: "staff-only" },
    { id: 2, leadId: "PRIVATE-2", programName: "Other family program", amount: "2000", currency: "USD", status: "completed", createdAt: new Date() },
  ];
  mocks.getDb.mockResolvedValue(store.db);
});

describe("verified family portal privacy", () => {
  it.each([{ leadId: "PRIVATE-1" }, { email: "family1@example.test" }, { leadId: "PRIVATE-1", email: "family1@example.test" }, {}])("denies unauthenticated record lookup even with correct identifiers: %j", async input => {
    const ctx = context();
    await expect(appRouter.createCaller(ctx).portal.lookup(input)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(ctx.res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
  it("denies anonymous payment history and never consults payment rows", async () => {
    const ctx = context();
    await expect(appRouter.createCaller(ctx).payment.listByLead({ leadId: "PRIVATE-1" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(mocks.getDb).not.toHaveBeenCalled();
    expect(ctx.res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
  it("returns only the verified application's display fields, never contact, health or internal fields", async () => {
    const result = await appRouter.createCaller(await familyContext()).portal.lookup({});
    expect(result.studentFirstName).toBe("Student 1");
    expect(result.scholarshipPercent).toBe(50);
    expect(Object.keys(result).sort()).toEqual([
      "leadId", "studentId", "studentFirstName", "studentLastName", "status", "scholarshipName", "scholarshipPercent", "scholarshipAmount", "familyInvestment", "startDate", "residentialPlacement", "acceptedAt", "enrolledAt",
    ].sort());
    expect(JSON.stringify(result)).not.toMatch(/guardian|phone|never-return|family2/);
  });
  it.each([
    { leadId: "PRIVATE-2" }, { email: "family2@example.test" },
    { leadId: "DOES-NOT-EXIST", email: "family1@example.test" },
    { leadId: "PRIVATE-1", email: "family2@example.test" },
  ])("rejects cross-family or conflicting identifiers without fallback: %j", async input => {
    await expect(appRouter.createCaller(await familyContext()).portal.lookup(input)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("allows normalized identifiers only when both belong to the same verified family", async () => {
    const result = await appRouter.createCaller(await familyContext()).portal.lookup({ leadId: " private-1 ", email: "FAMILY1@example.test" });
    expect(result.leadId).toBe("PRIVATE-1");
  });
  it.each(["isDeleted", "isArchived", "parentEmail"])("rejects sessions after the application changes: %s", async field => {
    const ctx = await familyContext();
    store.data.applications[0][field] = field === "parentEmail" ? "new-owner@example.test" : true;
    await expect(appRouter.createCaller(ctx).portal.lookup({})).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(appRouter.createCaller(ctx).payment.listByLead({ leadId: "PRIVATE-1" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("rejects expired, forged and duplicate family cookies and unrelated school access cookies", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expired = await new SignJWT({ applicationId: 1, email: "family1@example.test" })
      .setProtectedHeader({ alg: "HS256" }).setAudience("enrollment").setIssuer("UOIA")
      .setIssuedAt(now - 3601).setExpirationTime(now - 1).sign(enrollmentKey("session"));
    for (const cookie of [`enrollment_session=${expired}`, "enrollment_session=forged", "enrollment_session=a; enrollment_session=b", "uoia_school_edtech=not-family-auth; staff_session=not-family-auth"]) {
      await expect(appRouter.createCaller(context(cookie)).portal.lookup({ leadId: "PRIVATE-1" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });
  it("constrains payment history to the verified family and omits provider/customer identifiers", async () => {
    const caller = appRouter.createCaller(await familyContext());
    const result = await caller.payment.listByLead({ leadId: "PRIVATE-1" });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: 1, amount: "1000", currency: "MXN", status: "completed" });
    expect(Object.keys(result[0]).sort()).toEqual(["id", "programName", "amount", "currency", "status", "createdAt"].sort());
    expect(JSON.stringify(result)).not.toMatch(/cus_|pi_|private@|billing name|staff-only|Other family/);
    await expect(caller.payment.listByLead({ leadId: "PRIVATE-2" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("masks raw database exceptions instead of returning query or family details", async () => {
    const ctx = await familyContext();
    // Let the real ledger validate first, then fail the application lookup as
    // this original test intended; ledger outages have their own denial test.
    mocks.getDb.mockResolvedValueOnce(store.db).mockRejectedValue(new Error("SQL parentEmail=private@example.test password=secret"));
    await expect(appRouter.createCaller(ctx).portal.lookup({})).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR", message: "Family file is unavailable." });
  });
  it("fails closed with a generic authentication denial when ledger storage is unavailable", async () => {
    const ctx = await familyContext();
    mocks.getDb.mockRejectedValue(new Error("SQL session contains private@example.test"));
    await expect(appRouter.createCaller(ctx).portal.lookup({})).rejects.toMatchObject({ code: "UNAUTHORIZED", message: "Please verify enrollment access again." });
    await expect(appRouter.createCaller(ctx).payment.listByLead({ leadId: "PRIVATE-1" })).rejects.toMatchObject({ code: "UNAUTHORIZED", message: "Please verify enrollment access again." });
  });
  it("revokes copied family cookies for both portal and payment consumers, while allowing a freshly verified session", async () => {
    const ctx = await familyContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.portal.lookup({})).resolves.toMatchObject({ leadId: "PRIVATE-1" });
    await expect(caller.enrollment.logout()).resolves.toEqual({ success: true });
    expect(ctx.res.clearCookie).toHaveBeenCalledWith("enrollment_session", expect.objectContaining({ httpOnly: true, secure: true, sameSite: "strict", path: "/api" }));
    await expect(caller.portal.lookup({})).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.payment.listByLead({ leadId: "PRIVATE-1" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(store.data.identity_sessions).toHaveLength(1);
    expect(store.data.identity_sessions[0].revokedAtMs).toEqual(expect.any(Number));
    await expect(appRouter.createCaller(await familyContext()).portal.lookup({})).resolves.toMatchObject({ leadId: "PRIVATE-1" });
  });
  it("does not clear cookies or claim family logout when durable revocation fails", async () => {
    const ctx = await familyContext();
    mocks.getDb.mockRejectedValue(new Error("SQL private family revocation details"));
    await expect(appRouter.createCaller(ctx).enrollment.logout()).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR", message: "Authentication is temporarily unavailable. Please try again.",
    });
    expect(ctx.res.clearCookie).not.toHaveBeenCalled();
    expect(store.data.identity_sessions[0].revokedAtMs).toBeNull();
    mocks.getDb.mockResolvedValue(store.db);
    await expect(appRouter.createCaller(ctx).portal.lookup({})).resolves.toMatchObject({ leadId: "PRIVATE-1" });
  });
});
