import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const slideshowSource = readFileSync(resolve(process.cwd(), "client/src/components/CommunitySlideshow.tsx"), "utf8");
const socialSource = readFileSync(resolve(process.cwd(), "client/src/components/SocialMediaHub.tsx"), "utf8");
const mediaHubSource = readFileSync(resolve(process.cwd(), "client/src/pages/MediaHub.tsx"), "utf8");
const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const recentSource = readFileSync(resolve(process.cwd(), "client/src/lib/recentInstagramHighlights.ts"), "utf8");

describe("authentic community slideshow and social media", () => {
  it("uses supplied UOIA community imagery with accessible slideshow controls", () => {
    expect(slideshowSource).toContain("WhatsAppImage2026-06-23at9.05.07PM_b5b5963b.jpeg");
    expect(slideshowSource).toContain("...recentInstagramHighlights");
    expect(recentSource).toContain("DffreMNlwFJ-web_cce70b5d.webp");
    expect(recentSource).toContain("DffPl6-GgDV-web_3fa06497.webp");
    expect(recentSource).toContain("DfckfasGuCG-web_86c5a149.webp");
    expect(slideshowSource).toContain("740343477_1461815379314481_5096174174334504212_n_9a838419.jpg");
    expect(slideshowSource).toContain("740462135_1461814692647883_4355354669969808036_n_a96aba37.jpg");
    expect(slideshowSource).toContain("student-community-moment_5afc1231.jpg");
    expect(slideshowSource).toContain("welcome-back-family_e54aead4.jpg");
    expect(slideshowSource).toContain("welcome-back-student_a382c349.jpg");
    expect(slideshowSource).toContain("mindfulness-mural_ca80e055.jpg");
    expect(slideshowSource).toContain("investigate-experiment-learn_0d7d80b9.jpg");
    expect(slideshowSource).toContain('aria-roledescription="carousel"');
    expect(slideshowSource).toContain("Pause slideshow");
    expect(slideshowSource).toContain("Previous photo");
    expect(slideshowSource).toContain("Next photo");
    expect(slideshowSource).toContain('bg-slate-950 object-contain object-center');
    expect(slideshowSource).toContain('onTouchStart={(event) => setTouchStartX(event.touches[0]?.clientX ?? null)}');
    expect(slideshowSource).toContain('onTouchEnd={(event) => {');
    expect(slideshowSource).toContain('Math.abs(horizontalDistance) >= 48');
    expect(slideshowSource).toContain('horizontalDistance > 0 ? -1 : 1');
    expect(slideshowSource).toContain('onTouchCancel={() => setTouchStartX(null)}');
    expect(slideshowSource).toContain('aria-describedby="community-swipe-instructions"');
    expect(slideshowSource).toContain('Swipe left or right to change photos.');
  });

  it("links families to the official Facebook feed, live recommendations, and official Instagram", () => {
    expect(socialSource).toContain("https://www.facebook.com/universaloneacademy");
    expect(socialSource).toContain("https://www.facebook.com/universaloneacademy/reviews");
    expect(socialSource).toContain("https://www.instagram.com/uone.international.academy/");
    expect(socialSource).toContain("facebook.com/plugins/page.php");
    expect(socialSource).toContain("function InstagramCommunitySlider");
    expect(socialSource).toContain("instagramMoments");
    expect(socialSource).toContain("740343477_1461815379314481_5096174174334504212_n_9a838419.jpg");
    expect(socialSource).toContain("uni1vday_4dbc8069.jpg");
    expect(socialSource).toContain("WhatsAppImage2026-07-16at4.59.47PM_aa048ef9.jpeg");
    expect(socialSource).toContain('className="grid w-full gap-5 sm:grid-cols-2"');
    expect(socialSource).toContain("width=420&height=900");
    expect(socialSource).toContain("w-[420px] max-w-none");
    expect(socialSource).toContain('overflow-y-auto overscroll-contain');
    expect(socialSource).toContain('scrolling="yes"');
    expect(socialSource).toContain('object-contain animate-in fade-in duration-500');
    expect(socialSource).not.toContain("My Kids start understanding");
    expect(homeSource).toContain("<CommunitySlideshow isSpanish={isSpanish} />");
    expect(homeSource).toContain("<SocialMediaHub isSpanish={isSpanish} />");
  });

  it("shows approved on-page Instagram and TikTok visual highlights with official profile links", () => {
    expect(mediaHubSource).toContain("function VisualHighlights");
    expect(mediaHubSource).toContain("SOCIAL_VISUAL_HIGHLIGHTS");
    expect(mediaHubSource).toContain("https://www.tiktok.com/@universaloneacademy");
    expect(mediaHubSource).toContain('platform="Instagram"');
    expect(mediaHubSource).toContain('platform="TikTok"');
    expect(mediaHubSource).toContain('`${platform} visual highlights`');
    expect(mediaHubSource).toMatch(/aria-label=\{isSpanish \?/);
    expect(mediaHubSource).toContain("Visit the official profile for the complete, current feed.");
    expect(mediaHubSource).toContain("Campus community");
    expect(mediaHubSource).toContain("Team spirit");
    expect(mediaHubSource).toContain('className="h-full w-full object-contain');
    expect(mediaHubSource).toContain("View more on ${platform}");
    expect(mediaHubSource).toContain("group-hover:scale-[1.08]");
    expect(mediaHubSource).toContain("hover:-translate-y-1");
    expect(mediaHubSource).toContain("motion-reduce:transition-none");
  });
});
