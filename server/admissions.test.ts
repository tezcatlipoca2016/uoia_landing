import { describe, expect, it, vi, beforeEach } from "vitest";
import { admissionsSubmitInput, appRouter } from "./routers";
import { getDb } from "./db";
import { notifyOwner } from "./_core/notification";
import type { TrpcContext } from "./_core/context";

// Mock the database
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
}));

// Mock notification
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

vi.mock("./admissionsFamilyResources", () => ({
  sendFamilyResourcesEmail: vi.fn().mockResolvedValue({ success: true, messageId: "resource-email-test" }),
}));

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@universaloneacademy.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = createAdminContext();
    ctx.req.headers = { origin: "https://school.test", host: "school.test" };
    const clearedCookies: string[] = [];
    ctx.res.clearCookie = (name: string) => { clearedCookies.push(name); };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
    expect(clearedCookies.length).toBe(1);
  });
});

describe("programs.list", () => {
  it("returns empty array when db is unavailable", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.programs.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("scholarships.list", () => {
  it("returns empty array when db is unavailable", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.scholarships.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("admissions.list - admin access", () => {
  it("fails closed when the current owner account cannot be verified", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admissions.list({})).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("admissions.list - non-admin access", () => {
  it("throws FORBIDDEN for regular users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admissions.list({})).rejects.toThrow();
  });
});

describe("admissions.stats - admin access", () => {
  it("requires a live verified owner record before returning totals", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admissions.stats()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
  it("loads totals after a current owner lookup, never just a cached admin role", async () => {
    const ctx = createAdminContext();
    vi.stubEnv("OWNER_OPEN_ID", ctx.user!.openId);
    const owner = { ...ctx.user! };
    const query: any = { from: () => query, where: () => query, limit: () => query, for: vi.fn().mockResolvedValue([owner]) };
    vi.mocked(getDb).mockResolvedValueOnce({ select: () => query } as never).mockResolvedValueOnce(null);
    await expect(appRouter.createCaller(ctx).admissions.stats()).resolves.toMatchObject({ total: 0 });
    expect(query.for).toHaveBeenCalledWith("update");
    vi.unstubAllEnvs();
  });
});

describe("admissions.stats - non-admin access", () => {
  it("throws FORBIDDEN for regular users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admissions.stats()).rejects.toThrow();
  });
});

describe("admissions.submit - public", () => {
  it.each(["Other", " otro ", "Otro país", "OTHER COUNTRY"]) ("rejects unresolved country %s before any side effect", country => {
    const result = admissionsSubmitInput.safeParse({ studentFirstName: "Synthetic", studentLastName: "Student", parentName: "Synthetic Parent", parentEmail: "synthetic@example.test", country });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.some(issue => issue.path[0] === "country")).toBe(true);
  });

  it.each([undefined, "", "United States", "Canada", "Brazil"]) ("preserves optional or named country %s", country => {
    expect(admissionsSubmitInput.safeParse({ studentFirstName: "Synthetic", studentLastName: "Student", parentName: "Synthetic Parent", parentEmail: "synthetic@example.test", country }).success).toBe(true);
  });

  it("throws INTERNAL_SERVER_ERROR when db is unavailable", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admissions.submit({
      studentFirstName: "Maria",
      studentLastName: "Garcia",
      parentName: "Carlos Garcia",
      parentEmail: "carlos@example.com",
      country: "Mexico",
      inquiryType: "website",
    })).rejects.toThrow();
  });

  it("accepts copied emails with surrounding whitespace", () => {
    const result = admissionsSubmitInput.safeParse({
      studentFirstName: " Maria ",
      studentLastName: " Garcia ",
      parentName: " Carlos Garcia ",
      parentEmail: " carlos@example.com ",
      programId: 1,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.parentEmail).toBe("carlos@example.com");
      expect(result.data.studentFirstName).toBe("Maria");
    }
  });

  it("requires explicit names from returning families rather than an unverified private-record match", () => {
    const result = admissionsSubmitInput.safeParse({
      studentFirstName: "Maria",
      parentEmail: "carlos@example.com",
      isReturning: true,
      programId: 1,
    });

    expect(result.success).toBe(false);
  });

  it("requires a parent and student last name for a new enrollment", () => {
    const result = admissionsSubmitInput.safeParse({
      studentFirstName: "Maria",
      parentEmail: "carlos@example.com",
      programId: 1,
    });

    expect(result.success).toBe(false);
  });

  it("reports success when saving succeeds but owner notification is unavailable", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    vi.mocked(getDb).mockResolvedValue({
      insert: vi.fn().mockReturnValue({ values }),
    } as never);
    vi.mocked(notifyOwner).mockRejectedValueOnce(new Error("Notification service unavailable"));

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.admissions.submit({
      studentFirstName: "Maria",
      studentLastName: "Garcia",
      parentName: "Carlos Garcia",
      parentEmail: "carlos@example.com",
      programId: 1,
      entryPoint: "website",
    });

    expect(result.success).toBe(true);
    expect(values).toHaveBeenCalledOnce();
  });

  it("uses only supplied returning-family names and returns no names or existing private record", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    const select = vi.fn();
    vi.mocked(getDb).mockResolvedValue({
      select,
      insert: vi.fn().mockReturnValue({ values }),
    } as never);
    vi.mocked(notifyOwner).mockResolvedValueOnce(true);

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.admissions.submit({
      studentFirstName: "Maria",
      studentLastName: "Supplied surname",
      parentName: "Supplied guardian",
      parentEmail: "carlos@example.com",
      programId: 1,
      isReturning: true,
    });

    expect(result).toEqual({ success: true, leadId: expect.any(String) });
    expect(select).not.toHaveBeenCalled();
    expect(values).toHaveBeenCalledWith(expect.objectContaining({
      parentName: "Supplied guardian",
      studentLastName: "Supplied surname",
    }));
  });
});

describe("programs.update - admin only", () => {
  it("throws FORBIDDEN for regular users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.programs.update({ id: 1, baseTuition: 2000 })).rejects.toThrow();
  });
});
