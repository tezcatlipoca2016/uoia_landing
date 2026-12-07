import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({
  language: "en" as "en" | "es", values: [] as unknown[], index: 0,
  submit: vi.fn(), staffSubmit: vi.fn(), visitSubmit: vi.fn(),
}));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual,
    useState: (initial: unknown) => {
      const index = harness.index++;
      if (!(index in harness.values)) harness.values[index] = typeof initial === "function" ? initial() : initial;
      return [harness.values[index], (next: unknown) => { harness.values[index] = typeof next === "function" ? next(harness.values[index]) : next; }];
    }, useEffect: vi.fn(), useId: () => "fixture-id", useRef: () => ({ current: null }),
  };
});
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: harness.language }) }));
vi.mock("@/lib/nativeStaticCopy", () => ({ useNativeStaticCopy: () => (text: string) => text }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/ParentResourcesCard", () => ({ default: () => null }));
vi.mock("@/components/EnrollmentRequirements", () => ({ default: () => null }));
vi.mock("@/components/VisitExperienceSlideshow", () => ({ default: () => null }));
vi.mock("@/components/ParentStoryQuestions", () => ({ default: () => null }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/lib/trpc", () => ({ trpc: {
  programs: { list: { useQuery: () => ({ data: [
    { id: 101, name: "Mérida program", location: "merida", currency: "MXN", baseTuition: "15000", description: "Fixture program" },
    { id: 102, name: "Denver program", location: "usa_residency", currency: "USD", baseTuition: "1500", description: "Fixture program" },
    { id: 103, name: "Athletic Gap Year", location: "usa_residency", currency: "USD", baseTuition: "1500" },
    { id: 104, name: "Inactive elsewhere", location: "austria", currency: "EUR", baseTuition: "1500" },
  ] }) } },
  admissions: { submit: { useMutation: () => ({ mutate: harness.submit, isPending: false }) }, scheduleVisit: { useMutation: () => ({ mutate: harness.visitSubmit, isPending: false }) } },
  staffApplications: { submit: { useMutation: () => ({ mutate: harness.staffSubmit, isPending: false }) } },
} }));
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  return { motion: new Proxy({}, { get: (_target, tag: string) => ({ initial: _i, animate: _a, transition: _t, whileHover: _h, whileTap: _p, ...props }: Record<string, unknown>) => createElement(tag, props) }) };
});
vi.mock("@/components/ui/select", async () => {
  const { createElement } = await import("react");
  return {
    Select: ({ children }: React.PropsWithChildren) => createElement("div", null, children),
    SelectTrigger: (props: React.HTMLAttributes<HTMLButtonElement>) => createElement("button", { ...props, type: "button", role: "combobox" }),
    SelectValue: ({ placeholder }: { placeholder?: string }) => createElement("span", null, placeholder),
    SelectContent: () => null,
    SelectItem: () => null,
  };
});
vi.mock("@/components/ui/accordion", async () => {
  const { createElement } = await import("react");
  const div = ({ children }: React.PropsWithChildren) => createElement("div", null, children);
  return { Accordion: div, AccordionItem: div, AccordionTrigger: div, AccordionContent: () => null };
});

import Apply from "../client/src/pages/Apply";
import ScheduleVisit from "../client/src/pages/ScheduleVisit";
import { buildTourBookingUrl, consumeTourBookingPrefill } from "../shared/chatTour";

type Element = React.ReactElement<Record<string, any>>;
function elements(tree: React.ReactNode): Element[] {
  if (Array.isArray(tree)) return tree.flatMap(elements);
  if (!React.isValidElement(tree)) return [];
  const el = tree as Element;
  return [el, ...elements(el.props.children)];
}
function render(page = Apply) { harness.index = 0; return page(); }
function find(tree: React.ReactNode, predicate: (el: Element) => boolean) {
  const element = elements(tree).find(predicate);
  expect(element, "expected control in current JSX tree").toBeDefined();
  return element!;
}
function input(tree: React.ReactNode, id: string, value: string) { find(tree, el => el.props.id === id).props.onChange({ target: { value } }); }
function submit(tree: React.ReactNode) { find(tree, el => el.type === "form" || (el.props.onSubmit && el.props.className?.includes("bg-white rounded-3xl"))).props.onSubmit({ preventDefault: vi.fn() }); }
function appSubmit(tree: React.ReactNode) { find(tree, el => el.props.id === "application-form").props.onSubmit({ preventDefault: vi.fn() }); }
function advanceToStudent() {
  let tree = render();
  find(tree, el => el.type === "input" && el.props.type === "checkbox" && !el.props.id).props.onChange({ target: { checked: true } });
  tree = render(); appSubmit(tree); tree = render();
  input(tree, "apply-parentName", "Fixture Parent"); input(tree, "apply-parentEmail", "fixture@example.invalid");
  tree = render(); appSubmit(tree); return render();
}
beforeEach(() => {
  vi.stubGlobal("React", React);
  harness.values = []; harness.index = 0; harness.language = "en";
  harness.submit.mockClear(); harness.staffSubmit.mockClear(); harness.visitSubmit.mockClear();
  consumeTourBookingPrefill();
});

describe("actual application event handlers", () => {
  it("validates plans locally and advances all four stages without API calls until final review acknowledgment", () => {
    let tree = render();
    const continueButton = find(tree, el => el.props.children && Array.isArray(el.props.children) && el.props.children[0] === "Continue");
    expect(continueButton.props.type).toBe("button");
    continueButton.props.onClick(); tree = render();
    expect(renderToStaticMarkup(tree)).toContain("Check these fields before continuing");
    expect(harness.submit).not.toHaveBeenCalled();
    tree = advanceToStudent();
    input(tree, "apply-studentFirstName", "Fixture"); input(tree, "apply-studentLastName", "Student");
    tree = render(); appSubmit(tree); tree = render();
    expect(renderToStaticMarkup(tree)).toContain("Review your answers");
    expect(find(tree, el => Array.isArray(el.props.children) && el.props.children[0] === "Send application to Admissions").props.type).toBe("submit");
    expect(harness.submit).not.toHaveBeenCalled();
    appSubmit(tree); tree = render(); expect(harness.submit).not.toHaveBeenCalled();
    find(tree, el => el.props.id === "apply-acknowledged").props.onChange({ target: { checked: true } });
    tree = render(); appSubmit(tree);
    expect(harness.submit).toHaveBeenCalledTimes(1);
    expect(harness.submit).toHaveBeenCalledWith(expect.objectContaining({ studentFirstName: "Fixture", studentLastName: "Student", parentName: "Fixture Parent", parentEmail: "fixture@example.invalid", preferredLanguage: "en", programId: undefined, isReturning: false, entryPoint: "website" }));
    expect(harness.submit.mock.calls[0][0].message).toContain("family requests help choosing");
  });
  it("retains input and selected values across Back, review edit, and native language changes", () => {
    let tree = advanceToStudent();
    input(tree, "apply-studentFirstName", "Fixture"); input(tree, "apply-studentLastName", "Student");
    tree = render(); appSubmit(tree); tree = render();
    const editParent = find(tree, el => el.props.onClick && renderToStaticMarkup(el).includes("Edit Parent or guardian"));
    editParent.props.onClick(); tree = render();
    expect(find(tree, el => el.props.id === "apply-parentEmail").props.value).toBe("fixture@example.invalid");
    harness.language = "es"; tree = render();
    expect(renderToStaticMarkup(tree)).toContain("Paso 2 de 4");
    expect(find(tree, el => el.props.id === "apply-studentFirstName").props.value).toBe("Fixture");
    expect(find(tree, el => el.props.id === "apply-parentEmail").props.value).toBe("fixture@example.invalid");
    find(tree, el => el.props.onClick && el.props.children === "Atrás").props.onClick();
    tree = render(); expect(renderToStaticMarkup(tree)).toContain("Paso 1 de 4");
    harness.language = "en"; tree = render();
    expect(find(tree, el => el.props.id === "apply-studentLastName").props.value).toBe("Student");
    expect(harness.submit).not.toHaveBeenCalled();
  });
  it("preserves returning-family and multiple-student contracts through the same final API", () => {
    let tree = advanceToStudent(); input(tree, "apply-studentFirstName", "Fixture"); input(tree, "apply-studentLastName", "Student");
    find(tree, el => el.props["aria-controls"] === "apply-returning-fields").props.onClick(); tree = render();
    input(tree, "apply-existingStudentId", "FIXTURE001"); input(tree, "apply-currentTuition", "10000");
    input(tree, "apply-enrollmentYear", "2025");
    find(tree, el => el.props.onClick && renderToStaticMarkup(el).includes("Add Student")).props.onClick(); tree = render();
    const name = find(tree, el => el.props.name === "returning-name"); name.props.onChange({ target: { value: "Fixture Sibling" } }); tree = render();
    find(tree, el => el.props.name === "returning-tuition").props.onChange({ target: { value: "5000" } }); tree = render();
    appSubmit(tree); tree = render();
    find(tree, el => el.props.id === "apply-acknowledged").props.onChange({ target: { checked: true } }); tree = render(); appSubmit(tree);
    const payload = harness.submit.mock.calls[0][0];
    expect(payload).toMatchObject({ isReturning: true, existingStudentId: "FIXTURE001", currentTuition: "10000", nextYearTuition: "10600.00", enrollmentYear: 2025 });
    expect(JSON.parse(payload.returningStudents)).toEqual([{ name: "Fixture Sibling", previousTuition: "5000", nextTuition: "5300.00", currency: "MXN" }]);
    expect(payload.returningDocumentKeys).toBeUndefined();
  });
  it("retains controlled scholarship choices across native language changes and preserves optional scholarship payloads", () => {
    let tree = advanceToStudent();
    input(tree, "apply-studentFirstName", "Fixture"); input(tree, "apply-studentLastName", "Student");
    find(tree, el => el.props["aria-controls"] === "apply-scholarship-fields").props.onClick(); tree = render();
    const budgetSelect = find(tree, el => el.props.onValueChange && elements(el).some(child => child.props.id === "apply-monthlyBudget"));
    budgetSelect.props.onValueChange("3000_5000_mxn");
    tree = render();
    find(tree, el => el.props.onValueChange && elements(el).some(child => child.props.id === "apply-gradesDescription")).props.onValueChange("above_average");
    input(tree, "apply-scholarshipEssay", "Fixture essay"); input(tree, "apply-extracurriculars", "Fixture activities");
    harness.language = "es"; tree = render();
    expect(find(tree, el => el.props.onValueChange && elements(el).some(child => child.props.id === "apply-monthlyBudget")).props.value).toBe("3000_5000_mxn");
    appSubmit(tree); tree = render();
    const html = renderToStaticMarkup(tree);
    expect(html).toContain("MX$3,000 – MX$5,000 / mes"); expect(html).toContain("Superior al promedio"); expect(html).toContain("Fixture essay");
    find(tree, el => el.props.id === "apply-acknowledged").props.onChange({ target: { checked: true } }); tree = render(); appSubmit(tree);
    expect(harness.submit).toHaveBeenCalledWith(expect.objectContaining({ scholarshipRequest: true, monthlyBudget: "3000_5000_mxn", gradesDescription: "above_average", scholarshipEssay: "Fixture essay", extracurriculars: "Fixture activities", preferredLanguage: "es" }));
  });
  it("associates all application text controls and comboboxes with labels or explicit names", () => {
    const html = renderToStaticMarkup(render());
    for (const id of ["apply-parentName", "apply-parentEmail", "apply-parentPhone", "apply-country", "apply-studentFirstName", "apply-studentLastName", "apply-studentAge", "apply-academicInterest", "apply-inquiryType", "apply-message", "apply-referralName"]) {
      expect(html).toContain(`id="${id}"`); expect(html).toContain(`for="${id}"`);
    }
    expect(html).not.toContain("Athletic Gap Year"); expect(html).not.toContain("Inactive elsewhere");
    expect(html).not.toContain("createCheckout"); expect(html).not.toContain("Pay Enrollment Deposit");
  });
  it("keeps staff application mode independent of journey navigation and associated staff labels", () => {
    let tree = render(); find(tree, el => el.type === "button" && el.props.onClick && renderToStaticMarkup(el).includes("Work With Us")).props.onClick(); tree = render();
    const html = renderToStaticMarkup(tree);
    expect(html).toContain('for="apply-staff-fullName"'); expect(html).toContain('for="apply-staff-positionInterest"');
    input(tree, "apply-staff-fullName", "Fixture Staff"); input(tree, "apply-staff-email", "staff@example.invalid");
    find(tree, el => el.props.value === "" && el.props.onValueChange && elements(el).some(child => child.props.id === "apply-staff-positionInterest")).props.onValueChange("STEAM Educator");
    tree = render(); submit(tree);
    expect(harness.staffSubmit).toHaveBeenCalledWith(expect.objectContaining({ fullName: "Fixture Staff", email: "staff@example.invalid", positionInterest: "STEAM Educator" }));
    expect(harness.submit).not.toHaveBeenCalled();
  });
});

describe("actual visit request controls", () => {
  it("consumes transient tour prefill without reading query, history, or browser storage", () => {
    expect(buildTourBookingUrl({ email: "fixture@example.invalid", date: "2026-12-08", time: "10:00" })).toBe("/schedule-visit");
    const tree = render(ScheduleVisit);
    expect(find(tree, el => el.props.id === "visit-email").props.value).toBe("fixture@example.invalid");
    expect(find(tree, el => el.props.id === "visit-preferredDate").props.value).toBe("2026-12-08");
    expect(consumeTourBookingPrefill()).toBeUndefined();
  });
  it("uses labeled date/contact controls, native radio groups, request caveats, timezone and optional apply route", () => {
    let tree = render(ScheduleVisit); let html = renderToStaticMarkup(tree);
    expect(html).toContain("This is a request, not a confirmed appointment.");
    expect(html).toContain("America/Merida (UTC−06:00)"); expect(html).toContain('href="/apply"');
    for (const id of ["visit-parentName", "visit-email", "visit-parentPhone", "visit-studentName", "visit-studentAge", "visit-preferredDate", "visit-questions"]) expect(html).toContain(`for="${id}"`);
    expect(html).toContain('<input type="radio" name="preferredTime"');
    expect(html).toMatch(/<input type="radio"[^>]*name="visitType"/);
    harness.language = "es"; tree = render(ScheduleVisit); html = renderToStaticMarkup(tree);
    expect(html).toContain("Esta es una solicitud, no una cita confirmada.");
    submit(tree); expect(harness.visitSubmit).not.toHaveBeenCalled();
  });
  it("retains visit answers across language changes and sends the unchanged request contract only after validation", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-07T12:00:00Z"));
    let tree = render(ScheduleVisit);
    input(tree, "visit-parentName", "Fixture Parent");
    input(tree, "visit-email", "fixture@example.invalid");
    input(tree, "visit-preferredDate", "2026-12-08");
    input(tree, "visit-questions", "Fixture question");
    tree = render(ScheduleVisit);
    find(tree, el => el.type === "input" && el.props.name === "preferredTime" && el.props.value === "2:00 PM").props.onChange();
    harness.language = "es"; tree = render(ScheduleVisit);
    expect(find(tree, el => el.props.id === "visit-email").props.value).toBe("fixture@example.invalid");
    expect(find(tree, el => el.type === "input" && el.props.name === "preferredTime" && el.props.value === "2:00 PM").props.checked).toBe(true);
    submit(tree);
    expect(harness.visitSubmit).toHaveBeenCalledWith(expect.objectContaining({ parentName: "Fixture Parent", email: "fixture@example.invalid", preferredDate: "2026-12-08", preferredTime: "2:00 PM", preferredLanguage: "es", visitType: "campus_tour", questions: "Fixture question\n\nPreferred contact: email" }));
    vi.useRealTimers();
  });
});
