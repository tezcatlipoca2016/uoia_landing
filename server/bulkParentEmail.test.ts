import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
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
  const secret = new TextEncoder().encode(`${process.env.JWT_SECRET}_staff`);
  const token = await new SignJWT({ role, name: "Enrollment Team", email: "staff@universaloneacademy.com" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(secret);
  return {
    user: null,
    req: { headers: { cookie: `staff_session=${token}` } } as TrpcContext["req"],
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

  it("does not crash if the recipient preview refreshes while final review is open", () => {
    expect(bulkEmailPanelSource).toContain("function personalize(content: string, recipient?: ParsedRecipient)");
    expect(bulkEmailPanelSource).toContain("if (!recipient) return content;");
    expect(bulkEmailPanelSource).toContain("disabled={sendMutation.isPending || !recipients.length}");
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
