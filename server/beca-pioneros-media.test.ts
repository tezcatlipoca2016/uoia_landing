import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pageSource = readFileSync(
  resolve(import.meta.dirname, "../client/src/pages/BecaPionerosIA.tsx"),
  "utf8",
);

describe("Beca Pioneros campaign media", () => {
  it("uses the supplied VSL as muted, inline autoplay hero media", () => {
    expect(pageSource).toContain('vsl: "/manus-storage/150kfullscholarship_6cb4aab7.mp4"');
    expect(pageSource).toMatch(/<video[\s\S]*?autoPlay[\s\S]*?muted[\s\S]*?playsInline[\s\S]*?loop/);
  });

  it("places a direct scholarship application call to action below the VSL", () => {
    const vslIndex = pageSource.indexOf('src={MEDIA.vsl}');
    const applicationCtaIndex = pageSource.indexOf("Solicitar evaluación ahora");
    expect(vslIndex).toBeGreaterThan(-1);
    expect(applicationCtaIndex).toBeGreaterThan(vslIndex);
    expect(pageSource.slice(vslIndex, applicationCtaIndex + 80)).toContain("onClick={scrollToForm}");
  });

  it("keeps only the slim green admissions bar above the campaign hero", () => {
    const headerStart = pageSource.indexOf("<header");
    const headerEnd = pageSource.indexOf("</header>", headerStart);
    const headerSource = pageSource.slice(headerStart, headerEnd);

    expect(headerSource).toContain("bg-lime-300");
    expect(headerSource).toContain("quedan 12 espacios de evaluación individualizada");
    expect(headerSource).not.toContain("BrandMark");
    expect(headerSource).not.toContain("bg-slate-950/");
    expect(pageSource).toContain("bg-slate-950 pt-16");
  });

  it("keeps the Violeta winner story as a visible original YouTube player", () => {
    expect(pageSource).toContain("https://www.youtube.com/embed/tltA8-vKIRA?rel=0&playsinline=1");
    expect(pageSource).toContain('title="La historia de Violeta, ganadora de la beca"');
    expect(pageSource).toContain('loading="eager"');
    expect(pageSource).not.toContain("VIOLETA_YOUTUBE_THUMBNAIL");
    expect(pageSource).not.toContain("WhatsAppImage2026-09-02at3.00.01PM_f7a0669d.jpeg");
    expect(pageSource).toContain("Historia real · Ganadora anterior");
  });

  it("places Violeta’s winner proof immediately after the hero credibility strip", () => {
    const heroVslIndex = pageSource.indexOf("src={MEDIA.vsl}");
    const violetaStoryIndex = pageSource.indexOf("<VioletaWinnerStory onParticipate={scrollToForm} />");
    const applicationCardIndex = pageSource.indexOf("<ApplicationCard />");

    expect(violetaStoryIndex).toBeGreaterThan(heroVslIndex);
    expect(violetaStoryIndex).toBeLessThan(applicationCardIndex);
  });

  it("visibly identifies Violeta as a verified winner without changing the original player", () => {
    expect(pageSource).toContain("Verified Winner");
    expect(pageSource).toContain("Video de historia real");
    expect(pageSource).toContain("bg-lime-300/15");
    expect(pageSource).toContain("shadow-[0_30px_90px_rgba(190,242,100,.13)]");
  });

  it("uses the supplied authentic campus images in the campaign credibility gallery", () => {
    expect(pageSource).toContain("Un campus donde las ideas se ponen en práctica.");
    expect(pageSource).toContain("WhatsAppImage2026-07-16at4.59.48PM_c3854686.jpeg");
    expect(pageSource).toContain("WhatsAppImage2026-06-22at3.05.29PM_407cc74d.jpeg");
  });

  it("uses the supplied admissions framework without unsupported rankings or guarantees", () => {
    expect(pageSource).toContain("quedan 12 espacios de evaluación individualizada");
    expect(pageSource).toContain("¿Cuál es el mayor desafío de tu estudiante en su escuela actual?");
    expect(pageSource).toContain("Más que una materia.");
    expect(pageSource).toContain("Explora una ruta hacia");
    expect(pageSource).not.toContain("academia #1");
    expect(pageSource).not.toContain("Garantía de 14 Días");
  });
});
