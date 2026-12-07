import { issueStaffSession } from "./staffSessionSecurity";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({ getDb: vi.fn() }));
vi.mock("./_core/notification", () => ({ notifyOwner: vi.fn().mockResolvedValue(true) }));
vi.mock("./admissionsFamilyResources", () => ({
  sendFamilyResourcesEmail: vi.fn().mockResolvedValue({ success: true }),
}));

import { getDb } from "./db";
import { appRouter } from "./routers";

process.env.JWT_SECRET ||= "staff-admin-data-access-test-secret";

const STAFF_ADMIN = {
  id: 30001,
  name: "Liz",
  email: "elizabeth.l.morfin@gmail.com",
  role: "admin" as const,
  isActive: true, passwordHash: "synthetic-hash", sessionVersion: 0,
  createdAt: new Date("2026-10-01T00:00:00.000Z"),
  updatedAt: new Date("2026-11-01T16:26:44.000Z"),
  lastLoginAt: new Date("2026-10-19T20:10:11.000Z"),
};

async function createStaffContext(role: "admin" | "admissions" | "teacher"): Promise<TrpcContext> {
  const token = await issueStaffSession({ ...STAFF_ADMIN, role }, "staff");

  return {
    user: null,
    req: { protocol: "https", headers: { cookie: `staff_session=${token}`, host: "school.test", origin: "https://school.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function mockActiveStaffAdminAndApplications(role: "admin" | "admissions" = "admin") {
  const staffFor = vi.fn().mockResolvedValue([{ ...STAFF_ADMIN, role }]);
  const staffLimit = vi.fn().mockImplementation(() => { const result: any = staffFor("update"); result.for = staffFor; return result; });
  const staffWhere = vi.fn().mockReturnValue({ limit: staffLimit });
  const staffFrom = vi.fn().mockReturnValue({ where: staffWhere });
  const applicationsFrom = vi.fn().mockResolvedValue([
    { status: "prospective", createdAt: new Date(), familyInvestment: null },
    { status: "enrolled", createdAt: new Date("2026-10-01T00:00:00.000Z"), familyInvestment: "1500" },
  ]);
  const select = vi.fn()
    .mockReturnValueOnce({ from: staffFrom })
    .mockReturnValueOnce({ from: applicationsFrom });

  vi.mocked(getDb).mockResolvedValue({ select } as never);
  return { select, staffWhere, staffFor, applicationsFrom };
}

describe("staff administrator CRM data access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads admissions totals for an active staff administrator without a Manus OAuth session", async () => {
    const { select } = mockActiveStaffAdminAndApplications();
    const caller = appRouter.createCaller(await createStaffContext("admin"));

    await expect(caller.admissions.stats()).resolves.toEqual({
      total: 2,
      byStatus: { prospective: 1, enrolled: 1 },
      recentCount: 1,
      totalRevenue: 1500,
    });
    expect(select).toHaveBeenCalledTimes(2);
  });

  it("allows active Admissions staff to read CRM totals without administrator mutation privileges", async () => {
    mockActiveStaffAdminAndApplications("admissions");
    const caller = appRouter.createCaller(await createStaffContext("admissions"));
    await expect(caller.admissions.stats()).resolves.toMatchObject({ total: 2 });
    mockActiveStaffAdminAndApplications("admissions");
    await expect(caller.admissions.delete({ id: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("denies a revoked administrator session before returning CRM records", async () => {
    const { staffFor, select } = mockActiveStaffAdminAndApplications();
    staffFor.mockResolvedValue([]);
    const caller = appRouter.createCaller(await createStaffContext("admin"));
    await expect(caller.admissions.stats()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(select).toHaveBeenCalledTimes(1);
  });

  it("rejects a teacher staff token before any CRM records are returned", async () => {
    mockActiveStaffAdminAndApplications("teacher" as any);
    const caller = appRouter.createCaller(await createStaffContext("teacher"));

    await expect(caller.admissions.stats()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
