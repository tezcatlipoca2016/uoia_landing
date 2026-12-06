export type AcademyMaterialLanguage = "en" | "es";

/** Deliberately never derive a share URL from location, search, user or enrollment data. */
export const ACADEMY_PUBLIC_URL = "https://universaloneacademy.com/ai-academy";
export const ACADEMY_PINTEREST_MEDIA_URL =
  "https://universaloneacademy.com/manus-storage/public/milpa-guide_8f5f7dfb.jpeg";

/** Exact allowlist: reject credentials, query strings, fragments and other pages. */
export function academyPublicShareUrl(candidate: string = ACADEMY_PUBLIC_URL): string {
  if (candidate !== ACADEMY_PUBLIC_URL) {
    throw new Error("Only the canonical public Academy page may be shared.");
  }
  return ACADEMY_PUBLIC_URL;
}

export function academyShareCopy(language: AcademyMaterialLanguage) {
  return language === "es"
    ? {
        title: "Academia de IA | Universal One",
        text: "Conoce la Academia de IA de Universal One: aprendizaje con acompañamiento docente y talleres STEAM.",
        emailNote: "La guía para familias y la presentación están disponibles en esta página. Para adjuntar la guía, descarga el PDF y agrégalo al correo antes de enviarlo.",
      }
    : {
        title: "AI Academy | Universal One",
        text: "Explore Universal One's AI Academy: teacher-supported learning and hands-on STEAM workshops.",
        emailNote: "The family guide and presentation are available on this page. To attach the guide, download the PDF and add it to your email before sending.",
      };
}

// RFC 3986 encoding also escapes apostrophes and parentheses; mailto spaces use %20, not +.
function encode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, character =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function createAcademyShareLinks(
  language: AcademyMaterialLanguage,
  candidate: string = ACADEMY_PUBLIC_URL,
) {
  const url = academyPublicShareUrl(candidate);
  const copy = academyShareCopy(language);
  const message = `${copy.text}\n${url}`;
  const emailBody = `${copy.text}\r\n\r\n${url}\r\n\r\n${copy.emailNote}`;

  return {
    whatsapp: `https://wa.me/?text=${encode(message)}`,
    email: `mailto:?subject=${encode(copy.title)}&body=${encode(emailBody)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encode(url)}`,
    x: `https://x.com/intent/post?text=${encode(message)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encode(url)}`,
    pinterest: `https://www.pinterest.com/pin/create/button/?url=${encode(url)}&media=${encode(ACADEMY_PINTEREST_MEDIA_URL)}&description=${encode(copy.text)}`,
  } as const;
}

export function academyNativeShareData(language: AcademyMaterialLanguage): ShareData {
  const { title, text } = academyShareCopy(language);
  return { title, text, url: academyPublicShareUrl() };
}

export type AcademyNativeShareResult = "handed-off" | "cancelled" | "unavailable" | "failed";

/** No claim of delivery: some browsers resolve when the share sheet merely opens. */
export async function shareAcademyPublicLink(
  share: ((data: ShareData) => Promise<void>) | undefined,
  language: AcademyMaterialLanguage,
): Promise<AcademyNativeShareResult> {
  if (!share) return "unavailable";
  try {
    // Invoke immediately in the original click call stack, before any async work or resource fetch.
    await share(academyNativeShareData(language));
    return "handed-off";
  } catch (error) {
    return typeof error === "object" && error !== null && "name" in error && error.name === "AbortError"
      ? "cancelled"
      : "failed";
  }
}

/** Denied/unavailable clipboard always asks the UI for a selectable manual-copy field. */
export async function copyAcademyPublicLink(
  clipboard?: { writeText: (text: string) => Promise<void> },
): Promise<"copied" | "manual"> {
  if (!clipboard?.writeText) return "manual";
  try {
    await clipboard.writeText(academyPublicShareUrl());
    return "copied";
  } catch {
    return "manual";
  }
}

export function academyDownloadFilename(
  kind: "pdf" | "pptx",
  language: AcademyMaterialLanguage,
): string {
  const base =
    kind === "pdf"
      ? "universal-one-ai-academy-family-guide"
      : "universal-one-ai-academy-presentation";
  return `${base}-${language}.${kind}`;
}

export type AcademyDownloadResult = "downloaded" | "fallback";

/**
 * Managed storage answers a same-origin /manus-storage path with a 307 to a signed
 * object URL, and that redirect drops the anchor's `download` hint, so a plain link
 * navigates away from the page instead of saving the file. Fetching the bytes first
 * keeps the visitor on the page; if that is impossible we hand the URL back so the
 * caller can still open it deliberately.
 */
/** Deliberate fallback: open the reviewed material URL; never a derived or user-supplied one. */
export function openAcademyFileFallback(
  url: string,
  open: ((url: string, target: string, features: string) => unknown) | undefined =
    typeof window === "undefined" ? undefined : window.open.bind(window),
): void {
  if (!open) return;
  open(url, "_blank", "noopener,noreferrer");
}

export async function downloadAcademyFile(
  url: string,
  filename: string,
  fetchImpl: typeof fetch | undefined = typeof fetch === "function" ? fetch : undefined,
): Promise<AcademyDownloadResult> {
  if (!fetchImpl || typeof document === "undefined") return "fallback";
  try {
    const response = await fetchImpl(url, { credentials: "omit" });
    if (!response.ok) return "fallback";
    const blob = await response.blob();
    if (!blob.size) return "fallback";
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Safari needs the object URL to outlive the click; revoke later, never immediately.
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    return "downloaded";
  } catch {
    return "fallback";
  }
}
