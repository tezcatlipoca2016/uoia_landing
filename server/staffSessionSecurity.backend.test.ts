import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { getTableName, SQL } from "drizzle-orm";
import { SignJWT } from "jose";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", async importOriginal => {
  const actual = await importOriginal<typeof import("./db")>();
  return { ...actual, getDb: vi.fn() };
});
vi.mock("./emailService", () => ({ sendEmail: vi.fn(), buildHtmlEmail: vi.fn() }));
import { getDb } from "./db";
import { requireActiveStaff, issueStaffSession, requireStaffMutationOrigin } from "./staffSessionSecurity";
import { authenticateEnrollmentStaff } from "./enrollmentService";
import { verifyMediaLibraryStaffSession, cmsRouter } from "./cmsRouter";
import { appRouter } from "./routers";
import { sendEmail } from "./emailService";

const local = (role = "admin") => ({ id: 11, name: "Synthetic Staff", email: "local@example.test", passwordHash: "synthetic-hash", role, isActive: true, sessionVersion: 0 });
const google = (role = "admin") => ({ id: 11, name: "Synthetic Google Staff", email: "google@example.test", googleId: "synthetic-google-id", role, isActive: true, sessionVersion: 0 });
let rows: Record<string, any[]>;
let writes: any[];
function fakeDb() {
  function query(selection?: any) {
    let table: any;
    let condition: any;
    const result = () => {
      // Production SQL is tested by the real drizzle builder; isolate storage here.
      const values = rows[getTableName(table)] ?? [];
      const filter = (expr: any, row: any): boolean => {
        if (!(expr instanceof SQL)) return true;
        const chunks = expr.queryChunks;
        const column: any = chunks.find((c: any) => c?.name && c?.table);
        const param: any = chunks.find((c: any) => c?.constructor?.name === "Param");
        if (column && param) return row[column.name] === param.value;
        return chunks.filter(c => c instanceof SQL).every(c => filter(c, row));
      };
      return values.filter(row => filter(condition, row)).map(row => selection ? Object.fromEntries(Object.entries(selection).map(([key, col]: any) => [key, row[col.name]])) : row);
    };
    const q: any = { from(t: any) { table = t; return q; }, where(c: any) { condition = c; return q; }, limit() { return q; }, orderBy() { return q; }, for() { return Promise.resolve(result()); }, then(resolve: any, reject: any) { return Promise.resolve(result()).then(resolve, reject); } };
    return q;
  }
  return {
    select: vi.fn(query),
    update: vi.fn((table: any) => ({ set: (changes: any) => ({ where: (condition: any) => {
      writes.push({ table: getTableName(table), changes, condition });
      const param: any = condition.queryChunks.find((c: any) => c?.constructor?.name === "Param");
      for (const row of rows[getTableName(table)] ?? []) if (row.id === param.value) {
        for (const [name, value] of Object.entries(changes)) row[name] = value instanceof SQL ? row[name] + 1 : value;
      }
      return Promise.resolve(undefined);
    } }) })),
  };
}
function request(cookie = "") {
  return { headers: { cookie, origin: "https://universaloneacademy.com", host: "internal-gateway" }, protocol: "http" };
}
function context(cookie = ""): TrpcContext {
  return { req: request(cookie), res: { setHeader: vi.fn() }, user: null } as unknown as TrpcContext;
}
async function cookieFor(account: any, method: "staff" | "google" = "staff") {
  return `${method === "staff" ? "staff_session" : "staff_token"}=${await issueStaffSession(account, method)}`;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("JWT_SECRET", "synthetic-isolated-staff-security-test-secret");
  vi.stubEnv("OWNER_OPEN_ID", "synthetic-owner");
  rows = { staff_accounts: [local()], admin_google_accounts: [google()], email_templates: [], email_logs: [], track_selections: [], visit_requests: [], users: [] };
  writes = [];
  vi.mocked(getDb).mockResolvedValue(fakeDb() as never);
});

for (const method of ["staff", "google"] as const) {
  const table = method === "staff" ? "staff_accounts" : "admin_google_accounts";
  describe(`${method} revocable sessions`, () => {
    it("preserves an active current admin identity and isolates colliding local/Google IDs", async () => {
      const account = rows[table][0];
      expect(await requireActiveStaff(request(await cookieFor(account, method)), ["admin"])).toMatchObject({ id: 11, email: account.email, role: "admin", loginMethod: method });
    });
    it("rejects deleted, disabled, role-changed, and explicitly revoked accounts", async () => {
      const account = rows[table][0];
      const req = request(await cookieFor(account, method));
      account.isActive = false;
      await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      account.isActive = true;
      account.role = "teacher";
      await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      account.role = "admin";
      account.sessionVersion++;
      await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      rows[table] = [];
      await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    });
    it("rejects teachers at email, templates, all-track-records, CMS media, enrollment and inbox authority", async () => {
      const account = rows[table][0]; account.role = "teacher";
      const cookie = await cookieFor(account, method);
      const caller = appRouter.createCaller(context(cookie));
      for (const operation of [
        () => caller.email.deliveryStatus(), () => caller.email.logs({ applicationId: 1 }),
        () => caller.emailTemplates.list.all(), () => caller.trackSelections.list(),
        () => caller.googleAdmins.list(), () => caller.staffAuth.list(),
        () => caller.emailTemplates.create({ name: "X", subject: "X", body: "X" }),
        () => caller.email.send({ toEmail: "nobody@example.test", subject: "X", body: "X" }),
        () => verifyMediaLibraryStaffSession(request(cookie)),
        () => cmsRouter.createCaller(context(cookie)).blog.list({}),
      ]) await expect(operation()).rejects.toMatchObject({ code: "FORBIDDEN" });
      expect(await authenticateEnrollmentStaff(context(cookie))).toBeNull();
      expect(sendEmail).not.toHaveBeenCalled();
      expect(writes).toHaveLength(0);
    });
    it("invalidates every staff consumer after revocation, including me/media/enrollment", async () => {
      const account = rows[table][0];
      const cookie = await cookieFor(account, method);
      account.sessionVersion++;
      const caller = appRouter.createCaller(context(cookie));
      expect(await caller.staffAuth.me()).toBeNull();
      await expect(caller.emailTemplates.list.all()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      await expect(caller.trackSelections.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      await expect(verifyMediaLibraryStaffSession(request(cookie))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      expect(await authenticateEnrollmentStaff(context(cookie))).toBeNull();
    });
    it("revokes a replayed JWT after logout and permits a fresh login token", async () => {
      const account = rows[table][0]; const cookie = await cookieFor(account, method);
      const ctx = context(cookie);
      await appRouter.createCaller(ctx).staffAuth.logout();
      expect(account.sessionVersion).toBe(1);
      expect(ctx.res.setHeader).toHaveBeenCalledWith("Set-Cookie", expect.arrayContaining([expect.stringContaining("staff_session=;"), expect.stringContaining("staff_token=;")]));
      await expect(requireActiveStaff(request(cookie))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      expect(await requireActiveStaff(request(await cookieFor(account, method)))).toMatchObject({ role: "admin" });
    });
    it("deactivation/reactivation and role round trips do not resurrect an old JWT", async () => {
      const account = rows[table][0];
      const cookie = await cookieFor(account, method);
      // A separate admin performs account management; ID collision cannot confuse identity types.
      const actor = { ...local(), id: 22, email: "actor@example.test" };
      rows.staff_accounts.push(actor);
      const caller = appRouter.createCaller(context(await cookieFor(actor)));
      if (method === "staff") {
        await caller.staffAuth.toggleActive({ id: 11, isActive: false });
        await caller.staffAuth.toggleActive({ id: 11, isActive: true });
        await caller.staffAuth.updateRole({ id: 11, role: "teacher" });
        await caller.staffAuth.updateRole({ id: 11, role: "admin" });
      } else {
        await caller.googleAdmins.toggleActive({ id: 11, isActive: false });
        await caller.googleAdmins.toggleActive({ id: 11, isActive: true });
        await caller.googleAdmins.updateRole({ id: 11, role: "teacher" });
        await caller.googleAdmins.updateRole({ id: 11, role: "admin" });
      }
      expect(account.sessionVersion).toBe(4);
      await expect(requireActiveStaff(request(cookie))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
      expect(await requireActiveStaff(request(await cookieFor(account, method)))).toMatchObject({ role: "admin" });
    });
  });
}

describe("staff token constraints and active admissions", () => {
  it("preserves current admissions email/templates/track/enrollment access without admin account-management access", async () => {
    const account = rows.staff_accounts[0]; account.role = "admissions";
    const cookie = await cookieFor(account);
    const caller = appRouter.createCaller(context(cookie));
    await expect(caller.emailTemplates.list.all()).resolves.toEqual([]);
    await expect(caller.trackSelections.list()).resolves.toEqual([]);
    expect(await authenticateEnrollmentStaff(context(cookie))).toEqual({ actor: "staff:11" });
    await expect(caller.staffAuth.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
  it("password reset changes the hash and session version, invalidating a captured JWT", async () => {
    const account = rows.staff_accounts[0]; const cookie = await cookieFor(account);
    await appRouter.createCaller(context(cookie)).staffAuth.resetPassword({ id: 11, newPassword: "synthetic-new-password" });
    expect(account.passwordHash).not.toBe("synthetic-hash"); expect(account.sessionVersion).toBe(1);
    await expect(requireActiveStaff(request(cookie))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("password hash and Google ID binding each fail closed even before an explicit counter bump", async () => {
    for (const method of ["staff", "google"] as const) {
      const account = rows[method === "staff" ? "staff_accounts" : "admin_google_accounts"][0];
      const req = request(await cookieFor(account, method));
      if (method === "staff") account.passwordHash = "replacement-hash";
      else account.googleId = "replacement-google-id";
      await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });
  it("rejects legacy tokens, duplicate cookies, wrong-purpose signatures, wrong algorithms, missing expiry and expired tokens", async () => {
    const account = rows.staff_accounts[0];
    const currentCookie = await cookieFor(account);
    await expect(requireActiveStaff(request(`${currentCookie}; ${currentCookie}`))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const oldKey = new TextEncoder().encode(`${process.env.JWT_SECRET}_staff`);
    const legacy = await new SignJWT({ staffId: 11, role: "admin", email: account.email }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(oldKey);
    const key = createHmac("sha256", process.env.JWT_SECRET!).update("UOIA/staff-session/v1/signing/staff").digest();
    for (const token of [legacy,
      await new SignJWT({}).setProtectedHeader({ alg: "HS384" }).setExpirationTime("1h").sign(key),
      await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setIssuer("UOIA-staff-v1").setAudience("UOIA-staff").setIssuedAt().sign(key),
      await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setExpirationTime(-1).sign(key),
    ]) await expect(requireActiveStaff(request(`staff_session=${token}`))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const googleToken = (await cookieFor(rows.admin_google_accounts[0], "google")).split("=")[1];
    await expect(requireActiveStaff(request(`staff_session=${googleToken}`))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
  it("fails closed when storage is unavailable and never trusts JWT role claims", async () => {
    const req = request(await cookieFor(rows.staff_accounts[0]));
    vi.mocked(getDb).mockResolvedValue(null);
    await expect(requireActiveStaff(req)).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });
  it("allows exact published origins behind a gateway but rejects cross-origin and missing-origin staff mutations", async () => {
    expect(() => requireStaffMutationOrigin(request())).not.toThrow();
    for (const origin of [undefined, "null", "https://evil.example", "https://universaloneacademy.com.evil.example"]) {
      const req = request(); req.headers.origin = origin as any;
      expect(() => requireStaffMutationOrigin(req)).toThrow("Same-origin");
      await expect(appRouter.createCaller({ ...context(), req: req as any }).staffAuth.login({ email: "test@example.test", password: "x" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
  });
  it("disables public production account bootstrap without touching any account", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(appRouter.createCaller(context()).staffAuth.seedAdmin({ name: "X", email: "x@example.test", password: "synthetic-pass" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(writes).toHaveLength(0);
  });
});
