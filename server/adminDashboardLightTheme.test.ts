import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const dashboardSource = readFileSync(resolve(root, "client/src/pages/AdminDashboard.tsx"), "utf8");
const dashboardTheme = readFileSync(resolve(root, "client/src/pages/AdminDashboard.css"), "utf8");
const bulkEmailSource = readFileSync(resolve(root, "client/src/components/BulkParentEmailPanel.tsx"), "utf8");
const loginSource = readFileSync(resolve(root, "client/src/pages/AdminLogin.tsx"), "utf8");
const staffGuardSource = readFileSync(resolve(root, "client/src/components/StaffGuard.tsx"), "utf8");

describe("staff dashboard light theme", () => {
  it("scopes the readable light theme to the protected staff workspace", () => {
    expect(dashboardSource).toContain('import "./AdminDashboard.css"');
    expect(dashboardSource).toContain('className="admin-dashboard min-h-screen"');
    expect(dashboardTheme).toContain(".admin-dashboard {");
    expect(dashboardTheme).toContain("background: #f4f7fb;");
    expect(dashboardTheme).toContain("--admin-ink: #142033;");
    expect(dashboardTheme).toContain("--admin-line: #dbe4ee;");
  });

  it("upgrades contrast for dashboard text, cards, and form controls without affecting public pages", () => {
    expect(dashboardTheme).toContain('[class~="text-white"]');
    expect(dashboardTheme).toContain("color: var(--admin-ink) !important;");
    expect(dashboardTheme).toContain("background-color: var(--admin-surface) !important;");
    expect(dashboardTheme).toContain(".admin-dashboard :where(input, textarea, select)");
    expect(dashboardTheme).toContain("border-color: #cbd5e1 !important;");
    expect(dashboardTheme).not.toMatch(/^body\s*\{/m);
  });

  it("keeps confirmation dialogs light even when they render outside the dashboard root", () => {
    expect(dashboardSource).toContain('className="admin-light-dialog"');
    expect(dashboardSource).toContain('className="admin-light-modal-panel');
    expect(bulkEmailSource).toContain('className="admin-light-dialog max-h-[90vh]');
    expect(dashboardTheme).toContain(".admin-light-dialog,");
    expect(dashboardTheme).toContain(".admin-light-modal-panel");
  });

  it("keeps the staff sign-in and protected loading states readable before dashboard data loads", () => {
    expect(loginSource).toContain("from-slate-50 via-teal-50 to-sky-50");
    expect(loginSource).toContain("bg-white/90 border-slate-200");
    expect(loginSource).toContain("bg-white border-slate-300 text-slate-950");
    expect(staffGuardSource).toContain("bg-slate-50");
    expect(staffGuardSource).toContain("text-teal-700 animate-spin");
  });
});
