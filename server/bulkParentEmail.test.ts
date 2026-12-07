import { beforeEach, describe, expect, it, vi } from "vitest";
import { issueStaffSession } from "./staffSessionSecurity";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({ getDb: vi.fn() }));
vi.mock("./emailService", () => ({
  buildHtmlEmail: vi.fn((body: string) => `<html>${body}</html>`),
  sendEmail: vi.fn(),
}));

import { appRouter, bulkParentEmailInput } from "./routers";
import { getDb } from "./db";
import { sendEmail } from "./emailService";

const dashboardSource = readFileSync(resolve(import.meta.dirname, "../client/src/pages/AdminDashboard.tsx"), "utf8");
const bulkEmailPanelSource = readFileSync(resolve(import.meta.dirname, "../client/src/components/BulkParentEmailPanel.tsx"), "utf8");

process.env.JWT_SECRET ||= "bulk-email-test-secret";
process.env.RESEND_API_KEY ||= "bulk-email-test-key";

async function createStaffContext(role: "admin" | "admissions" | "teacher"): Promise<TrpcContext> {
  const account = { id: 17, role, name: "Enrollment Team", email: "staff@universaloneacademy.com", passwordHash: "synthetic-hash", isActive: true, sessionVersion: 0 };
  const token = await issueStaffSession(account as any, "staff");
  const business = await getDb();
  const authQuery: any = { from: () => authQuery, where: () => authQuery, limit: () => Promise.resolve([account]) };
  const businessSelect = business?.select?.bind(business);
  vi.mocked(getDb).mockResolvedValue({ ...business, select: vi.fn().mockImplementationOnce(() => authQuery).mockImplementation((...args: any[]) => businessSelect?.(...args)) } as never);
  return {
    user: null,
    req: { protocol: "https", headers: { cookie: `staff_session=${token}`, host: "school.test", origin: "https://school.test" } } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("bulk parent email safeguards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = "bulk-email-test-key";
  });

  it("requires the reviewed recipient count to match the submitted list", () => {
    const result = bulkParentEmailInput.safeParse({
      recipients: [{ source: "paste", parentName: "Ana", email: "ana@example.com" }],
      subject: "Registration update",
      body: "Hello {parentName}",
      confirmRecipientCount: 2,
      confirmSend: true,
    });

    expect(result.success).toBe(false);
  });

  it("does not let a teacher use the bulk parent email endpoint", async () => {
    const caller = appRouter.createCaller(await createStaffContext("teacher"));
    await expect(caller.email.deliveryStatus()).rejects.toThrow();
  });

  it("keeps parent email prominent for eligible staff and supports the direct dashboard tab", () => {
    expect(dashboardSource).toContain('requestedTab === "parent-email" ? "bulkEmail" : "pipeline"');
    expect(dashboardSource).toContain("Email parents");
    expect(dashboardSource).toContain('"/admin?tab=parent-email"');
  });

  it("stores pasted family contacts in the private Universal One list", async () => {
    const onDuplicateKeyUpdate = vi.fn().mockResolvedValue(undefined);
    const values = vi.fn().mockReturnValue({ onDuplicateKeyUpdate });
    vi.mocked(getDb).mockResolvedValue({
      insert: vi.fn().mockReturnValue({ values }),
    } as never);

    const caller = appRouter.createCaller(await createStaffContext("admissions"));
    const result = await caller.email.importParentContacts({
      contacts: [{ parentName: "Tanger Andrea Arroyo", email: "ABRILIUS@HOTMAIL.COM", studentName: "Aurora; Laura" }],
    });

    expect(result).toEqual({ stored: 1 });
    expect(values).toHaveBeenCalledWith(expect.objectContaining({
      parentName: "Tanger Andrea Arroyo",
      email: "abrilius@hotmail.com",
      studentNames: "Aurora; Laura",
      source: "UOIA parent list import 2026-2027",
      isActive: true,
    }));
    expect(onDuplicateKeyUpdate).toHaveBeenCalledOnce();
    expect(bulkEmailPanelSource).toContain("Save valid contacts to Universal One list");
  });

  it("does not crash if the recipient preview refreshes while final review is open", () => {
    expect(bulkEmailPanelSource).toContain("function personalize(content: string, recipient?: ParsedRecipient)");
    expect(bulkEmailPanelSource).toContain("if (!recipient) return content;");
    expect(bulkEmailPanelSource).toContain("disabled={sendMutation.isPending || !recipients.length}");
  });

  it("offers reusable English and Spanish enrollment templates with private delivery history", () => {
    expect(bulkEmailPanelSource).toContain("Enrollment 2026–2027 · Español");
    expect(bulkEmailPanelSource).toContain("Enrollment 2026–2027 · English");
    expect(bulkEmailPanelSource).toContain("Bulk delivery history");
    expect(bulkEmailPanelSource).toContain("Accepted by email provider");
  });

  it("creates missing enrollment templates once without duplicating existing records", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    const where = vi.fn().mockResolvedValue([{ name: "Enrollment 2026–2027 · Español" }]);
    const from = vi.fn().mockReturnValue({ where });
    vi.mocked(getDb).mockResolvedValue({
      select: vi.fn().mockReturnValue({ from }),
      insert: vi.fn().mockReturnValue({ values }),
    } as never);

    const caller = appRouter.createCaller(await createStaffContext("admissions"));
    const result = await caller.emailTemplates.ensureEnrollmentTemplates();

    expect(result.created).toEqual(["Enrollment 2026–2027 · English"]);
    expect(values).toHaveBeenCalledWith([expect.objectContaining({
      name: "Enrollment 2026–2027 · English",
      category: "admissions",
    })]);
  });

  it("returns only bulk delivery attempts and labels provider acceptance accurately", async () => {
    const orderBy = vi.fn().mockResolvedValue([
      { id: 1, toEmail: "accepted@example.com", toName: "Accepted Parent", subject: "Registration", templateName: "Bulk parent: Enrollment 2026–2027 · English", sentBy: "Enrollment Team", status: "sent", errorMessage: null, sentAt: new Date() },
      { id: 2, toEmail: "failed@example.com", toName: "Failed Parent", subject: "Registration", templateName: "Bulk parent: Enrollment 2026–2027 · Español", sentBy: "Enrollment Team", status: "failed", errorMessage: "Mailbox rejected", sentAt: new Date() },
      { id: 3, toEmail: "individual@example.com", toName: "Individual Parent", subject: "Individual reply", templateName: null, sentBy: "Enrollment Team", status: "sent", errorMessage: null, sentAt: new Date() },
    ]);
    const from = vi.fn().mockReturnValue({ orderBy });
    vi.mocked(getDb).mockResolvedValue({ select: vi.fn().mockReturnValue({ from }) } as never);

    const caller = appRouter.createCaller(await createStaffContext("admin"));
    const result = await caller.email.bulkHistory({ limit: 100 });

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ toEmail: "accepted@example.com", deliveryState: "accepted_by_email_provider" });
    expect(result[1]).toMatchObject({ toEmail: "failed@example.com", deliveryState: "failed", errorMessage: "Mailbox rejected" });
  });

  it("keeps previously logged registration batches visible in bulk history", () => {
    const routerSource = readFileSync(resolve(import.meta.dirname, "./routers.ts"), "utf8");
    expect(routerSource).toContain('log.templateName === "2026–2027 registration update"');
  });

  it("sends a separate personalized email and audit record for a pasted parent", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    vi.mocked(getDb).mockResolvedValue({
      insert: vi.fn().mockReturnValue({ values }),
    } as never);
    vi.mocked(sendEmail).mockResolvedValue({ success: true, messageId: "email_123" });

    const caller = appRouter.createCaller(await createStaffContext("admissions"));
    const result = await caller.email.bulkSend({
      recipients: [{ source: "paste", parentName: "Ana & Co.", email: "ANA@example.com" }],
      subject: "Hello {parentName}",
      body: "<p>Dear {parentName}, your email is {email}.</p>",
      confirmRecipientCount: 1,
      confirmSend: true,
    });

    expect(result).toMatchObject({ success: true, sent: 1, failed: 0, total: 1 });
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: "ana@example.com",
      toName: "Ana & Co.",
      subject: "Hello Ana & Co.",
    }));
    expect(values).toHaveBeenCalledWith(expect.objectContaining({
      toEmail: "ana@example.com",
      toName: "Ana & Co.",
      status: "sent",
      sentBy: "Enrollment Team",
      templateName: "Bulk parent: Parent email",
    }));
  });

  it("logs a failed delivery without attempting a second automatic send", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    vi.mocked(getDb).mockResolvedValue({
      insert: vi.fn().mockReturnValue({ values }),
    } as never);
    vi.mocked(sendEmail).mockResolvedValue({ success: false, error: "Mailbox rejected" });

    const caller = appRouter.createCaller(await createStaffContext("admin"));
    const result = await caller.email.bulkSend({
      recipients: [{ source: "paste", email: "parent@example.com" }],
      subject: "Registration",
      body: "Please register.",
      confirmRecipientCount: 1,
      confirmSend: true,
    });

    expect(result).toMatchObject({ success: false, sent: 0, failed: 1, total: 1 });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(values).toHaveBeenCalledWith(expect.objectContaining({
      toEmail: "parent@example.com",
      status: "failed",
      errorMessage: "Mailbox rejected",
    }));
  });
});
