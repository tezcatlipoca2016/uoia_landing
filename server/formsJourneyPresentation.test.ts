import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EnrollmentPacketSummary } from "../shared/fullEnrollment";

const state = vi.hoisted(() => ({ language: "en" as "en" | "es", lookup: vi.fn() }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: state.language }) }));
vi.mock("@/components/NavBar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/LanguageSwitcher", () => ({ default: () => null }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ cancelQueries: vi.fn(), removeQueries: vi.fn() }) }));
vi.mock("@trpc/react-query", () => ({ getQueryKey: () => [["synthetic-private-family"]] }));
vi.mock("@/lib/trpc", () => ({ trpc: {
  portal: { lookup: { useQuery: state.lookup } }, payment: { listByLead: {} },
  enrollment: { getMine: {}, requestAccess: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) }, verifyAccess: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) }, logout: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) } },
} }));
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  return { motion: { div: ({ initial: _i, animate: _a, ...props }: Record<string, unknown>) => createElement("div", props) } };
});
vi.mock("streamdown", () => ({ Streamdown: () => null }));
import Portal from "../client/src/pages/Portal";
import { EnrollmentWorkspace } from "../client/src/pages/Enrollment";
import { AIChatBox } from "../client/src/components/AIChatBox";

const fixture: EnrollmentPacketSummary = {
  id: "00000000-0000-4000-8000-000000000001", applicationId: 1, leadId: "SYNTHETIC001", studentName: "Synthetic Student",
  profile: null, status: "draft", revision: 1, documents: [], missingRequirementIds: [], ready: false,
  submittedAtMs: null, reviewNote: null,
};
function workspace(status: EnrollmentPacketSummary["status"], isSpanish = false) {
  return renderToStaticMarkup(React.createElement(EnrollmentWorkspace, {
    packet: { ...fixture, status }, isSpanish,
    onSaveProfile: vi.fn(), onUpload: vi.fn(), onRemove: vi.fn(), onSubmit: vi.fn(), onRefresh: vi.fn(), onLogout: vi.fn(),
  }));
}
beforeEach(() => {
  vi.stubGlobal("React", React); state.language = "en";
  state.lookup.mockReturnValue({ data: undefined, isLoading: false, error: null });
});

describe("rendered application status portal entry", () => {
  it.each(["en", "es"] as const)("distinguishes status from verified existing course dashboard in %s", language => {
    state.language = language;
    const html = renderToStaticMarkup(React.createElement(Portal));
    expect(html).toContain('href="/student-dashboard"');
    expect(html).toContain(language === "es" ? "no es el panel de cursos del estudiante" : "it is not the student&#x27;s course dashboard");
    expect(html).toContain('for="portal-lead"'); expect(html).toContain('aria-describedby="portal-lead-help"');
    expect(html).toContain('for="portal-email"'); expect(html).toContain('aria-describedby="portal-email-help"');
    expect(html).toContain(language === "es" ? "código" : "code sent to your inbox");
    expect(state.lookup).toHaveBeenCalledWith({}, expect.objectContaining({ enabled: false, retry: false, gcTime: 0 }));
    expect(html).not.toContain("Synthetic Student");
  });
});

describe("rendered protected enrollment checklist", () => {
  it.each(["draft", "submitted", "changes_requested", "verified"] as const)("shows actionable document state without inventing admission/financial/enrollment facts for %s", status => {
    const html = workspace(status);
    expect(html).toContain("Initial application received");
    expect(html).toContain("Admissions decision");
    expect(html).toContain("Check application status · Admissions");
    expect(html.match(/Not confirmed in this file/g)).toHaveLength(3);
    expect(html).toContain("Ask Admissions before reapplying or replacing documents.");
    expect(html).toContain('href="/portal"');
    if (status === "verified") expect(html).toContain("Documents verified · Admissions");
    else expect(html).not.toContain("Documents verified · Admissions");
  });
  it("localizes checklist and responsibilities natively in Mexican Spanish", () => {
    const html = workspace("changes_requested", true);
    expect(html).toContain("Decisión de admisión"); expect(html).toContain("Cambios solicitados · Familia");
    expect(html).toContain("Sin confirmar en este expediente · Academia");
    expect(html).toContain("Consulta a Admisiones antes de volver a solicitar admisión o reemplazar documentos.");
  });
});

describe("rendered AI chat accessible names", () => {
  it.each(["en", "es"] as const)("associates a stable composer ID and explicit icon-button name in %s", language => {
    state.language = language;
    const html = renderToStaticMarkup(React.createElement(AIChatBox, { messages: [], onSendMessage: vi.fn() }));
    const id = /<textarea[^>]* id="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy(); expect(html).toContain(`for="${id}"`);
    expect(html).toContain(`aria-describedby="${id}-help"`);
    expect(html).toContain(language === "es" ? "Mensaje para el asistente de Admisiones" : "Message to the Admissions assistant");
    expect(html).toContain(`aria-label="${language === "es" ? "Enviar mensaje" : "Send message"}"`);
    expect(html).toContain('name="admissions-chat-message"'); expect(html).toContain('autoComplete="off"');
  });
});
