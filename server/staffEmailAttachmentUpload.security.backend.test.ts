import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTableName, SQL } from "drizzle-orm";
import { SignJWT } from "jose";
import type { Express, Request, Response } from "express";
import { TRPCError } from "@trpc/server";
import { syntheticPdf } from "./uploadAssuranceFixtures";

const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  multer: vi.fn(),
  single: vi.fn(),
  parser: vi.fn(),
  storagePut: vi.fn(),
  fetch: vi.fn(),
  quota: vi.fn(),
  release: vi.fn(),
  scan: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./storage", () => ({ storagePut: mocks.storagePut }));
vi.mock("./uploadQuota", async importOriginal => ({
  ...await importOriginal<typeof import("./uploadQuota")>(),
  reserveUploadQuota: mocks.quota,
}));
vi.mock("./uploadMalwareGate", () => ({ enforceUploadMalwarePolicy: mocks.scan }));
vi.mock("multer", () => {
  mocks.single.mockReturnValue(mocks.parser);
  mocks.multer.mockReturnValue({ single: mocks.single });
  return {
    default: Object.assign(mocks.multer, { memoryStorage: () => ({}) }),
  };
});

import { registerStaffEmailAttachmentUpload } from "./staffEmailAttachmentUpload";
import {
  issueStaffSession,
  type StaffLoginMethod,
  type StaffRole,
} from "./staffSessionSecurity";

type TestAccount = {
  id: number;
  name: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  sessionVersion: number;
  passwordHash: string;
  googleId: string;
};
type UploadRequest = Request & { file?: Express.Multer.File };
let rows: Record<string, TestAccount[]>;
let events: string[];
let select: ReturnType<typeof vi.fn>;
let handler: (req: Request, res: Response) => Promise<void>;
let parserCompletion: Promise<unknown> | undefined;

const tableFor = (method: StaffLoginMethod) =>
  method === "staff" ? "staff_accounts" : "admin_google_accounts";
const accountFor = (method: StaffLoginMethod) => rows[tableFor(method)][0];
function request(cookie = ""): UploadRequest {
  return {
    protocol: "http",
    headers: {
      cookie,
      origin: "https://universaloneacademy.com",
      host: "internal-gateway",
    },
  } as UploadRequest;
}
function response() {
  const res = { setHeader: vi.fn(), status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
}
function syntheticFile(): Express.Multer.File {
  return {
    fieldname: "file",
    originalname: "Synthetic document.pdf",
    mimetype: "application/pdf",
    buffer: Buffer.from(syntheticPdf),
    size: syntheticPdf.length,
  } as Express.Multer.File;
}
async function cookieFor(method: StaffLoginMethod, role: StaffRole = "admin") {
  const account = accountFor(method);
  account.role = role;
  const token = await issueStaffSession(
    account as Parameters<typeof issueStaffSession>[0],
    method
  );
  return `${method === "staff" ? "staff_session" : "staff_token"}=${token}`;
}
// Run the real registered route without opening an HTTP listener. Multer does not
// await its callback, so explicitly await the mocked parser's callback completion.
async function run(req: UploadRequest) {
  parserCompletion = undefined;
  const res = response();
  await handler(req, res as unknown as Response);
  await parserCompletion;
  expect(res.setHeader).toHaveBeenCalledWith(
    "Cache-Control",
    "private, no-store"
  );
  expect(mocks.fetch).not.toHaveBeenCalled();
  return res;
}
function matches(condition: unknown, row: TestAccount): boolean {
  if (!(condition instanceof SQL)) return true;
  const chunks = condition.queryChunks;
  const column = chunks.find((chunk: any) => chunk?.name && chunk?.table) as
    | { name: keyof TestAccount }
    | undefined;
  const parameter = chunks.find(
    (chunk: any) => chunk?.constructor?.name === "Param"
  ) as { value: unknown } | undefined;
  if (column && parameter) return row[column.name] === parameter.value;
  return chunks
    .filter(chunk => chunk instanceof SQL)
    .every(chunk => matches(chunk, row));
}
function parseWith(change?: (req: UploadRequest) => void, error?: Error) {
  mocks.parser.mockImplementation(
    (
      req: UploadRequest,
      _res: Response,
      callback: (error?: Error) => unknown
    ) => {
      events.push("parse");
      req.file = syntheticFile();
      change?.(req);
      parserCompletion = Promise.resolve(callback(error));
    }
  );
}
function expectPreParseDenial(
  res: ReturnType<typeof response>,
  status: number
) {
  expect(res.status).toHaveBeenCalledWith(status);
  expect(mocks.single).not.toHaveBeenCalled();
  expect(mocks.parser).not.toHaveBeenCalled();
  expect(mocks.storagePut).not.toHaveBeenCalled();
  expect(mocks.quota).not.toHaveBeenCalled();
  expect(mocks.scan).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("JWT_SECRET", "synthetic-attachment-upload-regression-secret");
  mocks.fetch.mockImplementation(() => {
    throw new Error("Unexpected network call in isolated regression");
  });
  vi.stubGlobal("fetch", mocks.fetch);
  events = [];
  mocks.quota.mockImplementation(async () => {
    events.push("quota");
    return mocks.release;
  });
  mocks.scan.mockImplementation(async () => {
    events.push("scan");
    return { status: "not_configured" };
  });
  rows = Object.fromEntries(
    (["staff", "google"] as const).map(method => [
      tableFor(method),
      [
        {
          id: 41,
          name: "Synthetic Staff",
          email: `${method}@example.test`,
          role: "admin",
          isActive: true,
          sessionVersion: 0,
          passwordHash: "synthetic-password-hash",
          googleId: "synthetic-google-id",
        },
      ],
    ])
  );
  select = vi.fn(() => ({
    from: (table: Parameters<typeof getTableName>[0]) => ({
      where: (condition: SQL) => ({
        limit: async () => {
          const name = getTableName(table);
          const live = (rows[name] ?? []).filter(row =>
            matches(condition, row)
          );
          events.push(`live-read:${name}`);
          return live;
        },
      }),
    }),
  }));
  mocks.getDb.mockResolvedValue({ select });
  mocks.storagePut.mockImplementation(async (key: string) => {
    events.push("store");
    return { key, url: "https://storage.example.test/not-public" };
  });
  parseWith();
  const post = vi.fn((_path: string, route: typeof handler) => {
    handler = route;
  });
  registerStaffEmailAttachmentUpload({ post } as unknown as Express);
  expect(post).toHaveBeenCalledWith(
    "/api/staff-email-attachment",
    expect.any(Function)
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("staff attachment authorization before multipart buffering", () => {
  it.each([
    ["missing Origin", undefined, undefined],
    ["opaque Origin", "null", undefined],
    ["cross Origin", "https://attacker.example.test", undefined],
    [
      "lookalike Origin",
      "https://universaloneacademy.com.attacker.example.test",
      undefined,
    ],
    ["cross-site fetch", "https://universaloneacademy.com", "cross-site"],
  ])(
    "rejects %s before live account lookup or parsing",
    async (_name, origin, fetchSite) => {
      const req = request(await cookieFor("staff"));
      req.headers.origin = origin;
      if (fetchSite) req.headers["sec-fetch-site"] = fetchSite;
      expectPreParseDenial(await run(req), 403);
      expect(mocks.getDb).not.toHaveBeenCalled();
      expect(events).toEqual([]);
    }
  );

  it.each([
    "",
    "staff_session=forged",
    "staff_token=forged",
    "enrollment_session=not-a-staff-session",
  ])(
    "rejects unauthenticated or unrelated credentials before parsing (%s)",
    async cookie => {
      expectPreParseDenial(await run(request(cookie)), 401);
      expect(mocks.getDb).not.toHaveBeenCalled();
    }
  );

  it("rejects an old stateless role-bearing local JWT before parsing", async () => {
    const legacy = await new SignJWT({
      staffId: 41,
      role: "admin",
      email: "staff@example.test",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(`${process.env.JWT_SECRET}_staff`));
    expectPreParseDenial(await run(request(`staff_session=${legacy}`)), 401);
    expect(mocks.getDb).not.toHaveBeenCalled();
  });

  for (const method of ["staff", "google"] as const) {
    it(`${method}: rejects a fresh teacher session before parsing`, async () => {
      expectPreParseDenial(
        await run(request(await cookieFor(method, "teacher"))),
        403
      );
      expect(select).toHaveBeenCalledOnce();
      expect(events).toEqual([`live-read:${tableFor(method)}`]);
    });

    it.each(["deactivated", "deleted", "revoked", "role changed"])(
      `${method}: rejects a %s live account before parsing`,
      async state => {
        const req = request(await cookieFor(method));
        const account = accountFor(method);
        if (state === "deactivated") account.isActive = false;
        if (state === "deleted") rows[tableFor(method)] = [];
        if (state === "revoked") account.sessionVersion++;
        if (state === "role changed") account.role = "teacher";
        expectPreParseDenial(await run(req), 401);
        expect(select).toHaveBeenCalledOnce();
      }
    );

    it.each(["admin", "admissions"] as const)(
      `${method}: permits a fresh %s only after live reads before parsing, after parsing AND after scanning`,
      async role => {
        const req = request(await cookieFor(method, role));
        let bytes: Buffer | undefined;
        mocks.storagePut.mockImplementationOnce(
          async (key: string, buffer: Buffer, mimeType: string) => {
            events.push("store");
            bytes = Buffer.from(buffer);
            expect(mimeType).toBe("application/pdf");
            return { key, url: "https://storage.example.test/not-public" };
          }
        );
        const res = await run(req);
        expect(events).toEqual([
          `live-read:${tableFor(method)}`,
          "quota",
          "parse",
          `live-read:${tableFor(method)}`,
          "scan",
          `live-read:${tableFor(method)}`,
          "store",
        ]);
        expect(mocks.getDb).toHaveBeenCalledTimes(3);
        expect(select).toHaveBeenCalledTimes(3);
        expect(mocks.quota).toHaveBeenCalledWith(
          req,
          `staff:${method === "staff" ? "staff" : "google-admin"}:41`
        );
        expect(mocks.scan).toHaveBeenCalledWith(req.file!.buffer);
        expect(mocks.release).toHaveBeenCalledOnce();
        expect(mocks.single).toHaveBeenCalledWith("file");
        expect(mocks.parser).toHaveBeenCalledOnce();
        expect(mocks.storagePut).toHaveBeenCalledWith(
          expect.stringMatching(
            /^staff-email-attachments\/[A-Za-z0-9_-]{20}\.pdf$/
          ),
          req.file!.buffer,
          "application/pdf"
        );
        expect(bytes).toEqual(syntheticFile().buffer);
        expect(req.file!.buffer).toEqual(Buffer.alloc(req.file!.buffer.length));
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).toHaveBeenCalledWith({
          key: expect.stringMatching(/^staff-email-attachments\//),
          fileName: "Synthetic document.pdf",
          mimeType: "application/pdf",
          sizeBytes: syntheticPdf.length,
        });
        expect(JSON.stringify(res.json.mock.calls)).not.toContain(
          "https://storage"
        );
      }
    );

    it.each([
      "deactivate",
      "delete",
      "revoke",
      "downgrade",
      "replace credential",
    ])(
      `${method}: rechecks and denies a live-account change during parsing (%s) without storing bytes`,
      async change => {
        const req = request(await cookieFor(method));
        parseWith(() => {
          const account = accountFor(method);
          if (change === "deactivate") account.isActive = false;
          if (change === "delete") rows[tableFor(method)] = [];
          if (change === "revoke") account.sessionVersion++;
          if (change === "downgrade") account.role = "teacher";
          if (change === "replace credential") {
            if (method === "staff")
              account.passwordHash = "synthetic-replaced-hash";
            else account.googleId = "synthetic-replaced-google-id";
          }
        });
        const res = await run(req);
        expect(events).toEqual([
          `live-read:${tableFor(method)}`,
          "quota",
          "parse",
          `live-read:${tableFor(method)}`,
        ]);
        expect(select).toHaveBeenCalledTimes(2);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          error: "Please sign in again.",
        });
        expect(mocks.scan).not.toHaveBeenCalled();
        expect(mocks.release).toHaveBeenCalledOnce();
        expect(mocks.storagePut).not.toHaveBeenCalled();
        expect(req.file!.buffer).toEqual(Buffer.alloc(req.file!.buffer.length));
      }
    );

    it.each(["deactivate", "delete", "revoke", "downgrade", "replace credential"])(
      `${method}: denies a live-account change during scanning (%s) at the final pre-storage check`,
      async change => {
        const req = request(await cookieFor(method));
        mocks.scan.mockImplementationOnce(async (bytes: Buffer) => {
          events.push("scan");
          expect(bytes).toEqual(syntheticPdf);
          const account = accountFor(method);
          if (change === "deactivate") account.isActive = false;
          if (change === "delete") rows[tableFor(method)] = [];
          if (change === "revoke") account.sessionVersion++;
          if (change === "downgrade") account.role = "teacher";
          if (change === "replace credential") {
            if (method === "staff") account.passwordHash = "synthetic-replaced-hash";
            else account.googleId = "synthetic-replaced-google-id";
          }
          return { status: "clean", scanner: "clamav-local" };
        });
        const res = await run(req);
        expect(events).toEqual([
          `live-read:${tableFor(method)}`, "quota", "parse",
          `live-read:${tableFor(method)}`, "scan", `live-read:${tableFor(method)}`,
        ]);
        expect(select).toHaveBeenCalledTimes(3);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(mocks.storagePut).not.toHaveBeenCalled();
        expect(mocks.release).toHaveBeenCalledOnce();
        expect(req.file!.buffer).toEqual(Buffer.alloc(syntheticPdf.length));
      }
    );
  }

  it("fails closed before parsing when the live account database is unavailable", async () => {
    const req = request(await cookieFor("staff"));
    mocks.getDb.mockResolvedValue(null);
    expectPreParseDenial(await run(req), 500);
  });

  it.each(["TOO_MANY_REQUESTS", "INTERNAL_SERVER_ERROR"] as const)(
    "rejects a failed quota reservation before parsing (%s)",
    async code => {
      mocks.quota.mockRejectedValueOnce(new TRPCError({ code }));
      const res = await run(request(await cookieFor("staff")));
      expect(res.status).toHaveBeenCalledWith(code === "TOO_MANY_REQUESTS" ? 429 : 500);
      expect(mocks.parser).not.toHaveBeenCalled();
      expect(mocks.scan).not.toHaveBeenCalled();
      expect(mocks.storagePut).not.toHaveBeenCalled();
    }
  );

  it.each([
    Buffer.from("synthetic test document; not a PDF"),
    Buffer.from("%PDF-1.7"),
  ])("rejects spoofed or prefix-only PDF bytes before scanner/storage", async buffer => {
    parseWith(req => {
      req.file!.buffer = Buffer.from(buffer);
      req.file!.size = buffer.length;
    });
    const req = request(await cookieFor("staff"));
    const res = await run(req);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(mocks.scan).not.toHaveBeenCalled();
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(mocks.release).toHaveBeenCalledOnce();
    expect(req.file!.buffer).toEqual(Buffer.alloc(buffer.length));
  });

  it("uses inspected bytes rather than the parser's claimed file size", async () => {
    parseWith(req => { req.file!.size = 1; });
    const res = await run(request(await cookieFor("staff")));
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ sizeBytes: syntheticPdf.length }));
    expect(mocks.storagePut).toHaveBeenCalledOnce();
  });

  it.each(["BAD_REQUEST", "INTERNAL_SERVER_ERROR"] as const)(
    "does not store bytes when the configured scanner denies or fails (%s)",
    async code => {
      mocks.scan.mockRejectedValueOnce(new TRPCError({ code }));
      const req = request(await cookieFor("staff"));
      const res = await run(req);
      expect(res.status).toHaveBeenCalledWith(code === "BAD_REQUEST" ? 400 : 500);
      expect(select).toHaveBeenCalledTimes(2);
      expect(mocks.storagePut).not.toHaveBeenCalled();
      expect(mocks.release).toHaveBeenCalledOnce();
      expect(req.file!.buffer).toEqual(Buffer.alloc(syntheticPdf.length));
    }
  );

  it("fails closed without storage and clears parsed bytes when the second live read fails", async () => {
    const req = request(await cookieFor("google", "admissions"));
    parseWith(() =>
      mocks.getDb.mockRejectedValue(
        new Error("synthetic internal database detail")
      )
    );
    const res = await run(req);
    expect(mocks.getDb).toHaveBeenCalledTimes(2);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(req.file!.buffer).toEqual(Buffer.alloc(req.file!.buffer.length));
    expect(JSON.stringify(res.json.mock.calls)).not.toContain(
      "internal database detail"
    );
  });

  it("does not store bytes or expose parser details after a multipart limit error", async () => {
    parseWith(undefined, new Error("synthetic parser implementation detail"));
    const res = await run(request(await cookieFor("staff")));
    expect(res.status).toHaveBeenCalledWith(400);
    expect(select).toHaveBeenCalledOnce();
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(JSON.stringify(res.json.mock.calls)).not.toContain(
      "implementation detail"
    );
  });

  it("rechecks authorization even when no file was parsed, then returns 400 without storage", async () => {
    parseWith(req => {
      delete req.file;
    });
    const res = await run(request(await cookieFor("staff")));
    expect(select).toHaveBeenCalledTimes(2);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "No file was provided." });
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });
});
