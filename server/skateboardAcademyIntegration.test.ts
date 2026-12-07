import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { skateboardMedia, skateboardPhotos, skateboardVideoId, skateboardVideoUrl, skateboardInquiryUrl, skateboardVideos } from "../client/src/lib/skateboardAcademy";
const source = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");
describe("Skateboard Academy website integration", () => {
  it("registers the dedicated page and bilingual Programs entry", () => {
    expect(source("client/src/App.tsx")).toContain('<Route path={"/skateboard-academy"} component={SkateboardAcademy} />');
    const nav = source("client/src/components/NavBar.tsx");
    expect(nav.indexOf('href: "/skateboard-academy"')).toBeLessThan(nav.indexOf('label: "Student Life"'));
    expect(nav).toContain('labelEs: "Academia de Skate"');
  });
  it("adds both program cards and a homepage feature without displacing the academic core", () => {
    const home = source("client/src/pages/Home.tsx");
    expect(home).toContain('title: "Skateboard Academy"');
    expect(home).toContain('title: "Academia de Skate"');
    expect(home).not.toContain("Six distinct programs");
    expect(home.indexOf('<SkateboardAcademyFeature')).toBeGreaterThan(home.indexOf('<ParentRecommendationsCarousel'));
    expect(home.indexOf('<SkateboardAcademyFeature')).toBeLessThan(home.indexOf('<WorldschoolCommunityFeature'));
    expect(source("client/src/pages/Athletics.tsx")).toContain('<SkateboardAcademyFeature isSpanish={language === "es"} />');
    const footer = source("client/src/components/Footer.tsx");
    expect(footer).toContain('NAV_LINKS');
    expect(footer).toContain('{groupLinks(group)}');
    expect(source("client/src/components/NavBar.tsx")).toContain('href: "/skateboard-academy"');
  });
  it("keeps selected real photos in managed storage and preserves every original video", () => {
    for (const key of ["hero", "miniRamp", "cones", "rail"] as const) expect(skateboardMedia[key]).toMatch(/^\/manus-storage\/.+\.webp$/);
    expect(skateboardPhotos).toHaveLength(16);
    expect(new Set(skateboardPhotos.map(photo => photo.src)).size).toBe(16);
    for (const photo of skateboardPhotos) {
      expect(photo.src).toMatch(/^\/manus-storage\/skate-session-\d+_[a-f0-9]+\.webp$/);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
      expect(photo.altEn).toBeTruthy();
      expect(photo.altEs).toBeTruthy();
      expect(photo.captionEn + photo.captionEs + photo.src).not.toMatch(/@|WhatsApp|guaranteed|AI-generated|generada con IA/i);
    }
    expect(skateboardVideoId).toBe("tZjhqJp0oDY");
    expect(skateboardVideoUrl).toBe("https://www.youtube.com/shorts/tZjhqJp0oDY");
    expect(skateboardInquiryUrl).toBe("/contact?program=skateboard-academy");
    expect(skateboardVideos.map(video => video.id)).toEqual(["tZjhqJp0oDY", "xNuvW1UCpXc", "LHIqbhsuDtE"]);
    expect(new Set(skateboardVideos.map(video => video.id)).size).toBe(3);
    const page = source("client/src/pages/SkateboardAcademy.tsx");
    expect(page).toContain("setSelectedVideoId(video.id)");
    expect(page).toContain("youtube-nocookie.com/embed/${selectedVideoId}");
  });
  it("prefills public skate session questions and tags the existing contact submission", () => {
    const contact = source("client/src/pages/Contact.tsx");
    expect(contact).toContain('get("program") === "skateboard-academy"');
    expect(contact).toContain('"Skateboard Academy / NIIK Skate"');
    expect(contact).toContain('entryPoint: isSkateboardInquiry ? "skateboard_academy" : licenseInquiry ? "edtech_license" : "contact_page"');
    expect(contact).toContain("do not need to apply for full-time school enrollment");
    expect(contact).toContain("trpc.admissions.submit.useMutation");
  });
});
