import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("private school inbox presentation", () => {
  it("adds inbox access without replacing existing parent email tools", () => {
    const dashboard = read("client/src/pages/AdminDashboard.tsx");
    expect(dashboard).toContain('if (requestedTab === "inbox") return "inbox"');
    expect(dashboard).toContain('"/admin?tab=inbox"');
    expect(dashboard).toContain("<SchoolInboxPanel");
    expect(dashboard).toContain("<BulkParentEmailPanel");
    expect(dashboard).toContain('currentRole === "admin" || currentRole === "admissions"');
    const bulk = read("client/src/components/BulkParentEmailPanel.tsx");
    expect(bulk).toContain("Enrollment 2026–2027 · Español");
    expect(bulk).toContain("Enrollment 2026–2027 · English");
    expect(bulk).toContain("Bulk delivery history");
  });
  it("uses native bilingual text and renders incoming bodies without HTML execution", () => {
    const panel = read("client/src/components/SchoolInboxPanel.tsx");
    expect(panel).toContain('"Bandeja del colegio"');
    expect(panel).toContain("current.text");
    expect(panel).not.toContain("dangerouslySetInnerHTML");
    expect(panel).not.toContain("<iframe");
    expect(panel).not.toContain("<img");
    expect(panel).toContain("provider’s retention policy");
    expect(panel).toContain("Gmail forwarding is separate");
  });
  it("requires final recipient review and keeps uncertain reply IDs for same-request retries", () => {
    const panel = read("client/src/components/SchoolInboxPanel.tsx");
    expect(panel).toContain("review.confirmRecipient");
    expect(panel).toContain("reply.mutate(review)");
    expect(panel).toContain("setUncertainRequest(review)");
    expect(panel).toContain("unresolvedReply.requestId");
    expect(panel).toContain("Accepted by provider");
    expect(panel).toContain('referrerPolicy="no-referrer"');
  });
});
