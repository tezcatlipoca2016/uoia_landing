import { beforeEach, describe, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("resend", () => ({ Resend: class { emails = { send }; } }));
import { sendEmail } from "./emailService";

describe("school outgoing reply routing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("RESEND_API_KEY", "synthetic-email-test-key");
  });
  it("preserves sender, parent recipient, copies and attachments while routing replies to admissions", async () => {
    send.mockResolvedValue({ data: { id: "synthetic-provider-id" }, error: null });
    const result = await sendEmail({
      to: "parent@example.com", toName: "Test Parent", subject: "Enrollment information",
      html: "<p>School information</p>", cc: ["staff@example.com"], bcc: ["archive@example.com"],
      attachments: [{ fileName: "kit.pdf", mimeType: "application/pdf", content: Buffer.from("synthetic") }],
    });
    expect(result).toEqual({ success: true, messageId: "synthetic-provider-id" });
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][0]).toMatchObject({
      from: "Universal One Academy <Contact@universaloneacademy.com>",
      to: ["Test Parent <parent@example.com>"], replyTo: "admissions@universaloneacademy.com",
      cc: ["staff@example.com"], bcc: ["archive@example.com"],
      attachments: [{ filename: "kit.pdf", contentType: "application/pdf", content: Buffer.from("synthetic") }],
    });
  });
  it("does not report provider rejection as a successful parent email", async () => {
    send.mockResolvedValue({ data: null, error: { message: "Synthetic rejection" } });
    expect(await sendEmail({ to: "parent@example.com", subject: "Test", html: "test" })).toEqual({ success: false, error: "Synthetic rejection" });
  });
});
