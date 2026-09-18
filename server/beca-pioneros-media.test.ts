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

  it("keeps the Violeta winner story on the original YouTube thumbnail", () => {
    expect(pageSource).toContain('const VIOLETA_YOUTUBE_THUMBNAIL = "https://i.ytimg.com/vi/tltA8-vKIRA/maxresdefault.jpg"');
    expect(pageSource).toContain("https://www.youtube-nocookie.com/embed/tltA8-vKIRA?autoplay=1&rel=0");
    expect(pageSource).toContain("src={VIOLETA_YOUTUBE_THUMBNAIL}");
    expect(pageSource).not.toContain("WhatsAppImage2026-09-02at3.00.01PM_f7a0669d.jpeg");
    expect(pageSource).toContain("ganadora del ciclo anterior");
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
