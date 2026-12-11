import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/AIAcademy.tsx"), "utf8");
const parentResources = readFileSync(
  resolve(process.cwd(), "client/src/components/AcademyParentResources.tsx"),
  "utf8",
);

describe("AI Academy learning pathways", () => {
  it("presents the focused two-hour morning core with five sessions and four breaks", () => {
    expect(source).toContain('"Morning Block: "');
    expect(source).toContain('"2 Hours of Focus"');
    expect(source).toContain('"AI Core Block"');
    expect(source).toContain('"Math (20 min)"');
    expect(source).toContain('"4 × 5-min breaks"');
    expect(source).toContain('"4 pausas de 5 min"');
    expect(source).toContain("5 × 20-minute sessions + 4 × 5-minute breaks = 2 hours.");
    expect(source).not.toMatch(/3 × 5-min breaks|3 pausas de 5 min|num: "9"|num: "6"/);
  });

  it("preserves three afternoon age pathways and the educator-guided UNI Forex integration", () => {
    for (const label of ["STEAM Workshops", "Elementary — 6-Week Rotation Wheel", "Middle School — Student-Selected Electives", "High School — Student-Selected Electives", "K–5", "6–8", "9–12"]) {
      expect(source).toContain(label);
    }
    expect(source).toContain("<UniForexCourseCard isSpanish={isSpanish} />");
    expect(source).toContain("Confirm your student’s electives, materials and hands-on arrangements with Admissions.");
  });

  it("puts the canonical directory and family resources before the long elective catalogs", () => {
    expect(source).toContain('import { LearningToolsDirectory } from "@/pages/LearningSoftware"');
    expect(source).not.toContain("LicensePlans");
    const directory = source.indexOf("<LearningToolsDirectory isSpanish={isSpanish} />");
    const method = source.indexOf('id="focus-method"');
    const botany = source.indexOf("<AcademyBotanySection isSpanish={isSpanish} />");
    const parents = source.indexOf("<AcademyParentResources isSpanish={isSpanish} />");
    const electives = source.indexOf('id="electives"');
    expect(directory).toBeGreaterThan(0);
    expect(directory).toBeGreaterThan(method);
    expect(botany).toBeGreaterThan(directory);
    expect(parents).toBeGreaterThan(botany);
    expect(electives).toBeGreaterThan(parents);
    expect(source).toContain('href="#parent-resources"');
    expect(parentResources).toContain('id="parent-resources"');
    expect(source).not.toContain('id="parent-resources"');
    expect(source).toContain("Book a parent tour");
    expect(source).toContain("Agenda una visita en familia");
    expect(source).toContain("<ProgramStats compact />");
    expect(source).toContain('href="/academy-data"');
    expect(source).toContain('href="/parent-stories"');
  });

  it("separates the three included school tools from the public directory and school engagement platform", () => {
    expect(source).toContain('href="/student-software"');
    expect(source).toContain("These three tools are included for enrolled Universal One students.");
    expect(source).toMatch(/seven-(?:tool|resource) directory[^"<]*not a list of included entitlements/i);
    expect(source).toContain("A school engagement and recognition tool, separate from included access to Typebridge, StarNet Quest and Amoxcalli.");
    expect(source.indexOf('id="stars-timeback"')).toBeGreaterThan(source.indexOf('id="electives"'));
  });

  it("presents the four-hour online route with honest scope and an illustrative MXN conversion", () => {
    for (const copy of ["Online Learning Pathway", "Apply for Online Enrollment", "4 hours daily · US$199/month", "MX$3,400/", "International Peers", "not a live exchange rate", "hands-on arrangements with Admissions", "Ruta de aprendizaje en línea", "Clases virtuales en vivo", "4 horas diarias · US$199/mes", "no un tipo de cambio en vivo"]) {
      expect(source).toContain(copy);
    }
    expect(source).not.toMatch(/50\+|Every elective, every Pomodoro block|Every class, every elective, and every Pomodoro session is available|Cada optativa y cada bloque Pomodoro están disponibles/);
  });

  it("uses whole-frame campus photos and professional icons without rewriting catalog metadata", () => {
    for (const path of ["uoia_chess_tournament_e0534a1c.jpg", "uoia_botany_garden_def8d4d5.jpg", "uoia_guitar_music_351546ac.jpg"]) expect(source).toContain(path);
    expect(source.match(/<figcaption/g)).toHaveLength(3);
    expect(source).not.toMatch(/object-cover|group-hover:scale|whileHover|\{el\.icon\}|\{elective\.icon\}/);
    expect(source).toContain('icon: "🎨"');
    expect(source).toContain('icon: "🤖"');
  });
});
