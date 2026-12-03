import { describe, expect, it } from "vitest";
import { schoolAccessUnlockMessage } from "../client/src/lib/schoolAccessErrors";

describe("school access error feedback", () => {
  it.each([false, true])(
    "separates invalid codes, connection security and temporary outages (Spanish=%s)",
    isSpanish => {
      const invalid = schoolAccessUnlockMessage(
        { data: { code: "UNAUTHORIZED" } },
        isSpanish
      );
      const security = schoolAccessUnlockMessage(
        { data: { code: "FORBIDDEN" } },
        isSpanish
      );
      const connection = schoolAccessUnlockMessage(
        new Error("network failure with sensitive details"),
        isSpanish
      );
      const unavailable = schoolAccessUnlockMessage(
        { data: { code: "PRECONDITION_FAILED" } },
        isSpanish
      );
      expect(invalid).toContain(isSpanish ? "no reconocido" : "not recognized");
      expect(security).toContain(isSpanish ? "seguridad" : "security");
      expect(connection).toContain(isSpanish ? "conexión" : "connection");
      expect(unavailable).toContain(
        isSpanish ? "no necesitas comprar" : "do not need to buy"
      );
      expect(new Set([invalid, security, connection, unavailable]).size).toBe(
        4
      );
      for (const message of [invalid, security, connection, unavailable])
        expect(message).not.toContain("sensitive details");
    }
  );
  it("keeps rate-limit instructions without echoing the error", () => {
    expect(
      schoolAccessUnlockMessage(
        { data: { code: "TOO_MANY_REQUESTS" }, message: "secret-code-value" },
        false
      )
    ).toContain("15 minutes");
    expect(schoolAccessUnlockMessage(null, false)).not.toContain("null");
    expect(schoolAccessUnlockMessage({ data: null }, false)).toContain(
      "connection"
    );
  });
});
