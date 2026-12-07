import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const homeSource = readFileSync(join(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const merchSliderSource = readFileSync(join(process.cwd(), "client/src/components/HomeMerchSlider.tsx"), "utf8");
const microAcademySource = readFileSync(join(process.cwd(), "client/src/components/MicroAcademyPathways.tsx"), "utf8");
const firstWeekProofSource = readFileSync(join(process.cwd(), "client/src/components/FirstWeekLearningProof.tsx"), "utf8");

describe("homepage visual-and-data rhythm", () => {
  it("places verified annual academic evidence immediately after the homepage hero", () => {
    expect(homeSource.indexOf("<ProgramStats />")).toBeGreaterThan(-1);
    expect(homeSource.indexOf("<ProgramStats />")).toBeGreaterThan(homeSource.indexOf('id="homepage-hero-title"'));
    expect(homeSource.indexOf("<ProgramStats />")).toBeLessThan(homeSource.indexOf('<section id="programs"'));
    expect(homeSource.match(/<ProgramStats \/>/g)).toHaveLength(1);
    expect(homeSource.indexOf("<ProgramStats />")).toBeLessThan(homeSource.indexOf("<StudyTravelFeature isSpanish={isSpanish} />"));
    expect(homeSource.indexOf("<ProgramStats />")).toBeLessThan(homeSource.indexOf("<VideoCarousel />"));
  });

  it("places the micro-academy pathways after learning proof and distinguishes locations from Vienna travel experiences", () => {
    expect(homeSource.indexOf("<MicroAcademyPathways isSpanish={isSpanish} />")).toBeGreaterThan(homeSource.indexOf("<ProgramStats />"));
    expect(homeSource.indexOf("<MicroAcademyPathways isSpanish={isSpanish} />")).toBeLessThan(homeSource.indexOf("PHILOSOPHY"));
    expect(microAcademySource).toContain("Mérida, Yucatán, Mexico");
    expect(microAcademySource).not.toMatch(/dallas/i);
    expect(microAcademySource).toContain("Denver, Colorado, USA");
    expect(microAcademySource).toContain("Vienna, Austria");
    expect(microAcademySource).toContain("not presented as an active UOIA campus");
    expect(microAcademySource).toContain("U.S. high-school graduation track");
    expect(microAcademySource).toContain("Homeschool and worldschool");
    expect(microAcademySource).toContain("Sports and international camps");
    expect(microAcademySource).toContain("integral-sports-training_d0ccc1cf.jpg");
    expect(microAcademySource).toContain("student-football_d00eafba.jpg");
    expect(microAcademySource).toContain("faculty-mathematics-visit_76a5b5d9.jpg");
    expect(microAcademySource).toContain('object-contain');
  });

  it("places the de-identified September 2026 evidence board directly after annual results", () => {
    const programStats = homeSource.indexOf("<ProgramStats />");
    const firstWeekProof = homeSource.indexOf("<FirstWeekLearningProof isSpanish={isSpanish} compact />");
    expect(firstWeekProof).toBeGreaterThan(programStats);
    expect(firstWeekProof).toBeLessThan(homeSource.indexOf('<section id="programs"'));
    expect(firstWeekProof).toBeLessThan(homeSource.indexOf("<StudyTravelFeature isSpanish={isSpanish} />"));
    expect(firstWeekProofSource).toContain("SEPTEMBER 2026 · EVIDENCE BOARD");
    expect(firstWeekProofSource).toContain("SEPTIEMBRE 2026 · TABLERO DE EVIDENCIA");
    expect(firstWeekProofSource).toContain('value: "29"');
    expect(firstWeekProofSource).toContain('value: "6,506"');
    expect(firstWeekProofSource).toContain('value: "82.3%"');
    expect(firstWeekProofSource).toContain('value: "77"');
    expect(firstWeekProofSource).toContain("We do not publish names, roster rows, individual grades, or identifiable student results.");
    expect(firstWeekProofSource).toContain("No publicamos nombres, filas de roster, calificaciones individuales ni resultados identificables de estudiantes.");
    expect(firstWeekProofSource).toContain("A place for every monthly report");
    expect(firstWeekProofSource).toContain("Un lugar para cada reporte mensual");
  });

  it("places the daily learning rhythm and program-pathway choices directly after academic evidence", () => {
    const firstWeekProof = homeSource.indexOf("<FirstWeekLearningProof isSpanish={isSpanish} compact />");
    const dayInLife = homeSource.indexOf("DAY IN THE LIFE — Pomodoro schedule preview");
    const programCards = homeSource.indexOf("PROGRAM CARDS");
    const studyTravel = homeSource.indexOf("<StudyTravelFeature isSpanish={isSpanish} />");

    expect(dayInLife).toBeGreaterThan(firstWeekProof);
    expect(programCards).toBeGreaterThan(dayInLife);
    expect(programCards).toBeLessThan(studyTravel);
    expect(homeSource).toContain("La mañana de tu hijo,");
    expect(homeSource).toContain("Encuentra tu");
    expect(homeSource).toContain("Your Child's Morning,");
    expect(homeSource).toContain("Find Your");
  });

  it("alternates the university-tour visual, community merchandise feature, family pathway data, mascot visual, and AI Academy learning data", () => {
    const universityTours = homeSource.indexOf("<UniversityToursCarousel />");
    const merchandise = homeSource.indexOf("<HomeMerchSlider isSpanish={isSpanish} />");
    const pathways = homeSource.indexOf("{/* Campus and flexible learning pathways */}");
    const mascot = homeSource.indexOf("<UOIASeekerFeature isSpanish={isSpanish} />");
    const academy = homeSource.indexOf("{/* ═══════════════════════════════════════════════════════════════════════\n          FEATURED AI ACADEMY");
    const socialMedia = homeSource.indexOf("<SocialMediaHub isSpanish={isSpanish} />");

    expect(universityTours).toBeGreaterThan(homeSource.indexOf("<VideoCarousel />"));
    expect(merchandise).toBeGreaterThan(universityTours);
    expect(pathways).toBeGreaterThan(universityTours);
    expect(pathways).toBeGreaterThan(merchandise);
    expect(mascot).toBeGreaterThan(pathways);
    expect(academy).toBeGreaterThan(mascot);
    expect(socialMedia).toBeGreaterThan(academy);
  });

  it("offers three full-frame merchandise highlights with accessible slider controls and a catalogue path", () => {
    expect(merchSliderSource).toContain("liota-black-shirt_372adec6.jpeg");
    expect(merchSliderSource).toContain("uoia-white-shirt_8ba59fc2.jpeg");
    expect(merchSliderSource).toContain("uoia-black-hat_85ad0907.jpeg");
    expect(merchSliderSource).toContain('aria-roledescription="carousel"');
    expect(merchSliderSource).toContain('href="/merch"');
    expect(merchSliderSource).toContain("Browse the full catalogue");
    expect(merchSliderSource).toContain("Ver catálogo completo");
    expect(merchSliderSource).toContain('className="h-full w-full object-contain');
    expect(merchSliderSource).toContain("scrollBy({ left:");
  });

  it("autoplays every five seconds, pauses for hover and focus, and provides Quick View details", () => {
    expect(merchSliderSource).toContain("window.setInterval(() => scrollProducts(1), 5000)");
    expect(merchSliderSource).toContain("onMouseEnter={() => setIsPaused(true)}");
    expect(merchSliderSource).toContain("onMouseLeave={() => setIsPaused(false)}");
    expect(merchSliderSource).toContain("onFocusCapture={() => setIsPaused(true)}");
    expect(merchSliderSource).toContain("onBlurCapture={resumeOnBlur}");
    expect(merchSliderSource).toContain("Quick View");
    expect(merchSliderSource).toContain("Vista rápida");
    expect(merchSliderSource).toContain("<Dialog open={Boolean(quickViewProduct)}");
    expect(merchSliderSource).toContain('id="quick-view-description"');
    expect(merchSliderSource).toContain("Check availability");
    expect(merchSliderSource).toContain("Consultar disponibilidad");
  });
});
