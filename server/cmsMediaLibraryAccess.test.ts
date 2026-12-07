import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("./db", () => ({ getDb: vi.fn() }));
import { getDb } from "./db";
import { issueStaffSession } from "./staffSessionSecurity";
import { verifyMediaLibraryStaffSession } from "./cmsRouter";

beforeEach(() => { vi.stubEnv("JWT_SECRET", "synthetic-cms-media-library-test-secret"); vi.clearAllMocks(); });
async function signedStaffCookie(role: "admin" | "teacher" | "admissions") {
  const account = { id: 42, role, name: "CMS Test Staff", email: "cms@example.test", passwordHash: "synthetic-hash", sessionVersion: 0, isActive: true };
  const token = await issueStaffSession(account as any, "staff");
  const query: any = { from: () => query, where: () => query, limit: () => Promise.resolve([account]) };
  vi.mocked(getDb).mockResolvedValue({ select: () => query } as never);
  return { headers: { cookie: `staff_session=${token}` } };
}
describe("CMS media library staff-session access", () => {
  it("accepts a valid active admin staff session", async () => {
    expect(await verifyMediaLibraryStaffSession(await signedStaffCookie("admin"))).toMatchObject({ staffId: 42, role: "admin", name: "CMS Test Staff" });
  });
  it("rejects a missing staff session", async () => {
    await expect(verifyMediaLibraryStaffSession({ headers: {} })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("rejects authenticated staff without the admin media-library role", async () => {
    await expect(verifyMediaLibraryStaffSession(await signedStaffCookie("teacher"))).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
