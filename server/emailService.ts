import { Resend } from "resend";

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
      html: opts.html,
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
 * Wrap rich-text HTML body in a branded UOIA email template.
 * The body may already contain HTML tags (from TipTap) or plain text.
 */
export function buildHtmlEmail(body: string, subject: string): string {
  // If body is plain text (no HTML tags), convert newlines to <br>
  const isHtml = /<[a-z][\s\S]*>/i.test(body);
  const contentHtml = isHtml ? body : body.replace(/\n/g, "<br>");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
  <style>
    body { margin: 0; padding: 0; background: #f4f6f9; font-family: 'Segoe UI', Arial, sans-serif; }
    .wrapper { max-width: 620px; margin: 32px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%); padding: 28px 32px; text-align: center; }
    .header img { height: 48px; margin-bottom: 8px; }
    .header h1 { color: #ffffff; font-size: 18px; font-weight: 700; margin: 0; letter-spacing: 0.5px; }
    .header p { color: rgba(255,255,255,0.8); font-size: 12px; margin: 4px 0 0; }
    .body { padding: 32px; color: #1e293b; font-size: 15px; line-height: 1.7; }
    .body p { margin: 0 0 16px; }
    .body ul, .body ol { padding-left: 20px; margin: 0 0 16px; }
    .body a { color: #0d9488; text-decoration: underline; }
    .body strong { font-weight: 700; }
    .body em { font-style: italic; }
    .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 32px; text-align: center; }
    .footer p { color: #94a3b8; font-size: 12px; margin: 0 0 4px; }
    .footer a { color: #0d9488; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>Universal One International Academy</h1>
      <p>Empowering Knowledge Seekers through S.T.E.A.M. Innovation</p>
    </div>
    <div class="body">
      ${contentHtml}
    </div>
    <div class="footer">
      <p>Universal One International Academy · Calle 18 101, 97345 Conkal, Yucatán, México</p>
      <p>📞 990 101 4135 · <a href="mailto:Contact@universaloneacademy.com">Contact@universaloneacademy.com</a></p>
      <p><a href="https://universaloneacademy.com">universaloneacademy.com</a></p>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Replace {name}, {email}, {leadId}, {position}, {appId} placeholders in a string.
 */
export function fillPlaceholders(
  text: string,
  vars: { name?: string; email?: string; leadId?: string; position?: string; appId?: string }
): string {
  return text
    .replace(/\{name\}/g, vars.name ?? "")
    .replace(/\{email\}/g, vars.email ?? "")
    .replace(/\{leadId\}/g, vars.leadId ?? "")
    .replace(/\{position\}/g, vars.position ?? "")
    .replace(/\{appId\}/g, vars.appId ?? "");
}
