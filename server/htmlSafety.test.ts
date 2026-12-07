import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildSafePreviewDocument,
  escapeHtml,
  fillTemplatePlaceholders,
  sanitizeEmailBody,
  sanitizeEmailDocument,
  sanitizeRichTextHtml,
} from "../shared/htmlSafety";

const provider = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class { emails = { send: provider.send }; },
}));
import { buildHtmlEmail, fillPlaceholders, sendEmail } from "./emailService";
import { createFamilyResourcesEmail } from "./admissionsFamilyResources";
import { syntheticPdf } from "./uploadAssuranceFixtures";

const readSource = (path: string) => readFileSync(resolve(import.meta.dirname, "..", path), "utf8");

const unsafeMarkup = [
  '<script>alert("xss")</script><p>Safe</p>',
  '<img src="https://example.org/photo.jpg" onerror="alert(1)" onload="alert(1)">',
  '<p onclick="alert(1)" onmouseover="alert(1)">Safe</p>',
  '<iframe srcdoc="<script>alert(1)</script>" src="https://example.org"></iframe>',
  '<object data="data:text/html,<script>alert(1)</script>"></object><embed src="https://example.org">',
  '<svg onload="alert(1)"><a xlink:href="javascript:alert(1)">x</a><foreignObject><img src=x onerror=alert(1)></foreignObject></svg>',
  '<math><annotation-xml encoding="text/html"><img src=x onerror=alert(1)></annotation-xml></math>',
  '<form action="https://example.org"><input autofocus onfocus="alert(1)"><button formaction="javascript:alert(1)">Go</button></form>',
  '<meta http-equiv="refresh" content="0;url=javascript:alert(1)"><base href="https://example.org"><link rel="stylesheet" href="https://example.org">',
  '<style>@import "https://example.org/track";</style><p style="background-image:url(https://example.org/track);position:fixed;behavior:url(x);text-align:center">Safe</p>',
  '<svg><textarea><img src=x onerror=alert(1)></textarea></svg>',
  '<textarea></textarea/><img src=x onerror=alert(1)>',
  '<math><mtext><table><mglyph><style><!--</style><img title="--><img src=x onerror=alert(1)>">',
];

const unsafeUrls = [
  "javascript:alert(1)", "JaVaScRiPt:alert(1)", "jav&#x61;script:alert(1)",
  "&#106;avascript&#58;alert(1)", "java&#x09;script:alert(1)", "java&#10;script:alert(1)",
  "java\tscript:alert(1)", "java\nscript:alert(1)", " javascript:alert(1)",
  "&#x01;javascript:alert(1)", "javascript&colon;alert(1)",
  "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
  "data:image/svg+xml,<svg onload=alert(1)>", "vbscript:msgbox(1)",
  "file:///etc/passwd", "blob:https://example.org/id", "//example.org/track", "\\\\example.org/track",
];

function expectNoActiveMarkup(html: string) {
  expect(html).not.toMatch(/<(?:script|iframe|object|embed|svg|math|form|input|button|style|link|base|textarea)\b/i);
  expect(html).not.toMatch(/\s(?:on\w+|srcdoc|xlink:href|formaction|http-equiv)\s*=/i);
  expect(html).not.toMatch(/(?:href|src)="(?:javascript|vbscript|data|blob|file):/i);
}

describe("shared HTML boundary policy (no browser globals required)", () => {
  it.each(unsafeMarkup)("removes active markup: %s", input => {
    const output = sanitizeRichTextHtml(input);
    expectNoActiveMarkup(output);
    // A second parse must not resurrect script/event markup (mutation-XSS).
    expectNoActiveMarkup(sanitizeRichTextHtml(output));
    expect(sanitizeRichTextHtml(output)).toBe(output);
  });

  it.each(unsafeUrls)("rejects unsafe and entity/control-obfuscated URLs: %s", url => {
    const output = sanitizeRichTextHtml(`<a href="${url}">link</a><img src="${url}">`);
    expect(output).not.toContain("href=");
    expect(output).not.toContain("src=");
    expectNoActiveMarkup(output);
  });

  it("retains legitimate bilingual editor formatting, safe links/images, tables, and relative storage images", () => {
    const source = '<h2 style="text-align:center">Inscripción / Enrollment</h2><p><strong>Bold</strong><em>Italic</em><u>Underline</u><s>Strike</s><span style="color:#0d9488;background-color:rgb(255, 255, 0)">Color</span></p><ol start="2"><li>Uno</li></ol><ul><li>Dos</li></ul><blockquote>Quote</blockquote><pre><code>const x = 1;</code></pre><hr><a href="https://universaloneacademy.com/apply?a=1&amp;b=2" target="_blank">Apply</a><a href="mailto:admissions@example.org">Mail</a><a href="tel:+529901014135">Call</a><a href="/apply">Local</a><a href="#details">Details</a><figure><img src="/manus-storage/safe.png" width="640" height="480" alt="Academy"><figcaption>Caption</figcaption></figure><img src="https://example.org/photo.jpg" alt="Photo"><table><tbody><tr><th scope="col">Grade</th><td colspan="2">One</td></tr></tbody></table>';
    const output = sanitizeRichTextHtml(source);
    for (const fragment of ['text-align:center', '<strong>Bold</strong>', '<em>Italic</em>', '<u>Underline</u>', '<s>Strike</s>', 'color:#0d9488', 'background-color:rgb(255, 255, 0)', '<ol start="2">', '<ul>', '<blockquote>', '<pre><code>', '<hr', 'href="https://universaloneacademy.com/apply?a=1&amp;b=2"', 'href="mailto:admissions@example.org"', 'href="tel:+529901014135"', 'href="/apply"', 'href="#details"', 'src="/manus-storage/safe.png"', 'src="https://example.org/photo.jpg"', '<figcaption>Caption</figcaption>', '<td colspan="2">']) {
      expect(output).toContain(fragment);
    }
    expect(output).toContain('rel="noopener noreferrer"');
    expect(output).toContain('referrerpolicy="no-referrer"');
    expect(sanitizeRichTextHtml(output)).toBe(output);
    expect(source).toContain('target="_blank"'); // immutable source remains usable
  });

  it("blocks CSS exfiltration/execution but preserves text alignment/color", () => {
    const output = sanitizeRichTextHtml('<p style="text-align:center;color:#123456;background-image:url(https://example.org);width:expression(alert(1));position:fixed;--x:url(x);font-family:evil\\61">Hi</p>');
    expect(output).toBe('<p style="text-align:center;color:#123456">Hi</p>');
  });

  it("escapes literal plain text and newlines without enabling encoded markup", () => {
    expect(sanitizeEmailBody('Ana & Co.\n2 < 3 > 1 "yes"')).toBe('Ana &amp; Co.<br />2 &lt; 3 &gt; 1 "yes"');
    expect(sanitizeEmailBody('&lt;script&gt;alert(1)&lt;/script&gt;')).not.toContain('<script>');
  });

  it("does not double-encode escaped personalized names in legacy plain-text drafts", () => {
    const body = fillTemplatePlaceholders('Hello {parentName}\nThank you.', { parentName: 'Ana & Co. <img src=x onerror=alert(1)>' }, 'html');
    const output = sanitizeEmailBody(body);
    expect(output).toContain('Ana &amp; Co. &lt;img src=x onerror=alert(1)&gt;');
    expect(output).not.toContain('&amp;amp;');
    expect(output).not.toContain('<img');
    expect(output).toContain('<br />Thank you.');
  });

  it("makes preview documents opaque-sandbox ready with no remote resource requests", () => {
    const body = '<p style="text-align:right">Hola <strong>familias</strong></p><img src="https://example.org/pixel"><img src="/private-resource"><video poster="https://example.org/track"></video><a href="https://universaloneacademy.com/apply">Apply</a><script>alert(1)</script>';
    const output = buildSafePreviewDocument(body, '</title><script>alert(1)</script>');
    expect(output).toContain("default-src 'none'");
    expect(output).toContain("img-src 'none'");
    expect(output).toContain("form-action 'none'");
    expect(output).toContain('name="referrer" content="no-referrer"');
    expect(output).not.toContain('<img');
    expect(output).not.toContain('<script');
    expect(output).toContain('text-align:right');
    expect(output).toContain('<strong>familias</strong>');
    expect(output).toContain('<a>Apply</a>');
    expect(output).not.toMatch(/\s(?:href|target|ping|download)\s*=/i);
    expect(sanitizeRichTextHtml(body, true)).not.toContain('<img');
    expect(sanitizeRichTextHtml(body, true)).toContain('<a>Apply</a>');
    expect(sanitizeRichTextHtml(body)).toContain('src="https://example.org/pixel"');
    expect(sanitizeRichTextHtml(body)).toContain('href="https://universaloneacademy.com/apply"');
    expect(buildHtmlEmail(body, 'Enrollment')).toContain('href="https://universaloneacademy.com/apply"');
    expect(body).toContain('<script>'); // preview does not rewrite draft
  });
});

describe("contextual template values and public names", () => {
  it("escapes markup, quotes and ampersands in HTML but not subject text", () => {
    const name = `Ana & O'Neil <img src=x onerror=alert(1)> "quoted"`;
    const template = '<p>Hello {name}, {email} / {leadId} / {position} / {appId}</p>';
    const vars = { name, email: 'a@example.org', leadId: '<script>x</script>', position: '" onmouseover="x', appId: "<svg>" };
    const output = fillPlaceholders(template, vars);
    expect(output).toContain('Ana &amp; O&#39;Neil &lt;img');
    expect(output).not.toContain('<img');
    expect(output).not.toContain('<script');
    expect(output).not.toContain('<svg');
    expect(fillPlaceholders('{name}', vars, 'text')).toBe(name);
    expect(escapeHtml('&<>"\'')).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it("uses a single non-recursive callback replacement, preserving literal $& and other placeholders in names", () => {
    expect(fillTemplatePlaceholders('{name} / {email} / {unknown}', { name: '$& {email} $`', email: 'a@example.org' }, 'html')).toBe('$&amp; {email} $` / a@example.org / {unknown}');
  });

  it("sanitizes dangerous URLs created from otherwise escaped placeholder values", () => {
    const html = fillTemplatePlaceholders('<a href="{name}">Name</a>', { name: 'javascript:alert(1)' }, 'html');
    expect(sanitizeRichTextHtml(html)).toBe('<a>Name</a>');
  });

  it.each(['en', 'es'] as const)("escapes public family names in %s while retaining resource links", language => {
    const name = '<img src=x onerror=alert(1)> & "Ana"';
    const email = createFamilyResourcesEmail(name, language);
    expect(email.body).toContain('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;Ana&quot;');
    expect(email.body).not.toContain('<img');
    expect(email.body).toContain('/new-family');
    expect(email.body).toContain('/manus-storage/');
  });
});

describe("outbound sanitized email contract (mock provider only)", () => {
  afterEach(() => vi.unstubAllEnvs());
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('RESEND_API_KEY', 'test-placeholder-not-a-real-key');
    provider.send.mockResolvedValue({ data: { id: 'mock-message' }, error: null });
  });

  it("sanitizes the branded body and escapes a hostile subject while retaining formatting/images", () => {
    const source = '<p style="text-align:center">Hola <strong>familia</strong><u>Update</u></p><img src="https://example.org/photo.jpg" onerror="alert(1)"><script>alert(1)</script>';
    const output = buildHtmlEmail(source, '</title><script>alert(1)</script> & Test');
    expectNoActiveMarkup(output);
    expect(output).toContain('&lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt; &amp; Test');
    expect(output).toContain('text-align:center');
    expect(output).toContain('<strong>familia</strong>');
    expect(output).toContain('src="https://example.org/photo.jpg"');
    expect(output).toContain('Universal One International Academy');
    expect(source).toContain('onerror=');
  });

  it("enforces the final send boundary without changing recipients, CC/BCC, subject or attachment bytes", async () => {
    const originalHtml = '<html><head><style>@import "https://example.org/track";</style></head><body><p style="color:#123456;text-align:center">EN / Español</p><img src="https://example.org/photo.jpg" onerror="alert(1)"><a href="jav&#x61;script:alert(1)">bad</a><iframe srcdoc="x"></iframe><script>x</script></body></html>';
    const bytes = Buffer.from(syntheticPdf);
    const options = { to: 'parent@example.org', toName: 'Ana', cc: ['cc@example.org'], bcc: ['bcc@example.org'], subject: 'Hello & gracias', html: originalHtml, attachments: [{ fileName: 'kit.pdf', content: bytes, mimeType: 'application/pdf' }] };
    await expect(sendEmail(options)).resolves.toEqual({ success: true, messageId: 'mock-message' });
    expect(provider.send).toHaveBeenCalledOnce();
    const payload = provider.send.mock.calls[0][0];
    expect(payload).toMatchObject({ to: ['Ana <parent@example.org>'], cc: options.cc, bcc: options.bcc, subject: options.subject, attachments: [{ filename: 'kit.pdf', content: bytes, contentType: 'application/pdf' }] });
    expect(payload.attachments[0].content).toBe(bytes);
    expectNoActiveMarkup(payload.html);
    expect(payload.html).toContain('color:#123456;text-align:center');
    expect(payload.html).toContain('src="https://example.org/photo.jpg"');
    expect(options.html).toBe(originalHtml);
  });

  it("keeps inline branding and legitimate body formatting through double sanitization", () => {
    const output = sanitizeEmailDocument(buildHtmlEmail('<p style="color:#123456">Safe</p>', 'Subject'));
    expect(output).toContain('background:linear-gradient(135deg, #0d9488 0%, #0f766e 100%)');
    expect(output).toContain('padding:28px 32px;text-align:center');
    expect(output).toContain('color:#123456');
    expect(sanitizeEmailDocument(output)).toBe(output);
  });
});

describe("integration boundary wiring", () => {
  it("sanitizes both CMS persistence paths, legacy public posts and preview cards", () => {
    const cms = readSource('server/cmsRouter.ts');
    expect(cms).toContain('content: sanitizeRichTextHtml(input.content),');
    expect(cms).toContain('updateData.content = sanitizeRichTextHtml(input.content);');
    expect(readSource('client/src/pages/BlogPost.tsx')).toContain('dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(post.content ?? "") }}');
    const dashboard = readSource('client/src/pages/AdminDashboard.tsx');
    expect(dashboard).toContain('sanitizeRichTextHtml(template.body, true)');
    expect(dashboard).toContain('fillPlaceholders(body, placeholders ?? {}, "html")');
    expect(dashboard).toContain('setBody(tpl.body)');
    expect(dashboard).toContain('buildSafePreviewDocument(body, subject)');
    expect(dashboard).not.toContain('sandbox="allow-same-origin"');
  });

  it("uses fully sandboxed bulk/admin previews while leaving bulk payload and feature source intact", () => {
    for (const path of ['client/src/components/BulkParentEmailPanel.tsx', 'client/src/pages/AdminDashboard.tsx']) {
      const source = readSource(path);
      expect(source).toContain('sandbox=""');
      expect(source).toContain('referrerPolicy="no-referrer"');
      expect(source).not.toContain('allow-scripts');
    }
    const source = readSource('client/src/components/BulkParentEmailPanel.tsx');
    expect(source).toContain('buildSafePreviewDocument(personalize(body, recipients[0]), subject)');
    expect(source).toContain('recipients,\n      subject: subject.trim(),\n      body,');
    expect(source).toContain('attachments: attachments.length > 0 ? attachments : undefined');
    expect(source).toContain('Enrollment 2026–2027 · Español');
    expect(source).toContain('Enrollment 2026–2027 · English');
    expect(source).toContain('Bulk delivery history');
  });
});
