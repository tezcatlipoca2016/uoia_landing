import React from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  EnrollmentWorkspace,
  enrollmentCanSubmit,
  enrollmentDraftChangeLevel,
  enrollmentDraftToProfile,
  enrollmentFileIssue,
  type EnrollmentProfileDraft,
} from "../client/src/pages/Enrollment";
import {
  EnrollmentReviewContent,
  enrollmentReviewCanRequestChanges,
  enrollmentReviewCanVerify,
} from "../client/src/components/EnrollmentReviewPanel";
import {
  ENROLLMENT_MAX_FILE_BYTES,
  ENROLLMENT_MAX_TOTAL_BYTES,
  getFullEnrollmentRequirements,
  type EnrollmentPacketSummary,
  type EnrollmentProfile,
} from "../shared/fullEnrollment";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());
const profile: EnrollmentProfile = {
  schoolLevel: "maternal",
  externalPsychologicalSupport: false,
  transfersFromOtherSystem: false,
  uadySecondOrThirdYear: false,
};
function packet(
  overrides: Partial<EnrollmentPacketSummary> = {}
): EnrollmentPacketSummary {
  const requirements = getFullEnrollmentRequirements(profile);
  return {
    id: "sample-packet",
    applicationId: 1,
    leadId: "SAMPLE-LEAD",
    studentName: "Sample Student",
    profile,
    status: "draft",
    revision: 1,
    documents: [],
    missingRequirementIds: requirements.map(requirement => requirement.id),
    ready: false,
    submittedAtMs: null,
    reviewNote: null,
    ...overrides,
  };
}
function completePacket(status: EnrollmentPacketSummary["status"] = "draft") {
  return packet({
    status,
    ready: true,
    missingRequirementIds: [],
    documents: getFullEnrollmentRequirements(profile).map(
      (requirement, index) => ({
        id: `document-${index}`,
        requirementId: requirement.id,
        fileName: `${requirement.id}.pdf`,
        mimeType: "application/pdf",
        sizeBytes: 1024,
        uploadedAtMs: 1_700_000_000_000,
      })
    ),
  });
}
const actions = {
  onSaveProfile: async () => {},
  onUpload: async () => {},
  onRemove: async () => {},
  onSubmit: async () => {},
  onRefresh: () => {},
  onLogout: () => {},
};
function renderWorkspace(
  value: EnrollmentPacketSummary,
  isSpanish = false,
  busy = false
) {
  return renderToStaticMarkup(
    React.createElement(EnrollmentWorkspace, {
      packet: value,
      isSpanish,
      busy,
      ...actions,
    })
  );
}
const pageSource = readFileSync(
  new URL("../client/src/pages/Enrollment.tsx", import.meta.url),
  "utf8"
);
const reviewSource = readFileSync(
  new URL(
    "../client/src/components/EnrollmentReviewPanel.tsx",
    import.meta.url
  ),
  "utf8"
);

describe("full enrollment UI safety gates", () => {
  it("never treats unanswered boolean questions as No", () => {
    const unanswered: EnrollmentProfileDraft = {
      schoolLevel: "preparatory",
      externalPsychologicalSupport: undefined,
      transfersFromOtherSystem: undefined,
      uadySecondOrThirdYear: undefined,
    };
    expect(enrollmentDraftToProfile(unanswered)).toBeNull();
    expect(
      enrollmentDraftToProfile({
        ...unanswered,
        externalPsychologicalSupport: false,
      })
    ).toBeNull();
    expect(
      enrollmentDraftToProfile({
        ...unanswered,
        externalPsychologicalSupport: false,
        transfersFromOtherSystem: false,
      })
    ).toBeNull();
    expect(
      enrollmentDraftToProfile({
        ...unanswered,
        externalPsychologicalSupport: false,
        transfersFromOtherSystem: false,
        uadySecondOrThirdYear: false,
      })
    ).toEqual({ ...profile, schoolLevel: "preparatory" });
    expect(
      enrollmentDraftToProfile({
        ...unanswered,
        schoolLevel: "primary",
        externalPsychologicalSupport: false,
      })
    ).toEqual({ ...profile, schoolLevel: "primary" });
  });
  it("clears preparatory-only conditions when level changes, and requires new explicit preparatory answers", () => {
    const draft: EnrollmentProfileDraft = {
      schoolLevel: "preparatory",
      externalPsychologicalSupport: true,
      transfersFromOtherSystem: true,
      uadySecondOrThirdYear: true,
    };
    const primary = enrollmentDraftChangeLevel(draft, "primary");
    expect(primary.transfersFromOtherSystem).toBe(false);
    expect(primary.uadySecondOrThirdYear).toBe(false);
    expect(enrollmentDraftToProfile(primary)).toEqual({
      ...profile,
      schoolLevel: "primary",
      externalPsychologicalSupport: true,
    });
    const preparatoryAgain = enrollmentDraftChangeLevel(primary, "preparatory");
    expect(preparatoryAgain.transfersFromOtherSystem).toBeUndefined();
    expect(preparatoryAgain.uadySecondOrThirdYear).toBeUndefined();
    expect(enrollmentDraftToProfile(preparatoryAgain)).toBeNull();
  });
  it("requires server readiness, unchanged saved profile, both consents, and no active action", () => {
    const ready = completePacket();
    expect(enrollmentCanSubmit(ready, true, false, true, true)).toBe(true);
    expect(enrollmentCanSubmit(ready, false, false, true, true)).toBe(false);
    expect(enrollmentCanSubmit(ready, true, true, true, true)).toBe(false);
    expect(enrollmentCanSubmit(ready, true, false, false, true)).toBe(false);
    expect(enrollmentCanSubmit(ready, true, false, true, false)).toBe(false);
    expect(
      enrollmentCanSubmit({ ...ready, ready: false }, true, false, true, true)
    ).toBe(false);
    expect(
      enrollmentCanSubmit(
        { ...ready, missingRequirementIds: ["curp"] },
        true,
        false,
        true,
        true
      )
    ).toBe(false);
    expect(
      enrollmentCanSubmit({ ...ready, profile: null }, true, false, true, true)
    ).toBe(false);
    for (const status of ["submitted", "verified"] as const)
      expect(
        enrollmentCanSubmit({ ...ready, status }, true, false, true, true)
      ).toBe(false);
    expect(
      enrollmentCanSubmit(
        { ...ready, status: "changes_requested" },
        true,
        false,
        true,
        true
      )
    ).toBe(true);
  });
  it("validates individual size, format, empty files and replacement-aware total size", () => {
    const pdf = { name: "record.pdf", type: "application/pdf", size: 1024 };
    expect(enrollmentFileIssue(pdf, packet(), "curp")).toBeNull();
    expect(enrollmentFileIssue({ ...pdf, size: 0 }, packet(), "curp")).toBe(
      "fileEmpty"
    );
    expect(
      enrollmentFileIssue(
        { ...pdf, size: ENROLLMENT_MAX_FILE_BYTES + 1 },
        packet(),
        "curp"
      )
    ).toBe("fileSize");
    expect(
      enrollmentFileIssue({ ...pdf, name: "record.svg" }, packet(), "curp")
    ).toBe("fileType");
    expect(
      enrollmentFileIssue({ ...pdf, type: "image/png" }, packet(), "curp")
    ).toBe("fileType");
    const full = packet({
      documents: [
        {
          id: "saved",
          requirementId: "curp",
          fileName: "saved.pdf",
          sizeBytes: ENROLLMENT_MAX_TOTAL_BYTES,
          mimeType: "application/pdf",
          uploadedAtMs: 0,
        },
      ],
    });
    expect(enrollmentFileIssue(pdf, full, "birth-certificate")).toBe(
      "totalSize"
    );
    expect(enrollmentFileIssue(pdf, full, "curp")).toBeNull();
  });
  it.each([false, true])(
    "renders saved-manifest slots and native copy (Spanish: %s)",
    isSpanish => {
      const html = renderWorkspace(packet(), isSpanish);
      expect(html).toContain(
        `translate="no" lang="${isSpanish ? "es" : "en"}"`
      );
      expect(html).toContain(
        `0 / ${getFullEnrollmentRequirements(profile).length}`
      );
      expect(html.match(/type="file"/g)?.length).toBe(
        getFullEnrollmentRequirements(profile).length
      );
      expect(html).toContain('accept=".pdf,.jpg,.jpeg,.png"');
      expect(html).not.toContain('multiple=""');
      expect(html.match(/type="checkbox"/g)?.length).toBe(2);
      expect(html).toContain(
        isSpanish
          ? "Enviar expediente de inscripción completo"
          : "Submit complete enrollment file"
      );
      expect(html).toContain(
        isSpanish
          ? "no que su contenido esté verificado"
          : "not that their contents have been verified"
      );
      expect(html).toMatch(
        /<button[^>]*disabled[^>]*>[^<]*(?:Enviar expediente|Submit complete)/
      );
    }
  );
  it("shows no upload slots without a saved profile and does not pre-answer external support", () => {
    const html = renderWorkspace(packet({ profile: null }));
    expect(html).not.toContain('type="file"');
    expect(html).not.toMatch(/type="radio"[^>]*checked/);
    expect(html).toContain("Save the school profile first");
    expect(html.match(/<option/g)?.length).toBe(11);
  });
  it.each(["submitted", "verified"] as const)(
    "makes %s packet read-only and uses only secured download links",
    status => {
      const html = renderWorkspace(completePacket(status));
      expect(html).not.toContain('type="file"');
      expect(html).not.toContain('type="checkbox"');
      expect(html).not.toContain("Submit complete enrollment file");
      expect(html).toContain('href="/api/enrollment/documents/document-0"');
      expect(html).toContain("read-only");
    }
  );
  it("makes requested changes editable with a visible review note", () => {
    const html = renderWorkspace(completePacket("changes_requested"));
    expect(html).toContain('type="file"');
    expect(html).toContain("Submit complete enrollment file");
    const note = renderWorkspace(
      packet({
        status: "changes_requested",
        reviewNote: "Replace the unreadable scan.",
      })
    );
    expect(note).toContain("Replace the unreadable scan.");
  });
  it("cannot verify drafts, incomplete files, requested changes, or already verified files", () => {
    expect(
      enrollmentReviewCanVerify(completePacket("submitted"), true, false)
    ).toBe(true);
    expect(
      enrollmentReviewCanVerify(completePacket("submitted"), false, false)
    ).toBe(false);
    expect(
      enrollmentReviewCanVerify(completePacket("submitted"), true, true)
    ).toBe(false);
    expect(
      enrollmentReviewCanVerify(packet({ status: "submitted" }), true, false)
    ).toBe(false);
    for (const status of ["draft", "changes_requested", "verified"] as const)
      expect(
        enrollmentReviewCanVerify(completePacket(status), true, false)
      ).toBe(false);
    expect(
      enrollmentReviewCanRequestChanges(completePacket("submitted"), false)
    ).toBe(true);
    expect(
      enrollmentReviewCanRequestChanges(completePacket("verified"), false)
    ).toBe(true);
    expect(
      enrollmentReviewCanRequestChanges(completePacket("draft"), false)
    ).toBe(false);
    expect(
      enrollmentReviewCanRequestChanges(
        completePacket("changes_requested"),
        false
      )
    ).toBe(false);
  });
  it.each([false, true])(
    "renders staff status, server files and review confirmation (Spanish: %s)",
    isSpanish => {
      const html = renderToStaticMarkup(
        React.createElement(EnrollmentReviewContent, {
          packet: completePacket("submitted"),
          isSpanish,
        })
      );
      expect(html).toContain(
        isSpanish
          ? "Marcar documentos como verificados"
          : "Mark documents verified"
      );
      expect(html).toContain(
        isSpanish ? "Solicitar cambios" : "Request changes"
      );
      expect(html).toContain('type="checkbox"');
      expect(html).toContain('href="/api/enrollment/documents/document-0"');
      expect(html).toContain("birth-certificate.pdf");
      expect(html).toContain(
        isSpanish ? "no es aceptación" : "is not acceptance"
      );
      expect(html).not.toContain("storageKey");
    }
  );
  it("renders a compact no-packet notice, not misleading zero counts", () => {
    const html = renderToStaticMarkup(
      React.createElement(EnrollmentReviewContent, {
        packet: null,
        isSpanish: false,
      })
    );
    expect(html).toContain("No enrollment file yet");
    expect(html).not.toContain("0 /");
    expect(html).not.toContain("<progress");
  });
  it("keeps lookup and access private and only fetches the dedicated multipart endpoint", () => {
    expect(pageSource.match(/\bfetch\(/g)?.length).toBe(1);
    expect(pageSource).toContain('fetch("/api/enrollment/upload"');
    expect(pageSource).toContain('credentials: "include"');
    expect(pageSource).toContain('body.append("file", file)');
    expect(pageSource).toContain('body.append("requirementId", requirementId)');
    expect(pageSource).toContain('get("leadId")');
    expect(pageSource).not.toMatch(/get\("(?:email|token|code|challengeId)"\)/);
    expect(pageSource).not.toMatch(
      /localStorage\.|sessionStorage\.|document\.cookie|startLogin\(|useAuth\(/
    );
    expect(pageSource).toMatch(/retry:\s*false,\s*staleTime:\s*0/);
    expect(pageSource).toContain("getMine.setData(undefined, null)");
    expect(pageSource).toContain('href="/apply"');
    expect(reviewSource).toContain("enabled: approved && selected");
    expect(reviewSource).not.toContain("storageKey");
  });
});


describe("international protected enrollment UI", () => {
  it("requires country and international identity choice in new browser profiles while retaining legacy drafts", () => {
    expect(enrollmentDraftToProfile({ ...profile, countryOfOrigin: "USA", identityDocument: "" })).toBeNull();
    expect(enrollmentDraftToProfile({ ...profile, countryOfOrigin: "", identityDocument: "passport" })).toBeNull();
    expect(enrollmentDraftToProfile({ ...profile, countryOfOrigin: "Other", identityDocument: "passport" })).toBeNull();
    expect(enrollmentDraftToProfile({ ...profile, countryOfOrigin: "Canada", identityDocument: "permanent-resident-card" })).toEqual({ ...profile, countryOfOrigin: "Canada", identityDocument: "permanent-resident-card" });
    expect(enrollmentDraftToProfile(profile)).toEqual(profile);
  });
  it.each([false, true])("shows saved international slots and native guardian ID guidance (Spanish: %s)", isSpanish => {
    const international: EnrollmentProfile = { ...profile, countryOfOrigin: "USA", identityDocument: "passport" };
    const value = packet({ profile: international, countryOfOrigin: "USA", missingRequirementIds: getFullEnrollmentRequirements(international).map(row => row.id) });
    const html = renderWorkspace(value, isSpanish);
    expect(html).toContain(isSpanish ? "Pasaporte del estudiante" : "Student’s passport");
    expect(html).not.toContain("CURP (copy)");
    expect(html).not.toContain("CURP (copia)");
    expect(html).not.toContain("INE tutores");
    expect(html.match(/type="file"/g)).toHaveLength(getFullEnrollmentRequirements(international).length);
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html).not.toContain("storageKey");
    const review = renderToStaticMarkup(React.createElement(EnrollmentReviewContent, { packet: value, isSpanish }));
    expect(review).toContain("USA");
    expect(review).toContain(isSpanish ? "País de procedencia" : "Country the student");
    expect(review).toContain(isSpanish ? "Pasaporte del estudiante" : "Student’s passport");
  });
  it("prefills application country without silently selecting an identity document", () => {
    const html = renderWorkspace(packet({ profile: null, countryOfOrigin: "Canada" }));
    expect(html).toContain('value="Canada" selected=""');
    expect(html).toContain("Choose one document");
    expect(html).not.toContain('value="passport" selected=""');
    expect(html).not.toContain('type="file"');
  });
});
