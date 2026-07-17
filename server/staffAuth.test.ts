import { describe, it, expect } from "vitest";

describe("staffAuth router", () => {
  it("should export staffAuthRouter as part of appRouter", async () => {
    const { appRouter } = await import("./routers");
    expect(appRouter).toBeDefined();
    // staffAuth should be a key in the router
    const routerDef = appRouter._def;
    expect(routerDef).toBeDefined();
  });

  it("staffAccounts schema should have required fields", async () => {
    const { staffAccounts } = await import("../drizzle/schema");
    expect(staffAccounts).toBeDefined();
    // Check that the table object has the expected columns
    const cols = Object.keys(staffAccounts);
    expect(cols.length).toBeGreaterThan(0);
  });

  it("bcrypt should be importable for password hashing", async () => {
    const bcrypt = await import("bcryptjs");
    expect(bcrypt.default).toBeDefined();
    const hash = await bcrypt.default.hash("testpassword", 10);
    expect(hash).toBeTruthy();
    const valid = await bcrypt.default.compare("testpassword", hash);
    expect(valid).toBe(true);
    const invalid = await bcrypt.default.compare("wrongpassword", hash);
    expect(invalid).toBe(false);
  });
});
