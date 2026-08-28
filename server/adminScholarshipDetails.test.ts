import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const dashboardSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/AdminDashboard.tsx"),
  "utf8"
);

describe("Admin Dashboard scholarship-request details", () => {
  it("renders submitted financial-consideration information for scholarship applicants", () => {
    expect(dashboardSource).toContain("detail.application.scholarshipRequest");
    expect(dashboardSource).toContain("Scholarship / Beca Requested");
    expect(dashboardSource).toContain("detail.application.monthlyBudget");
    expect(dashboardSource).toContain("detail.application.gradesDescription");
    expect(dashboardSource).toContain("detail.application.extracurriculars");
    expect(dashboardSource).toContain("detail.application.scholarshipEssay");
  });
});
