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
  it("returns empty array when db is unavailable", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admissions.list({});
    expect(Array.isArray(result)).toBe(true);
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
  it("returns stats object when db is unavailable", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admissions.stats();
    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("byStatus");
    expect(result).toHaveProperty("recentCount");
    expect(result).toHaveProperty("totalRevenue");
    expect(result.total).toBe(0);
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

  it("allows a returning family to submit email and student first name for a secure record match", () => {
    const result = admissionsSubmitInput.safeParse({
      studentFirstName: "Maria",
      parentEmail: "carlos@example.com",
      isReturning: true,
      programId: 1,
    });

    expect(result.success).toBe(true);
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

  it("fills required names from the existing record for a returning family", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    const limit = vi.fn().mockResolvedValue([{ parentName: "Carlos Garcia", studentLastName: "Garcia" }]);
    const orderBy = vi.fn().mockReturnValue({ limit });
    const where = vi.fn().mockReturnValue({ orderBy });
    const from = vi.fn().mockReturnValue({ where });
    vi.mocked(getDb).mockResolvedValue({
      select: vi.fn().mockReturnValue({ from }),
      insert: vi.fn().mockReturnValue({ values }),
    } as never);
    vi.mocked(notifyOwner).mockResolvedValueOnce(true);

    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.admissions.submit({
      studentFirstName: "Maria",
      parentEmail: "carlos@example.com",
      programId: 1,
      isReturning: true,
    });

    expect(result.success).toBe(true);
    expect(result.parentName).toBe("Carlos Garcia");
    expect(result.studentLastName).toBe("Garcia");
    expect(values).toHaveBeenCalledWith(expect.objectContaining({
      parentName: "Carlos Garcia",
      studentLastName: "Garcia",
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
