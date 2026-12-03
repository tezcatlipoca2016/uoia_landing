import "dotenv/config";
import { describe, expect, it } from "vitest";
import {
  academyAccessConfigured,
  academyAccessCodesVersion,
  getAcademyAccessCodes,
  matchesAcademyAccessCode,
} from "./academyAccessConfig";

describe("managed school-access configuration", () => {
  it("has five distinct server-side codes and a configured signing key", () => {
    expect(academyAccessConfigured()).toBe(true);
    const codes = getAcademyAccessCodes();
    expect(codes).toHaveLength(5);
    expect(new Set(codes).size).toBe(5);
    expect(codes.every(code => matchesAcademyAccessCode(code))).toBe(true);
    expect(matchesAcademyAccessCode("not-a-school-access-code")).toBe(false);
    expect(academyAccessCodesVersion()).toMatch(/^[a-f0-9]{64}$/);
  });
});
