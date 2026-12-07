import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { applications, staffApplications } from "../drizzle/schema";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  insert: vi.fn(),
  values: vi.fn(),
  select: vi.fn(),
  notifyOwner: vi.fn(),
  familyEmail: vi.fn(),
  sendEmail: vi.fn(),
  storagePut: vi.fn(),
  storageGet: vi.fn(),
  storageGetSignedUrl: vi.fn(),
  fetch: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./_core/notification", () => ({ notifyOwner: mocks.notifyOwner }));
vi.mock("./admissionsFamilyResources", () => ({
  sendFamilyResourcesEmail: mocks.familyEmail,
}));
vi.mock("./emailService", () => ({
  sendEmail: mocks.sendEmail,
  buildHtmlEmail: vi.fn(),
}));
vi.mock("./storage", () => ({
  storagePut: mocks.storagePut,
  storageGet: mocks.storageGet,
  storageGetSignedUrl: mocks.storageGetSignedUrl,
}));

import { appRouter } from "./routers";

const publicContext = (): TrpcContext =>
  ({
    user: null,
    req: {
      protocol: "https",
      headers: {
        origin: "https://school.example.test",
        host: "school.example.test",
      },
    },
    res: { setHeader: vi.fn(), clearCookie: vi.fn() },
  }) as unknown as TrpcContext;
const admission = {
  studentFirstName: "Synthetic Student",
  studentLastName: "Synthetic Surname",
  parentName: "Synthetic Guardian",
  parentEmail: "family@example.test",
  isReturning: true,
};
const jobApplication = {
  fullName: "Synthetic Applicant",
  email: "applicant@example.test",
  positionInterest: "Admissions",
};
const referenceCases = [
  {
    name: "another application's storage key",
    value: "returning-docs/synthetic-other-family.pdf",
  },
  {
    name: "a managed staff attachment key",
    value: "staff-email-attachments/synthetic-document.pdf",
  },
  {
    name: "an external URL",
    value: "https://attacker.example.test/forged.pdf",
  },
  {
    name: "JSON document metadata",
    value: JSON.stringify([
      { key: "enrollment/synthetic-other-family.pdf", name: "Synthetic.pdf" },
    ]),
  },
  { name: "an empty string", value: "" },
  { name: "null", value: null },
  { name: "an array", value: [] },
  { name: "an object", value: { key: "forged-document.pdf" } },
];

function expectNoSideEffects() {
  expect(mocks.getDb).not.toHaveBeenCalled();
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.values).not.toHaveBeenCalled();
  expect(mocks.select).not.toHaveBeenCalled();
  expect(mocks.notifyOwner).not.toHaveBeenCalled();
  expect(mocks.familyEmail).not.toHaveBeenCalled();
  expect(mocks.sendEmail).not.toHaveBeenCalled();
  expect(mocks.storagePut).not.toHaveBeenCalled();
  expect(mocks.storageGet).not.toHaveBeenCalled();
  expect(mocks.storageGetSignedUrl).not.toHaveBeenCalled();
  expect(mocks.fetch).not.toHaveBeenCalled();
}
async function expectForbiddenInput(
  operation: Promise<unknown>,
  fields: string[]
) {
  const error = await operation.then(
    () => {
      throw new Error(
        "Expected document-reference validation to reject the submission"
      );
    },
    error => error
  );
  expect(error).toMatchObject({
    code: "BAD_REQUEST",
    cause: expect.any(ZodError),
  });
  expect(error.cause.issues).toEqual(
    expect.arrayContaining(
      fields.map(field =>
        expect.objectContaining({
          path: [field],
          code: "invalid_type",
          expected: "never",
        })
      )
    )
  );
  expectNoSideEffects();
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.fetch.mockImplementation(() => {
    throw new Error("Unexpected network call in isolated regression");
  });
  vi.stubGlobal("fetch", mocks.fetch);
  mocks.getDb.mockResolvedValue({ insert: mocks.insert, select: mocks.select });
  mocks.insert.mockReturnValue({ values: mocks.values });
  mocks.values.mockResolvedValue(undefined);
  mocks.notifyOwner.mockResolvedValue(true);
  mocks.familyEmail.mockResolvedValue({
    success: true,
    messageId: "synthetic-message-id",
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("public admissions rejects document references instead of silently saving or stripping them", () => {
  it.each(referenceCases)(
    "rejects returningDocumentKeys containing $name before persistence",
    async ({ value }) => {
      const input = { ...admission, returningDocumentKeys: value };
      // Simulate raw untrusted RPC input despite the compile-time `never` type.
      await expectForbiddenInput(
        appRouter
          .createCaller(publicContext())
          .admissions.submit(input as never),
        ["returningDocumentKeys"]
      );
    }
  );

  it.each([false, true])(
    "still accepts a valid public submission with document references omitted (returning=%s)",
    async isReturning => {
      const result = await appRouter
        .createCaller(publicContext())
        .admissions.submit({ ...admission, isReturning });
      expect(result).toEqual({ success: true, leadId: expect.any(String) });
      expect(mocks.getDb).toHaveBeenCalledOnce();
      expect(mocks.insert).toHaveBeenCalledWith(applications);
      expect(mocks.values).toHaveBeenCalledOnce();
      expect(mocks.values).toHaveBeenCalledWith(
        expect.objectContaining({
          ...admission,
          isReturning,
          returningDocumentKeys: null,
        })
      );
      expect(mocks.select).not.toHaveBeenCalled();
      expect(mocks.notifyOwner).toHaveBeenCalledOnce();
      expect(mocks.familyEmail).toHaveBeenCalledOnce();
      expect(mocks.sendEmail).not.toHaveBeenCalled();
      expect(mocks.fetch).not.toHaveBeenCalled();
    }
  );
});

describe("public staff application rejects forged CV references", () => {
  for (const field of ["cvKey", "cvUrl"] as const) {
    it.each(referenceCases)(
      `rejects ${field} containing $name before persistence`,
      async ({ value }) => {
        await expectForbiddenInput(
          appRouter
            .createCaller(publicContext())
            .staffApplications.submit({
              ...jobApplication,
              [field]: value,
            } as never),
          [field]
        );
      }
    );
  }

  it("rejects both cvKey and cvUrl together rather than accepting either reference", async () => {
    await expectForbiddenInput(
      appRouter.createCaller(publicContext()).staffApplications.submit({
        ...jobApplication,
        cvKey: "staff-email-attachments/synthetic-other-applicant.pdf",
        cvUrl: "https://attacker.example.test/forged-cv.pdf",
      } as never),
      ["cvKey", "cvUrl"]
    );
  });

  it("accepts a valid public job application without CV fields and persists only null references", async () => {
    const result = await appRouter
      .createCaller(publicContext())
      .staffApplications.submit(jobApplication);
    expect(result).toEqual({
      success: true,
      appId: expect.stringMatching(/^STAFF-/),
    });
    expect(mocks.getDb).toHaveBeenCalledOnce();
    expect(mocks.insert).toHaveBeenCalledWith(staffApplications);
    expect(mocks.values).toHaveBeenCalledOnce();
    expect(mocks.values).toHaveBeenCalledWith(
      expect.objectContaining({ ...jobApplication, cvKey: null, cvUrl: null })
    );
    expect(mocks.notifyOwner).toHaveBeenCalledOnce();
    expect(mocks.familyEmail).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(mocks.storageGetSignedUrl).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
