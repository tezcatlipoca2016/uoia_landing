import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  database: vi.fn(), values: vi.fn(), set: vi.fn(),
  staff: vi.fn(), origin: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mocks.database }));
vi.mock("./storage", () => ({ storagePut: vi.fn() }));
vi.mock("./staffSessionSecurity", () => ({
  requireActiveStaff: mocks.staff,
  requireStaffMutationOrigin: mocks.origin,
}));
import { cmsRouter } from "./cmsRouter";

const hostile = '<h2 style="text-align:center">Enrollment / Inscripción</h2><p><strong>Family</strong><u>News</u></p><a href="https://universaloneacademy.com/apply">Apply</a><img src="/manus-storage/safe.png" onerror="alert(1)"><script>alert(1)</script><a href="jav&#x61;script:alert(1)">Bad</a><iframe srcdoc="bad"></iframe><svg onload="alert(1)"></svg>';
function expectSafe(content: string) {
  expect(content).toContain('<h2 style="text-align:center">Enrollment / Inscripción</h2>');
  expect(content).toContain('<strong>Family</strong><u>News</u>');
  expect(content).toContain('href="https://universaloneacademy.com/apply"');
  expect(content).toContain('src="/manus-storage/safe.png"');
  expect(content).not.toMatch(/<script|<svg|<iframe|onerror=|onload=|srcdoc=|javascript:/i);
}

describe("CMS blog sanitization persistence boundary (no real DB)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.staff.mockResolvedValue({ id: 1, role: "admin", name: "Synthetic Admin", email: "admin@example.org", loginMethod: "staff" });
    mocks.values.mockResolvedValue(undefined);
    mocks.set.mockReturnValue({ where: vi.fn().mockResolvedValue(undefined) });
    mocks.database.mockResolvedValue({
      insert: vi.fn().mockReturnValue({ values: mocks.values }),
      update: vi.fn().mockReturnValue({ set: mocks.set }),
      select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit: vi.fn().mockResolvedValue([{ id: 1 }]) }) }) }),
    });
  });
  function caller() {
    return cmsRouter.createCaller({ user: null, req: { headers: {} }, res: { setHeader: vi.fn() } } as unknown as TrpcContext);
  }

  it("sanitizes blog creation without modifying the caller's HTML source", async () => {
    const input = { title: "Synthetic title", content: hostile, status: "draft" as const };
    await caller().blog.create(input);
    expectSafe(mocks.values.mock.calls[0][0].content);
    expect(mocks.values.mock.calls[0][0].title).toBe(input.title);
    expect(input.content).toBe(hostile);
  });

  it("sanitizes blog content updates and preserves unrelated partial-update behavior", async () => {
    await caller().blog.update({ id: 1, content: hostile });
    expectSafe(mocks.set.mock.calls[0][0].content);
    expect(mocks.set.mock.calls[0][0]).not.toHaveProperty("title");
    mocks.set.mockClear();
    await caller().blog.update({ id: 1, title: "Only title" });
    expect(mocks.set).toHaveBeenCalledWith({ title: "Only title" });
  });

  it("allows an intentional empty content update", async () => {
    await caller().blog.update({ id: 1, content: "" });
    expect(mocks.set).toHaveBeenCalledWith({ content: "" });
  });
});
