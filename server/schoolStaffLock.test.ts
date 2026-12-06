import { describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { readFileSync } from "node:fs";
import type { TrpcContext } from "./_core/context";
const { getDb } = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => ({ getDb }));
import { authenticateEnrollmentStaff } from "./enrollmentService";

describe("live staff locking read compatibility", () => {
  it("uses TiDB-supported current reads and still rejects removed accounts and changed roles", async () => {
    vi.stubEnv("JWT_SECRET", "synthetic-staff-lock-secret");
    vi.stubEnv("OWNER_OPEN_ID", "synthetic-owner");
    let rows: unknown[] = [{ id: 22, email: "staff@example.com", role: "admissions", isActive: true }];
    const lock = vi.fn((mode: string) => {
      if (mode === "share") throw new Error("TiDB LOCK IN SHARE MODE unsupported");
      return Promise.resolve(rows);
    });
    const query: any = { from: () => query, where: () => query, limit: () => query, for: lock };
    getDb.mockResolvedValue({ select: () => query });
    const token = await new SignJWT({ staffId: 22, email: "staff@example.com", role: "admissions" })
      .setProtectedHeader({ alg: "HS256" }).setExpirationTime("5m")
      .sign(new TextEncoder().encode(`${process.env.JWT_SECRET}_staff`));
    const ctx = { user: null, req: { headers: { cookie: `staff_session=${token}` } } } as Pick<TrpcContext, "req" | "user">;
    expect(await authenticateEnrollmentStaff(ctx)).toEqual({ actor: "staff:22" });
    expect(lock).toHaveBeenCalledWith("update");
    rows = [];
    expect(await authenticateEnrollmentStaff(ctx)).toBeNull();
    rows = [{ id: 22, email: "staff@example.com", role: "teacher", isActive: true }];
    expect(await authenticateEnrollmentStaff(ctx)).toBeNull();
    const source = readFileSync(new URL("./enrollmentService.ts", import.meta.url), "utf8");
    expect(source).not.toContain('.for("share")');
    expect(source).toContain("eq(staffAccounts.isActive, true)");
    expect(source).toContain("eq(adminGoogleAccounts.isActive, true)");
  });
});
