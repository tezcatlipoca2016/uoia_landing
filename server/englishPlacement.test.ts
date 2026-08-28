import { describe, expect, it } from "vitest";
import { PLACEMENT_TESTS, calculatePlacement } from "../shared/englishPlacement";

describe("UOIA English placement scoring", () => {
  it("awards C2 only when a learner meets the progressive threshold across all CEFR tiers", () => {
    const test = PLACEMENT_TESTS.high;
    const answers = Object.fromEntries(test.questions.map((question) => [question.id, question.answer]));
    expect(calculatePlacement(test, answers).level).toBe("C2");
  });

  it("keeps a learner at the last secured CEFR tier when the next tier is not met", () => {
    const test = PLACEMENT_TESTS.middle;
    const answers = Object.fromEntries(test.questions.filter((question) => question.level === "A1" || question.level === "A2").map((question) => [question.id, question.answer]));
    const result = calculatePlacement(test, answers);
    expect(result.level).toBe("A2");
    expect(result.correct).toBe(6);
  });
});
