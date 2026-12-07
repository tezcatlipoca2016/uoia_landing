import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import ts from "typescript";

const applyPageSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/Apply.tsx"),
  "utf8"
);

describe("Mérida tuition presentation", () => {
  it("places scholarship information before tuition options", () => {
    const scholarshipIndex = applyPageSource.indexOf("Scholarships & Becas Available");
    const residentialIndex = applyPageSource.indexOf("Residential Program — With Housing");
    const dayStudentIndex = applyPageSource.indexOf("UNI1 Mérida Campus — Day Student");

    expect(scholarshipIndex).toBeGreaterThan(-1);
    expect(residentialIndex).toBeGreaterThan(-1);
    expect(dayStudentIndex).toBeGreaterThan(-1);
    expect(scholarshipIndex).toBeLessThan(residentialIndex);
    expect(scholarshipIndex).toBeLessThan(dayStudentIndex);
  });

  it("uses collapsed accordion panels to reveal the two monthly tuition options", () => {
    expect(applyPageSource).toContain('<Accordion type="single" collapsible');
    expect(applyPageSource).toContain('<AccordionItem value="residential"');
    expect(applyPageSource).toContain('<AccordionItem value="day-student"');
    expect(applyPageSource).toContain("MX$25,000");
    expect(applyPageSource).toContain("MX$15,000");
    expect(applyPageSource).toContain("Tuition + student housing included");
    expect(applyPageSource).toContain("Housing not included");
  });

  it("keeps the route heading above both columns and lets a Mérida tuition choice complete the pathway", () => {
    const pathwayHeaderIndex = applyPageSource.indexOf('<section className="mb-6 flex flex-col gap-3 rounded-2xl');
    const routeGridIndex = applyPageSource.indexOf('<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">');

    expect(pathwayHeaderIndex).toBeGreaterThan(-1);
    expect(routeGridIndex).toBeGreaterThan(-1);
    expect(pathwayHeaderIndex).toBeLessThan(routeGridIndex);
    expect(applyPageSource).toContain('const selectMeridaPathway');
    expect(applyPageSource).toContain('onValueChange={(value) => { if (value) selectMeridaPathway(); }}');
    // Evaluate the actual public-card predicate rather than pinning its spelling.
    const ast = ts.createSourceFile("Apply.tsx", applyPageSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    let predicate: ts.ArrowFunction | undefined;
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "filter" && node.expression.expression.getText(ast) === "programsList" && ts.isArrowFunction(node.arguments[0])) predicate = node.arguments[0];
      ts.forEachChild(node, visit);
    };
    visit(ast);
    expect(predicate).toBeDefined();
    const filter = new Function(`return (${predicate!.getText(ast)})`)() as (program: { location: string; name: string }) => boolean;
    for (const location of ["usa_residency", "online"]) expect(filter({ location, name: "Current program" })).toBe(true);
    for (const location of ["merida", "austria", "japan", "bali", "unknown"]) expect(filter({ location, name: "Other program" })).toBe(false);
    for (const name of ["Athletic Gap Year", "Gap-Year", "GapYear"]) expect(filter({ location: "usa_residency", name })).toBe(false);
  });

  it("makes the MX$15,000 day-student option the visible free-exploration entry point", () => {
    const dayStudentIndex = applyPageSource.indexOf('<AccordionItem value="day-student"');
    const residentialIndex = applyPageSource.indexOf('<AccordionItem value="residential"');

    expect(dayStudentIndex).toBeGreaterThan(-1);
    expect(residentialIndex).toBeGreaterThan(-1);
    expect(dayStudentIndex).toBeGreaterThan(residentialIndex);
    expect(applyPageSource).toContain('Most families start here');
    expect(applyPageSource).toContain('Click here to start exploring free');
    expect(applyPageSource).toContain('No payment or personal information is needed at this step.');
    expect(applyPageSource).toContain('document.getElementById("application-form")?.scrollIntoView');
  });

  it("offers the four-hour Online Academy with transparent USD and MXN monthly pricing", () => {
    expect(applyPageSource).toContain('prog.location === "online"');
    expect(applyPageSource).toContain('4 hours of live learning every day');
    expect(applyPageSource).toContain('US$199');
    expect(applyPageSource).toContain('MX$3,400');
    expect(applyPageSource).toContain('Approximate equivalent; tuition is charged in USD.');
  });
});
