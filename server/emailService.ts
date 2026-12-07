import { Resend } from "resend";
import { escapeHtml, fillTemplatePlaceholders, sanitizeEmailBody, sanitizeEmailDocument } from "../shared/htmlSafety";

const FROM_ADDRESS = "Universal One Academy <Contact@universaloneacademy.com>";

export interface EmailAttachment {
  fileName: string;
  content: Buffer;
  mimeType: string;
}

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export interface SendEmailOptions {
  to: string;
  toName?: string;
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  attachments?: EmailAttachment[];
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
  const resend = getResend();
  if (!resend) {
    return { success: false, error: "RESEND_API_KEY is not configured. Go to Settings → Secrets to add it." };
  }
  try {
    const toAddress = opts.toName ? `${opts.toName} <${opts.to}>` : opts.to;
    const payload: Parameters<typeof resend.emails.send>[0] = {
      from: FROM_ADDRESS,
      to: [toAddress],
      subject: opts.subject,
      // Defense in depth for callers which do not use buildHtmlEmail. Do not
      // mutate opts/source templates or the history's original draft content.
      html: sanitizeEmailDocument(opts.html),
      replyTo: "admissions@universaloneacademy.com",
    };
    if (opts.cc && opts.cc.length > 0) payload.cc = opts.cc;
    if (opts.bcc && opts.bcc.length > 0) payload.bcc = opts.bcc;
    if (opts.attachments && opts.attachments.length > 0) {
      payload.attachments = opts.attachments.map(attachment => ({
        filename: attachment.fileName,
        content: attachment.content,
        contentType: attachment.mimeType,
      }));
    }
    const { data, error } = await resend.emails.send(payload);
    if (error) return { success: false, error: error.message };
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, error: msg };
  }
}

/**
 * Wrap sanitized rich text (or escaped plain text) in the branded email.
 * Inline branding survives the same allowlist used at the final send boundary;
 * no stored stylesheet is trusted, and safe editor colors/alignment survive.
 */
export function buildHtmlEmail(body: string, subject: string): string {
  const contentHtml = sanitizeEmailBody(body);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif">
  <div style="max-width:620px;margin:32px auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:linear-gradient(135deg, #0d9488 0%, #0f766e 100%);padding:28px 32px;text-align:center">
      <h1 style="color:#ffffff;font-size:18px;font-weight:700;margin:0;letter-spacing:0.5px">Universal One International Academy</h1>
      <p style="color:rgba(255,255,255,0.8);font-size:12px;margin:4px 0 0">Empowering Knowledge Seekers through S.T.E.A.M. Innovation</p>
    </div>
    <div style="padding:32px;color:#1e293b;font-size:15px;line-height:1.7">
      ${contentHtml}
    </div>
    <div style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center">
      <p style="color:#94a3b8;font-size:12px;margin:0 0 4px">Universal One International Academy · Calle 18 101, 97345 Conkal, Yucatán, México</p>
      <p style="color:#94a3b8;font-size:12px;margin:0 0 4px">📞 990 101 4135 · <a style="color:#0d9488;text-decoration:none" href="mailto:Contact@universaloneacademy.com">Contact@universaloneacademy.com</a></p>
      <p style="color:#94a3b8;font-size:12px;margin:0 0 4px"><a style="color:#0d9488;text-decoration:none" href="https://universaloneacademy.com">universaloneacademy.com</a></p>
    </div>
  </div>
</body>
</html>`;
}

/** HTML body by default; pass "text" explicitly for unescaped subject strings. */
export function fillPlaceholders(
  text: string,
  vars: { name?: string; email?: string; leadId?: string; position?: string; appId?: string },
  context: "html" | "text" = "html",
): string {
  return fillTemplatePlaceholders(text, {
    name: vars.name, email: vars.email, leadId: vars.leadId,
    position: vars.position, appId: vars.appId,
  }, context);
}
