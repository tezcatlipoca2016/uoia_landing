import { describe, expect, it } from "vitest";
import { EDTECH_LICENSE_TOOLS, edTechLicenseHref, getEdTechLicenseInquiry, type EdTechToolId } from "../client/src/lib/edTechLicensing";

describe("homeschool learning-software licensing inquiries", () => {
  it.each(Object.keys(EDTECH_LICENSE_TOOLS) as EdTechToolId[])("preserves %s and the requested license term in a contact link", tool => {
    for (const term of ["semester", "annual"] as const) {
      const href = edTechLicenseHref(tool, term);
      expect(href.startsWith("/contact?")).toBe(true);
      const params = new URL(href, "https://example.com").searchParams;
      const result = getEdTechLicenseInquiry(params, false);
      expect(result?.tool).toBe(tool);
      expect(result?.term).toBe(term);
      expect(result?.subject).toContain(EDTECH_LICENSE_TOOLS[tool]);
      expect(result?.message).toContain("before we purchase");
    }
  });
  it("supports general pricing questions and ignores unapproved tools and license terms", () => {
    expect(getEdTechLicenseInquiry(new URLSearchParams("program=skateboard-academy"), false)).toBeNull();
    const result = getEdTechLicenseInquiry(new URLSearchParams("program=edtech-license&tool=unknown&term=lifetime"), false);
    expect(result?.tool).toBeNull();
    expect(result?.term).toBeNull();
    expect(result?.subject).not.toContain("unknown");
    expect(result?.subject).not.toContain("lifetime");
    expect(getEdTechLicenseInquiry(new URLSearchParams("program=edtech-license&tool=constructor"), false)?.tool).toBeNull();
  });
  it("creates native Spanish annual-license prefills without inventing prices or coverage", () => {
    const params = new URL(edTechLicenseHref("amoxcalli", "annual"), "https://example.com").searchParams;
    const result = getEdTechLicenseInquiry(params, true);
    expect(result?.subject).toBe("Licencia anual · Amoxcalli");
    expect(result?.message).toContain("familia homeschool");
    expect(result?.message).toContain("antes de comprar");
    expect(result?.message).not.toMatch(/\$|gratis|free|guarantee/i);
  });
});
