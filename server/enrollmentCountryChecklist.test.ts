import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const harness = vi.hoisted(() => ({ values: [] as unknown[], index: 0 }));
vi.mock("react", async importOriginal => {
  const actual = await importOriginal<typeof import("react")>();
  return {
    ...actual,
    useId: () => "checklist-fixture",
    useState: (initial: unknown) => {
      const index = harness.index++;
      if (!(index in harness.values)) harness.values[index] = initial;
      return [harness.values[index], (next: unknown) => { harness.values[index] = next; }];
    },
  };
});
import EnrollmentRequirements, { type EnrollmentRequirementsProps } from "../client/src/components/EnrollmentRequirements";
import EnrollmentCountrySelect from "../client/src/components/EnrollmentCountrySelect";
import EnrollmentIdentityOptions from "../client/src/components/EnrollmentIdentityOptions";

type Element = React.ReactElement<Record<string, any>>;
function elements(node: React.ReactNode): Element[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!React.isValidElement(node)) return [];
  const element = node as Element;
  return [element, ...elements(element.props.children)];
}
function render(props: EnrollmentRequirementsProps) {
  harness.index = 0;
  return elements(EnrollmentRequirements(props));
}
function country(rows: Element[]) { return rows.find(row => row.type === EnrollmentCountrySelect)!.props; }
function identity(rows: Element[]) { return rows.find(row => row.type === EnrollmentIdentityOptions)!.props; }

beforeEach(() => { harness.values = []; harness.index = 0; vi.stubGlobal("React", React); });

describe("public preparation country state", () => {
  it("seeds a confirmation checklist with the submitted country but permits checklist-only changes", () => {
    const props = { isSpanish: false, country: "United States" };
    let rows = render(props);
    expect(country(rows).value).toBe("United States");
    country(rows).onChange("Canada");
    rows = render(props);
    expect(country(rows).value).toBe("Canada");
    expect(identity(rows).country).toBe("Canada");
    expect(props.country).toBe("United States");
    country(rows).onChange("Mexico");
    expect(country(render(props)).value).toBe("Mexico");
  });

  it("continues to share the parent-controlled country and reset the document choice", () => {
    const onCountryChange = vi.fn();
    let rows = render({ isSpanish: true, country: "Canada", onCountryChange });
    identity(rows).onChange("permanent-resident-card");
    rows = render({ isSpanish: true, country: "Canada", onCountryChange });
    expect(identity(rows).value).toBe("permanent-resident-card");
    country(rows).onChange("United States");
    expect(onCountryChange).toHaveBeenCalledWith("United States");
    rows = render({ isSpanish: true, country: "United States", onCountryChange });
    expect(country(rows).value).toBe("United States");
    expect(identity(rows).value).toBe("passport");
  });
});
