import sanitizeHtml from "sanitize-html";

/** Text/quoted-attribute escaping only; rich HTML must go through the parser below. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

/** One pass, with a callback: replacement values cannot expand other placeholders or $&. */
export function fillTemplatePlaceholders(
  template: string,
  values: Record<string, string | null | undefined>,
  context: "html" | "text",
): string {
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (placeholder, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(values, key)) return placeholder;
    const value = values[key] ?? "";
    return context === "html" ? escapeHtml(value) : value;
  });
}

// Preserve TipTap formatting and normal email/table layouts, not arbitrary CSS.
// Every value is anchored; no URLs, CSS escapes, expressions, variables or positioning.
const color = /^(?:#[\da-f]{3,8}|[a-z]+|rgba?\(\s*[\d.%]+\s*,\s*[\d.%]+\s*,\s*[\d.%]+(?:\s*,\s*[\d.]+)?\s*\))$/i;
const length = /^(?:0|\d+(?:\.\d+)?(?:px|pt|em|rem|%)|auto)$/i;
const spacing = /^(?:(?:0|\d+(?:\.\d+)?(?:px|pt|em|rem|%)|auto)\s*){1,4}$/i;
const safeStyles: NonNullable<sanitizeHtml.IOptions["allowedStyles"]> = {
  "*": {
    color: [color],
    "background-color": [color],
    background: [color, /^linear-gradient\(\d{1,3}deg,\s*#[\da-f]{3,8}\s+0%,\s*#[\da-f]{3,8}\s+100%\)$/i],
    "text-align": [/^(?:left|right|center|justify|start|end)$/],
    "text-decoration": [/^(?:none|underline|line-through)(?:\s+(?:underline|line-through))?$/],
    "font-weight": [/^(?:normal|bold|[1-9]00)$/],
    "font-style": [/^(?:normal|italic)$/],
    "font-size": [length],
    "font-family": [/^[a-z\s,'"-]+$/i],
    "line-height": [/^(?:normal|\d+(?:\.\d+)?(?:px|pt|em|rem|%)?)$/],
    "letter-spacing": [length],
    padding: [spacing], margin: [spacing],
    "padding-left": [length], "padding-right": [length], "padding-top": [length], "padding-bottom": [length],
    "margin-left": [length], "margin-right": [length], "margin-top": [length], "margin-bottom": [length],
    width: [length], height: [length], "max-width": [length], "min-width": [length],
    border: [/^(?:0|\d+(?:px|pt)\s+(?:solid|dashed|dotted)\s+#[\da-f]{3,8})$/i],
    "border-top": [/^(?:0|\d+(?:px|pt)\s+(?:solid|dashed|dotted)\s+#[\da-f]{3,8})$/i],
    "border-radius": [length], "border-collapse": [/^(?:collapse|separate)$/],
    "vertical-align": [/^(?:top|middle|bottom|baseline)$/],
    display: [/^(?:block|inline|inline-block|table|table-row|table-cell)$/],
    overflow: [/^(?:hidden|visible|auto)$/],
    "box-shadow": [/^0\s+\d+px\s+\d+px\s+rgba\(\d+,\s*\d+,\s*\d+,\s*[\d.]+\)$/],
  },
};

const richTextTags = [
  "p", "br", "hr", "div", "span", "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "strike", "del", "sub", "sup", "mark",
  "ul", "ol", "li", "blockquote", "pre", "code", "a", "img", "figure", "figcaption",
  "table", "caption", "colgroup", "col", "thead", "tbody", "tfoot", "tr", "th", "td",
];

function options(blockRemoteImages = false, document = false): sanitizeHtml.IOptions {
  return {
    allowedTags: document ? [...richTextTags, "html", "head", "body", "title", "meta"] : richTextTags,
    allowedAttributes: {
      "*": ["style", "title", "lang", "dir"],
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading", "referrerpolicy"],
      ol: ["start", "reversed", "type"], li: ["value"],
      table: ["width", "cellpadding", "cellspacing", "border", "role"],
      col: ["span", "width"], th: ["colspan", "rowspan", "scope", "width", "height", "align"],
      td: ["colspan", "rowspan", "width", "height", "align"],
      // No http-equiv: stored HTML cannot add CSP, redirects or refreshes.
      meta: ["charset"],
    },
    allowedStyles: safeStyles,
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowedSchemesAppliedToAttributes: ["href", "src"],
    allowProtocolRelative: false,
    // Drop active/foreign content entirely, rather than retaining children that
    // can be reinterpreted by the browser's HTML parser (including SVG/MathML).
    nonTextTags: ["script", "style", "textarea", "option", "noscript", "iframe", "object", "embed", "svg", "math", "template"],
    transformTags: {
      a: (_tag, attributes): sanitizeHtml.Tag => {
        // An empty iframe sandbox blocks top-level navigation, NOT navigation of
        // the frame itself. CSP default-src does not govern ordinary links.
        // Previews are inert; only outbound email retains navigable links.
        if (blockRemoteImages) return { tagName: "a", attribs: { title: attributes.title ?? "" } };
        const { target, rel: _rel, ...safeAttributes } = attributes;
        return { tagName: "a", attribs: {
          ...safeAttributes,
          ...(target === "_blank" ? { target, rel: "noopener noreferrer" } : {}),
        } };
      },
      img: (_tag, attributes) => ({
        tagName: "img", attribs: { ...attributes, loading: "lazy", referrerpolicy: "no-referrer" },
      }),
    },
    // Staff previews/cards never fetch a tracking pixel or same-origin resource.
    exclusiveFilter: frame => frame.tag === "img" && (blockRemoteImages || !frame.attribs.src),
  };
}

/** Browser + Node/SSR safe: uses htmlparser2, never window/document or a DOM shim. */
export function sanitizeRichTextHtml(html: string, blockRemoteImages = false): string {
  return sanitizeHtml(html, options(blockRemoteImages));
}

/** Sanitize complete outbound documents too; untrusted stylesheets are not allowed. */
export function sanitizeEmailDocument(html: string): string {
  return sanitizeHtml(html, options(false, true));
}

/** Preserve legacy plain-text/newline support, escaping it before HTML conversion. */
export function sanitizeEmailBody(body: string, blockRemoteImages = false): string {
  const isHtml = /<[a-z][\s\S]*>/i.test(body);
  // Bulk personalization already escapes values even for a plain-text draft.
  // Escape literal tag delimiters, then let the parser normalize ampersands and
  // existing entities once; encoded tags remain text, never parsed as elements.
  const plainTextHtml = body.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r?\n/g, "<br>");
  return sanitizeRichTextHtml(isHtml ? body : plainTextHtml, blockRemoteImages);
}

/** Use with an empty iframe sandbox; no scripts, forms, navigation or network loads. */
export function buildSafePreviewDocument(body: string, subject: string): string {
  const content = sanitizeEmailBody(body, true);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; base-uri 'none'; form-action 'none'"><meta name="referrer" content="no-referrer"><title>${escapeHtml(subject)}</title><style>body{margin:0;padding:24px;background:#f4f6f9;color:#1e293b;font:15px/1.7 'Segoe UI',Arial,sans-serif}.wrapper{max-width:620px;margin:auto;background:white;border-radius:12px;overflow:hidden}.header{padding:24px;background:#0d9488;color:white;text-align:center}.body{padding:32px}.footer{padding:20px;background:#f8fafc;color:#64748b;text-align:center;font-size:12px}a{color:#0d9488}</style></head><body><div class="wrapper"><div class="header"><strong>Universal One International Academy</strong></div><div class="body">${content}</div><div class="footer">Universal One International Academy · Conkal, Yucatán, México<br>Remote images are hidden in previews for privacy.</div></div></body></html>`;
}
