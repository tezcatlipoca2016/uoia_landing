import { describe, expect, it } from "vitest";
import { gapYearGallery } from "@shared/gapYearGallery";

describe("Gap Year student-life gallery", () => {
  it("provides a complete accessible gallery data set", () => {
    expect(gapYearGallery).toHaveLength(6);
    for (const photo of gapYearGallery) {
      expect(photo.src).toMatch(/^\/manus-storage\/uoia_/);
      expect(photo.alt.length).toBeGreaterThan(12);
      expect(photo.caption.length).toBeGreaterThan(2);
      expect(photo.detail.length).toBeGreaterThan(20);
    }
  });
});
