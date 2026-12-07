import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const appPath = path.resolve(process.cwd(), "client/src/App.tsx");
const app = fs.readFileSync(appPath, "utf8");
const portalPath = path.resolve(process.cwd(), "client/src/pages/Portal.tsx");
const portal = fs.readFileSync(portalPath, "utf8");
const journalPath = path.resolve(process.cwd(), "client/src/pages/StudentJournal.tsx");
const journal = fs.readFileSync(journalPath, "utf8");
const adminPath = path.resolve(process.cwd(), "client/src/pages/AdminDashboard.tsx");
const admin = fs.readFileSync(adminPath, "utf8");

describe("weekly journal routes", () => {
  it("keeps the documented student journal dashboard route", () => {
    expect(app).toContain('<Route path={"/student/journal"} component={StudentJournal} />');
  });

  it("keeps the explicit new-entry journal route", () => {
    expect(app).toContain('<Route path={"/student/journal/new"} component={StudentJournal} />');
  });

  it("keeps a working route for opening an individual journal entry", () => {
    expect(app).toContain('<Route path={"/student/journal/:id"} component={JournalEntry} />');
  });

  it("retains the original concise journal routes for existing links", () => {
    expect(app).toContain('<Route path={"/journal"} component={StudentJournal} />');
    expect(app).toContain('<Route path={"/journal/:id"} component={JournalEntry} />');
  });

  it("offers enrolled families an intentional path into the student journal", () => {
    expect(portal).toContain('data.status === "enrolled"');
    expect(portal).toContain('aria-label={isSpanish ? "Recursos para familias inscritas" : "Resources for enrolled families"}');
    expect(portal).toContain('href="/student/journal"');
    expect(portal).toContain("Weekly Journal");
    expect(portal).toContain('href="#team-budget-worksheet"');
    expect(portal).toContain('id="team-budget-worksheet"');
  });

  it("offers the worksheet from authenticated student and staff dashboard views", () => {
    const worksheetUrl = "/manus-storage/team_budget_worksheet_669ef23d.pdf";

    expect(journal).toContain('if (!isAuthenticated)');
    expect(journal).toContain("Team Budget &amp; Strategic Shopping Worksheet");
    expect(journal).toContain(worksheetUrl);
    expect(portal).toContain(worksheetUrl);
    expect(admin).toContain('if (!hasAccess) return');
    expect(admin).toContain("Team Budget &amp; Strategic Shopping Worksheet");
    expect(admin).toContain(worksheetUrl);
  });
});
