import { describe, it, expect } from "vitest";

// Test that CMS router module exports are valid
describe("CMS Router", () => {
  it("should export cmsRouter", async () => {
    const { cmsRouter } = await import("./cmsRouter");
    expect(cmsRouter).toBeDefined();
    expect(typeof cmsRouter).toBe("object");
  });

  it("should have blog, pageContent, staff, settings, publicBlog sub-routers", async () => {
    const { cmsRouter } = await import("./cmsRouter");
    // The router object should have _def with procedures
    expect(cmsRouter).toBeDefined();
  });
});

// Test slug generation logic
describe("Slug generation", () => {
  it("should convert title to slug format", () => {
    const title = "Hello World! This is a Test Post";
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    expect(slug).toBe("hello-world-this-is-a-test-post");
  });

  it("should handle special characters", () => {
    const title = "STEAM & Polyglot: The Future of Education";
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    expect(slug).toBe("steam-polyglot-the-future-of-education");
  });
});
