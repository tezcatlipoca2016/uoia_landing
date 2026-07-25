/**
 * Email service using Resend API
 * From address: Contact@universaloneacademy.com
 */
import { Resend } from "resend";

const FROM_ADDRESS = "Universal One Academy <Contact@universaloneacademy.com>";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not configured. Add it in Settings → Secrets.");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export interface SendEmailOptions {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  replyTo?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
  try {
    const resend = getResend();
    const toAddress = opts.toName ? `${opts.toName} <${opts.to}>` : opts.to;
    const { data, error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: [toAddress],
      subject: opts.subject,
      html: opts.html,
      replyTo: opts.replyTo ?? "Contact@universaloneacademy.com",
    });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, messageId: data?.id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, error: msg };
  }
}

/**
 * Replace template placeholders with actual values.
 * Supported: {name}, {email}, {leadId}, {position}, {appId}
 */
export function fillTemplate(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
}

/**
 * Wrap plain-text body in a simple branded HTML email.
 */
export function buildHtmlEmail(body: string, subject: string): string {
  // Convert newlines to <br> for plain-text bodies
  const htmlBody = body.includes("<") ? body : body.replace(/\n/g, "<br>");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
    .wrapper { max-width: 600px; margin: 32px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #0d4f4f; padding: 24px 32px; text-align: center; }
    .header img { height: 48px; }
    .header h1 { color: #f0c040; font-size: 18px; margin: 8px 0 0; }
    .body { padding: 32px; color: #333333; font-size: 15px; line-height: 1.6; }
    .footer { background: #f4f4f4; padding: 16px 32px; text-align: center; font-size: 12px; color: #888888; }
    .footer a { color: #0d4f4f; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>Universal One International Academy</h1>
    </div>
    <div class="body">
      ${htmlBody}
    </div>
    <div class="footer">
      <p>Universal One International Academy &bull; Calle 18 101, Conkal, Yucatán, México</p>
      <p><a href="https://universaloneacademy.com">universaloneacademy.com</a> &bull; <a href="mailto:Contact@universaloneacademy.com">Contact@universaloneacademy.com</a></p>
    </div>
  </div>
</body>
</html>`;
}
