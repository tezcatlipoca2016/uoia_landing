import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import AcademyParentResources from "../client/src/components/AcademyParentResources";
import {
  ACADEMY_PUBLIC_URL, ACADEMY_PINTEREST_MEDIA_URL, academyNativeShareData,
  academyDownloadFilename, academyPublicShareUrl, academyShareCopy, copyAcademyPublicLink,
  createAcademyShareLinks, downloadAcademyFile, shareAcademyPublicLink,
} from "../client/src/lib/academySharing";

// Fixture manifest isolates UI behavior from the separate document-production job.
vi.mock("@shared/academyParentMaterials", () => ({
  academyParentMaterials: {
    en: { pdf: "/manus-storage/academy-family-en.pdf", pptx: "/manus-storage/academy-family-en.pptx" },
    es: { pdf: "/manus-storage/academy-family-es.pdf", pptx: "/manus-storage/academy-family-es.pptx" },
  },
  academyBotanyGuides: [
    { id: "milpa", title: { en: "Milpa family guide", es: "Guía familiar de la milpa" }, url: "/manus-storage/public/milpa-guide_8f5f7dfb.jpeg" },
  ],
}));

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const render = (isSpanish: boolean) => renderToStaticMarkup(React.createElement(AcademyParentResources, { isSpanish }));
const source = readFileSync(resolve(process.cwd(), "client/src/components/AcademyParentResources.tsx"), "utf8");

describe("Academy public sharing URL safety and intent encoding", () => {
  it("shares exactly the known canonical page", () => {
    expect(academyPublicShareUrl()).toBe("https://universaloneacademy.com/ai-academy");
    expect(academyPublicShareUrl(ACADEMY_PUBLIC_URL)).toBe(ACADEMY_PUBLIC_URL);
  });

  it.each([
    "https://universaloneacademy.com/ai-academy?password=private",
    "https://universaloneacademy.com/ai-academy#student=private",
    "https://person:password@universaloneacademy.com/ai-academy",
    "https://universaloneacademy.com/ai-academy/",
    "https://universaloneacademy.com/apply",
    "https://universaloneacademy.com.evil.example/ai-academy",
    "http://universaloneacademy.com/ai-academy",
    "https://preview.manus.computer/ai-academy",
    "javascript:alert(1)",
    "//universaloneacademy.com/ai-academy",
    "",
  ])("rejects a non-allowlisted URL: %s", candidate => {
    expect(() => academyPublicShareUrl(candidate)).toThrow(/canonical public/);
    expect(() => createAcademyShareLinks("en", candidate)).toThrow(/canonical public/);
  });

  it.each(["en", "es"] as const)("round-trips encoded %s text without extra query fields", language => {
    const links = createAcademyShareLinks(language);
    const { text, title, emailNote } = academyShareCopy(language);
    const message = `${text}\n${ACADEMY_PUBLIC_URL}`;
    expect(new URL(links.whatsapp).origin).toBe("https://wa.me");
    expect(new URL(links.whatsapp).searchParams.get("text")).toBe(message);
    expect(new URL(links.whatsapp).searchParams.size).toBe(1);
    expect(new URL(links.x).origin).toBe("https://x.com");
    expect(new URL(links.x).pathname).toBe("/intent/post");
    expect(new URL(links.x).searchParams.get("text")).toBe(message);
    expect(new URL(links.facebook).searchParams.get("u")).toBe(ACADEMY_PUBLIC_URL);
    expect(new URL(links.linkedin).searchParams.get("url")).toBe(ACADEMY_PUBLIC_URL);
    expect(new URL(links.linkedin).searchParams.size).toBe(1);
    const pin = new URL(links.pinterest);
    expect(pin.origin).toBe("https://www.pinterest.com");
    expect(pin.pathname).toBe("/pin/create/button/");
    expect(pin.searchParams.get("url")).toBe(ACADEMY_PUBLIC_URL);
    expect(pin.searchParams.get("media")).toBe(ACADEMY_PINTEREST_MEDIA_URL);
    expect(pin.searchParams.get("description")).toBe(text);
    const email = new URL(links.email);
    expect(email.protocol).toBe("mailto:");
    expect(email.pathname).toBe(""); // No recipient or account information.
    expect(email.searchParams.get("subject")).toBe(title);
    expect(email.searchParams.get("body")).toBe(`${text}\r\n\r\n${ACADEMY_PUBLIC_URL}\r\n\r\n${emailNote}`);
    expect(email.searchParams.size).toBe(2);
    expect(links.email).toContain("%0D%0A");
    expect(links.email).not.toContain("+");
    expect(links.email).not.toMatch(/[áéíóú’']/u);
    expect(Object.keys(links)).toEqual(["whatsapp", "email", "facebook", "x", "linkedin", "pinterest"]);
  });

  it("provides native share data without files, secrets or arbitrary URL inputs", () => {
    expect(academyNativeShareData("es")).toEqual({
      title: academyShareCopy("es").title,
      text: academyShareCopy("es").text,
      url: ACADEMY_PUBLIC_URL,
    });
    expect(academyNativeShareData("en")).not.toHaveProperty("files");
  });
});

describe("Academy clipboard and native-share outcomes", () => {
  it("copies only the canonical link", async () => {
    const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };
    expect(await copyAcademyPublicLink(clipboard)).toBe("copied");
    expect(clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(clipboard.writeText).toHaveBeenCalledWith(ACADEMY_PUBLIC_URL);
  });

  it("uses selectable manual fallback when clipboard access is denied", async () => {
    const clipboard = { writeText: vi.fn().mockRejectedValue(new DOMException("Denied", "NotAllowedError")) };
    expect(await copyAcademyPublicLink(clipboard)).toBe("manual");
    expect(clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(clipboard.writeText).toHaveBeenCalledWith(ACADEMY_PUBLIC_URL);
    expect(source).toContain('if (result === "manual") revealManual()');
    expect(source).toContain("manualRef.current?.focus()");
    expect(source).toContain("manualRef.current?.select()");
    expect(source).toContain("readOnly value={ACADEMY_PUBLIC_URL}");
  });

  it("uses manual fallback if Clipboard API is missing or throws synchronously", async () => {
    expect(await copyAcademyPublicLink()).toBe("manual");
    expect(await copyAcademyPublicLink({ writeText: () => { throw new Error("blocked"); } })).toBe("manual");
  });

  it("invokes native sharing immediately in the gesture stack, before awaiting", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const result = shareAcademyPublicLink(share, "es");
    expect(share).toHaveBeenCalledTimes(1);
    expect(share).toHaveBeenCalledWith(academyNativeShareData("es"));
    expect(await result).toBe("handed-off"); // Never reported as publ
  });

  it("handles unavailable native sharing without attempting publication", async () => {
    expect(await shareAcademyPublicLink(undefined, "en")).toBe("unavailable");
  });

  it("treats cancellation as cancellation, not success or generic failure", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    expect(await shareAcademyPublicLink(share, "en")).toBe("cancelled");
  });

  it.each(["NotAllowedError", "DataError", "InvalidStateError", "TypeError"])("handles %s with an explicit failure state", async name => {
    expect(await shareAcademyPublicLink(() => Promise.reject({ name }), "es")).toBe("failed");
  });

  it("also catches synchronous browser exceptions and non-object errors", async () => {
    expect(await shareAcademyPublicLink(() => { throw new Error("blocked"); }, "en")).toBe("failed");
    expect(await shareAcademyPublicLink(() => Promise.reject(null), "en")).toBe("failed");
  });
});

describe("Academy bilingual resources SSR and accessibility", () => {
  it.each([false, true])("renders current-language file defaults and manifest anchors (Spanish: %s)", isSpanish => {
    const html = render(isSpanish);
    const language = isSpanish ? "es" : "en";
    expect(html).toContain('id="parent-resources"');
    expect(html).toContain(`lang="${isSpanish ? "es-MX" : "en"}"`);
    expect(html).toMatch(new RegExp(`checked="" value="${language}"`));
    expect(html).toContain(`href="/manus-storage/academy-family-${language}.pdf" download=""`);
    expect(html).toContain(`href="/manus-storage/academy-family-${language}.pptx" download=""`);
    expect(html).toContain(isSpanish ? "Descargar PowerPoint" : "Download PowerPoint");
    expect(html).toContain(isSpanish ? "Guía familiar de la milpa" : "Milpa family guide");
    expect(html).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(html).toContain('type="radio"');
    expect(html).toContain('hrefLang="' + language + '"');
    expect(html).toContain("EN · English");
    expect(html).toContain("ES · Español");
  });

  it.each([false, true])("shows all supported link intents and honest email instructions (Spanish: %s)", isSpanish => {
    const html = render(isSpanish);
    for (const label of ["WhatsApp", "Facebook", "LinkedIn", "Pinterest", ">X<"]) expect(html).toContain(label);
    expect(html).toContain(isSpanish ? "abre un borrador de correo" : "opens an email draft");
    expect(html).toContain(isSpanish ? "primero descarga el PDF" : "download the PDF first");
    expect(html).toContain(isSpanish ? "No se publica nada automáticamente" : "Nothing is published automatically");
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).not.toContain("Shared successfully");
    expect(html).not.toContain("Compartido con éxito");
  });

  it("creator-platform controls reveal instructions, never fake upload intents", () => {
    const html = render(false);
    for (const platform of ["Instagram", "YouTube", "TikTok"]) {
      expect(html).toContain(`aria-label="Show sharing instructions for ${platform}"`);
    }
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(3);
    expect(html).not.toMatch(/href="https?:\/\/(?:www\.)?(?:instagram|youtube|tiktok)\.com/);
    expect(source).toContain("original video");
    expect(source).toContain("video original");
    expect(source).toContain("A PDF, PowerPoint, or webpage is not a video upload");
    expect(source).toContain('event.key === "Escape"');
    expect(source).toContain("creatorTriggerRefs.current[previous]?.focus()");
  });

  it("does not fetch files, auto-post, or read the current potentially private location", () => {
    expect(source).not.toMatch(/\bfetch\s*\(|window\.location|document\.URL|location\.href/);
    expect(source).not.toContain("FormData");
    expect(source).not.toContain("window.open(");
    // Downloads and the explicit open fallback are delegated to the reviewed helper module.
    expect(source).toContain("downloadAcademyFile(materials[kind]");
    expect(source).toContain("openAcademyFileFallback(materials[kind])");
    const lib = readFileSync(resolve(process.cwd(), "client/src/lib/academySharing.ts"), "utf8");
    expect(lib).not.toMatch(/window\.location|document\.URL|location\.href/);
    expect(source).toContain('onClick={nativeShare}');
    expect(source).toContain('onClick={copyLink}');
    expect(source).toContain("chosenLanguage ?? pageLanguage");
    expect(source).toContain('onChange={() => setChosenLanguage(language)}');
  });
});

describe("Academy managed-storage downloads", () => {
  it.each(["en", "es"] as const)("derives stable, readable %s filenames", language => {
    expect(academyDownloadFilename("pdf", language)).toBe(`universal-one-ai-academy-family-guide-${language}.pdf`);
    expect(academyDownloadFilename("pptx", language)).toBe(`universal-one-ai-academy-presentation-${language}.pptx`);
  });

  it("saves the fetched bytes instead of navigating away from the page", async () => {
    const blob = new Blob(["%PDF-1.4 test"], { type: "application/pdf" });
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, blob: async () => blob });
    const click = vi.fn();
    const anchor = { href: "", download: "", rel: "", click, remove: vi.fn() };
    const createElement = vi.fn(() => anchor as unknown as HTMLAnchorElement);
    vi.stubGlobal("document", { createElement, body: { appendChild: vi.fn() } });
    const createObjectURL = vi.fn(() => "blob:academy-guide");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });

    const result = await downloadAcademyFile("/manus-storage/academy-family-en.pdf", "guide.pdf", fetchMock as unknown as typeof fetch);

    expect(result).toBe("downloaded");
    expect(fetchMock).toHaveBeenCalledWith("/manus-storage/academy-family-en.pdf", { credentials: "omit" });
    expect(anchor.download).toBe("guide.pdf");
    expect(click).toHaveBeenCalledTimes(1);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
    vi.stubGlobal("React", React);
  });

  it.each([
    ["a failed response", vi.fn().mockResolvedValue({ ok: false, blob: async () => new Blob([]) })],
    ["an empty body", vi.fn().mockResolvedValue({ ok: true, blob: async () => new Blob([]) })],
    ["a network error", vi.fn().mockRejectedValue(new Error("offline"))],
  ])("falls back to an explicit open for %s", async (_label, fetchMock) => {
    const result = await downloadAcademyFile("/manus-storage/academy-family-en.pdf", "guide.pdf", fetchMock as unknown as typeof fetch);
    expect(result).toBe("fallback");
  });

  it("falls back when fetch is unavailable", async () => {
    expect(await downloadAcademyFile("/manus-storage/x.pdf", "x.pdf", undefined)).toBe("fallback");
  });

  it.each([false, true])("offers a save-first control with honest status copy (Spanish: %s)", isSpanish => {
    render(isSpanish); // static markup cannot show React handlers; assert on the reviewed source
    expect(source).toContain('onClick={event => void startDownload(event, "pdf")}');
    expect(source).toContain('onClick={event => void startDownload(event, "pptx")}');
    expect(source).toContain("downloadAcademyFile(materials[kind], academyDownloadFilename(kind, fileLanguage))");
    expect(source).toContain('result === "downloaded" ? "downloaded" : "download-opened"');
    expect(source).toContain("event.preventDefault()");
  });
});
