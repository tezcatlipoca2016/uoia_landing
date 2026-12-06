import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTableName, SQL } from "drizzle-orm";
import type { TrpcContext } from "./_core/context";
import type { SchoolEmailReply } from "../drizzle/schoolEmailSchema";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  get: vi.fn(),
  attachment: vi.fn(),
  send: vi.fn(),
  getDb: vi.fn(),
  staff: vi.fn(),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = {
      receiving: {
        list: mocks.list,
        get: mocks.get,
        attachments: { get: mocks.attachment },
      },
      send: mocks.send,
    };
  },
}));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./enrollmentService", () => ({ requireEnrollmentStaff: mocks.staff }));
// The real buildHtmlEmail is intentionally used. No fragile existing email mock additions.
import { schoolEmailRouter } from "./schoolEmailRouter";
import {
  approvedSchoolAttachmentUrl,
  definitiveSchoolSendError,
  parseSchoolEmailAddress,
  SCHOOL_REPLY_RETRY_WINDOW_MS,
  schoolMessageMailboxes,
  schoolMessageText,
  schoolReplyFingerprint,
  schoolReplyRecipient,
  schoolReplySubject,
  schoolThreadHeaders,
  safeSchoolThreadHeader,
  validateSchoolReplyReplay,
} from "./schoolEmailService";

const EMAIL_ID = "123e4567-e89b-42d3-a456-426614174000";
const EMAIL_2 = "123e4567-e89b-42d3-a456-426614174001";
const REQUEST_ID = "123e4567-e89b-42d3-a456-426614174002";
const ATTACHMENT_ID = "123e4567-e89b-42d3-a456-426614174003";
const ADMISSIONS = "admissions@universaloneacademy.com";
const CONTACT = "contact@universaloneacademy.com";
const RECIPIENT = "family@example.org";
const replyInput = {
  emailId: EMAIL_ID,
  requestId: REQUEST_ID,
  body: "Thanks for reaching out.",
  confirmRecipient: RECIPIENT,
};
function message(overrides: Record<string, unknown> = {}) {
  return {
    object: "email",
    id: EMAIL_ID,
    to: [ADMISSIONS],
    from: `Parent <${RECIPIENT}>`,
    subject: "Enrollment question",
    created_at: "2026-12-01T12:00:00Z",
    cc: null,
    bcc: null,
    reply_to: null,
    received_for: [],
    text: "Hello",
    html: "<p>Hello</p>",
    message_id: "<original@example.org>",
    headers: { References: "<previous@example.org>" },
    raw: {
      download_url: "https://private.example/raw",
      expires_at: "2026-12-06T00:00:00Z",
    },
    attachments: [
      {
        id: ATTACHMENT_ID,
        filename: "report.pdf",
        size: 12,
        content_type: "application/pdf",
        content_id: null,
        content_disposition: "attachment",
      },
    ],
    ...overrides,
  };
}
function context(origin = "https://universaloneacademy.com") {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: { host: "universaloneacademy.com", origin },
    },
    res: { setHeader: vi.fn() },
  } as unknown as TrpcContext;
}

/** Synthetic adapter: serial transactions + rollback + real Drizzle predicate evaluation. */
function memoryDb() {
  const data: Record<string, any[]> = {
    school_email_replies: [],
    applications: [],
    email_logs: [],
  };
  const locks: string[] = [];
  const predicates: string[] = [];
  let queue = Promise.resolve();
  function evaluate(expr: any, row: any): any {
    if (!(expr instanceof SQL)) return true;
    const chunks: any[] = expr.queryChunks;
    const rendered = chunks
      .map(c => (Array.isArray(c?.value) ? c.value.join("") : "?"))
      .join("")
      .toLowerCase();
    if (rendered.includes(" and "))
      return chunks.filter(c => c instanceof SQL).every(c => evaluate(c, row));
    const column: any = chunks.find(c => c?.name && c?.table);
    const param: any = chunks.find(c => c?.constructor?.name === "Param");
    if (rendered.includes("lower(trim(")) {
      predicates.push(rendered);
      return (
        String(row[column.name] ?? "")
          .trim()
          .toLowerCase() === chunks.find(c => typeof c === "string")
      );
    }
    if (rendered.includes("=")) return row[column.name] === param?.value;
    if (chunks.length === 3 && chunks[1] instanceof SQL)
      return evaluate(chunks[1], row);
    throw Error(`Unsupported SQL ${rendered}`);
  }
  function builder(selection?: Record<string, any>) {
    let table: any,
      condition: any,
      maximum = Infinity,
      order: any;
    const query: any = {
      from(value: any) {
        table = value;
        return query;
      },
      where(value: any) {
        condition = value;
        return query;
      },
      limit(value: number) {
        maximum = value;
        return query;
      },
      orderBy(value: any) {
        order = value;
        return query;
      },
      for() {
        locks.push(getTableName(table));
        return query;
      },
      then(resolve: any, reject: any) {
        try {
          let rows = data[getTableName(table)].filter(row =>
            evaluate(condition, row)
          );
          const column: any =
            order instanceof SQL
              ? order.queryChunks.find((c: any) => c?.name && c?.table)
              : order;
          if (column)
            rows = [...rows].sort((a, b) => a[column.name] - b[column.name]);
          rows = rows
            .slice(0, maximum)
            .map(row =>
              selection
                ? Object.fromEntries(
                    Object.entries(selection).map(([key, col]) => [
                      key,
                      row[col.name],
                    ])
                  )
                : { ...row }
            );
          return Promise.resolve(rows).then(resolve, reject);
        } catch (error) {
          return Promise.reject(error).then(resolve, reject);
        }
      },
    };
    return query;
  }
  const db: any = {
    select: builder,
    insert(table: any) {
      return {
        values(value: any) {
          const name = getTableName(table);
          return {
            onDuplicateKeyUpdate() {
              if (!data[name].some(row => row.requestId === value.requestId))
                data[name].push({ ...value });
              return Promise.resolve([{ affectedRows: 1 }]);
            },
            then(resolve: any, reject: any) {
              data[name].push({ ...value });
              return Promise.resolve([{ affectedRows: 1 }]).then(
                resolve,
                reject
              );
            },
          };
        },
      };
    },
    update(table: any) {
      return {
        set(value: any) {
          return {
            where(condition: any) {
              data[getTableName(table)]
                .filter(row => evaluate(condition, row))
                .forEach(row => Object.assign(row, value));
              return Promise.resolve([{ affectedRows: 1 }]);
            },
          };
        },
      };
    },
    async transaction(work: any) {
      const prior = queue;
      let release!: () => void;
      queue = new Promise<void>(resolve => {
        release = resolve;
      });
      await prior;
      const backup = structuredClone(data);
      try {
        return await work(db);
      } catch (error) {
        Object.assign(data, backup);
        throw error;
      } finally {
        release();
      }
    },
  };
  return { db, data, locks, predicates };
}
let store: ReturnType<typeof memoryDb>;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("RESEND_API_KEY", "synthetic-test-only-not-a-key");
  store = memoryDb();
  mocks.getDb.mockResolvedValue(store.db);
  mocks.staff.mockResolvedValue({ actor: "staff:12" });
  mocks.get.mockResolvedValue({ data: message(), error: null });
  mocks.send.mockResolvedValue({
    data: { id: "provider-accepted-id" },
    error: null,
  });
  mocks.list.mockResolvedValue({
    data: { data: [message()], has_more: false },
    error: null,
  });
  mocks.attachment.mockResolvedValue({
    data: {
      id: ATTACHMENT_ID,
      download_url: "https://cdn.resend.app/files/report?signature=synthetic",
      expires_at: "2026-12-31T12:00:00Z",
    },
    error: null,
  });
});

describe("school inbox scope and content safety", () => {
  it("accepts only exact case-insensitive approved recipients across all recipient fields", () => {
    expect(
      schoolMessageMailboxes({ to: ["Admissions@UniversalOneAcademy.COM"] })
    ).toEqual([ADMISSIONS]);
    expect(schoolMessageMailboxes({ cc: [`School <${CONTACT}>`] })).toEqual([
      CONTACT,
    ]);
    expect(
      schoolMessageMailboxes({ bcc: [ADMISSIONS], received_for: [CONTACT] })
    ).toEqual([ADMISSIONS, CONTACT]);
    for (const address of [
      "other@universaloneacademy.com",
      "admissions@other.example",
      "admissions@universaloneacademy.com.evil.example",
      "admissions+tag@universaloneacademy.com",
    ])
      expect(schoolMessageMailboxes({ to: [address] })).toEqual([]);
    expect(schoolMessageMailboxes({})).toEqual([]);
  });
  it("anchors a single safe mailbox and rejects lists, control characters and injection", () => {
    expect(parseSchoolEmailAddress("Parent Name <Family@Example.ORG>")).toBe(
      RECIPIENT
    );
    expect(parseSchoolEmailAddress(`<${RECIPIENT}>`)).toBe(RECIPIENT);
    for (const bad of [
      "one@example.org,two@example.org",
      "one@example.org;two@example.org",
      "Name <one@example.org> trailing",
      "one@example.org\r\nBcc: evil@example.org",
      "one@example.org\n",
      "a..b@example.org",
      "<a@example.org><b@example.org>",
      "one@example.org (comment)",
      "mailto:one@example.org",
      '"one@example.org"',
      "one@-example.org",
    ])
      expect(parseSchoolEmailAddress(bad)).toBeNull();
  });
  it("derives first independently valid reply_to, then safe from; never splits lists", () => {
    expect(
      schoolReplyRecipient({
        from: RECIPIENT,
        reply_to: ["invalid", "Reply <reply@example.net>", "other@example.net"],
      })
    ).toBe("reply@example.net");
    expect(
      schoolReplyRecipient({
        from: RECIPIENT,
        reply_to: "one@example.org,two@example.org",
      })
    ).toBe(RECIPIENT);
    expect(
      schoolReplyRecipient({ from: "invalid", reply_to: ["invalid"] })
    ).toBeNull();
  });
  it("prefers text; strips script/style, image URLs and anchor hrefs during HTML fallback", () => {
    expect(
      schoolMessageText({ text: "Original text", html: "<b>Different</b>" })
    ).toBe("Original text");
    const text = schoolMessageText({
      html: '<style>secret-style</style><script>secret-script()</script><p>Hello &amp; goodbye</p><a href="javascript:alert(1)">Visible</a><img src="https://private.example/tracker" />',
    });
    expect(text).toContain("Hello & goodbye");
    expect(text).toContain("Visible");
    expect(text).not.toMatch(/secret|javascript|private\.example|<p>/);
    expect(schoolMessageText({ text: "x".repeat(500_001) })).toHaveLength(
      500_000
    );
  });
  it("sanitizes thread headers and caps reply subjects", () => {
    expect(schoolThreadHeaders(message())).toEqual({
      "In-Reply-To": "<original@example.org>",
      References: "<previous@example.org> <original@example.org>",
    });
    expect(
      schoolThreadHeaders({
        message_id: "<id@example.org>\r\nBcc: attacker@example.org",
      })
    ).toEqual({});
    expect(safeSchoolThreadHeader("<x@example.org>\n")).toBeNull();
    expect(safeSchoolThreadHeader("x".repeat(1000))).toBeNull();
    expect(
      schoolThreadHeaders({
        message_id: "<id@example.org>",
        headers: { References: "<safe@example.org>\r\nInjected: x" },
      })
    ).toEqual({
      "In-Reply-To": "<id@example.org>",
      References: "<id@example.org>",
    });
    expect(schoolReplySubject("x".repeat(300))).toHaveLength(256);
    expect(schoolReplySubject("Re: already")).toBe("Re: already");
    expect(schoolReplySubject("Test\r\nBcc: injection")).not.toMatch(/[\r\n]/);
  });
  it("allows HTTPS provider download hosts only, never arbitrary schemes/hosts/credentials", () => {
    for (const good of [
      "https://cdn.resend.app/a",
      "https://downloads.resend.com/a",
      "https://files.resend.app/a",
    ])
      expect(approvedSchoolAttachmentUrl(good)).toBe(good);
    for (const bad of [
      "javascript:alert(1)",
      "http://cdn.resend.app/a",
      "https://resend.com.evil.example/a",
      "https://evilresend.app/a",
      "https://resend.app/a",
      "https://evil.example/a",
      "https://evil@cdn.resend.app/a",
      "https://cdn.resend.app:444/a",
      "https://cdn.resend.app/\nmalicious",
    ])
      expect(approvedSchoolAttachmentUrl(bad)).toBeNull();
  });
});

describe("school inbox API access and scope", () => {
  it("denies every endpoint before upstream access when live staff authorization fails", async () => {
    mocks.staff.mockRejectedValue(new Error("Admissions access required."));
    const ctx = context();
    const caller = schoolEmailRouter.createCaller(ctx);
    for (const call of [
      () => caller.status(),
      () => caller.list(),
      () => caller.get({ id: EMAIL_ID }),
      () => caller.attachment({ emailId: EMAIL_ID, id: ATTACHMENT_ID }),
      () => caller.reply(replyInput),
    ])
      await expect(call()).rejects.toThrow("Admissions access required.");
    expect(mocks.list).not.toHaveBeenCalled();
    expect(mocks.get).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
    expect(ctx.res.setHeader).toHaveBeenCalledWith(
      "Cache-Control",
      "private, no-store"
    );
  });
  it("status reports configuration without calling upstream or claiming DNS/delivery", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    expect(await caller.status()).toEqual({
      configured: true,
      provider: "Resend",
      addresses: [ADMISSIONS, CONTACT],
      storage: "provider",
    });
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await caller.status()).configured).toBe(false);
    expect(mocks.get).not.toHaveBeenCalled();
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it("filters chosen mailbox but retains cursor from the unfiltered page", async () => {
    mocks.list.mockResolvedValue({
      data: {
        data: [
          message(),
          message({ id: EMAIL_2, to: ["unrelated@other.example"] }),
        ],
        has_more: true,
      },
      error: null,
    });
    const caller = schoolEmailRouter.createCaller(context());
    const result = await caller.list({ mailbox: "admissions" });
    expect(result.items.map(item => item.id)).toEqual([EMAIL_ID]);
    expect(result.nextCursor).toBe(EMAIL_2);
    expect(mocks.list).toHaveBeenCalledWith({ limit: 100 });
    expect(
      (await caller.list({ mailbox: "contact", cursor: EMAIL_2 })).items
    ).toEqual([]);
    expect(mocks.list).toHaveBeenLastCalledWith({ limit: 100, after: EMAIL_2 });
  });
  it("re-scopes get, attachment and reply, hiding unrelated messages", async () => {
    mocks.get.mockResolvedValue({
      data: message({ to: ["elsewhere@other.example"] }),
      error: null,
    });
    const caller = schoolEmailRouter.createCaller(context());
    await expect(caller.get({ id: EMAIL_ID })).rejects.toThrow(
      "School message is unavailable"
    );
    await expect(
      caller.attachment({ emailId: EMAIL_ID, id: ATTACHMENT_ID })
    ).rejects.toThrow("School message is unavailable");
    await expect(caller.reply(replyInput)).rejects.toThrow(
      "School message is unavailable"
    );
    expect(mocks.attachment).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
    expect(store.data.school_email_replies).toHaveLength(0);
  });
  it("gets safe plain metadata/body, minimal active application matches, and no raw HTML/headers/URLs", async () => {
    store.data.applications.push(
      {
        id: 1,
        leadId: "UOIA-1",
        parentName: "Parent",
        parentEmail: " FAMILY@EXAMPLE.ORG ",
        studentFirstName: "Ada",
        studentLastName: "Student",
        isDeleted: false,
        isArchived: false,
        adminNotes: "PRIVATE",
      },
      {
        id: 2,
        leadId: "UOIA-2",
        parentName: "Archived",
        parentEmail: RECIPIENT,
        isDeleted: false,
        isArchived: true,
      },
      {
        id: 3,
        leadId: "UOIA-3",
        parentName: "Deleted",
        parentEmail: RECIPIENT,
        isDeleted: true,
        isArchived: false,
      },
      {
        id: 4,
        leadId: "UOIA-4",
        parentName: "Unrelated",
        parentEmail: "someone@example.org",
        isDeleted: false,
        isArchived: false,
      }
    );
    const result = await schoolEmailRouter
      .createCaller(context())
      .get({ id: EMAIL_ID });
    expect(result.matches).toEqual([
      {
        applicationId: 1,
        leadId: "UOIA-1",
        parentName: "Parent",
        studentName: "Ada Student",
      },
    ]);
    expect(result.replyTo).toBe(RECIPIENT);
    expect(result.createdAtMs).toBe(Date.parse("2026-12-01T12:00:00Z"));
    expect(JSON.stringify(result)).not.toMatch(
      /PRIVATE|download_url|expires_at|message_id|<p>|headers|https:\/\/private/
    );
    expect(result.attachments).toEqual([
      {
        id: ATTACHMENT_ID,
        filename: "report.pdf",
        size: 12,
        contentType: "application/pdf",
      },
    ]);
    expect(mocks.get).toHaveBeenCalledWith(EMAIL_ID, { html_format: "cid" });
    expect(
      store.predicates.some(predicate => predicate.includes("lower(trim("))
    ).toBe(true);
  });
  it("checks same origin and attachment membership before returning approved link", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    await expect(
      schoolEmailRouter
        .createCaller(context("https://evil.example"))
        .attachment({ emailId: EMAIL_ID, id: ATTACHMENT_ID })
    ).rejects.toThrow("Same-origin");
    expect(mocks.get).not.toHaveBeenCalled();
    await expect(
      caller.attachment({ emailId: EMAIL_ID, id: EMAIL_2 })
    ).rejects.toThrow("School attachment is unavailable");
    expect(mocks.attachment).not.toHaveBeenCalled();
    expect(
      await caller.attachment({ emailId: EMAIL_ID, id: ATTACHMENT_ID })
    ).toEqual({
      url: "https://cdn.resend.app/files/report?signature=synthetic",
      expiresAt: "2026-12-31T12:00:00Z",
      filename: "report.pdf",
    });
    mocks.attachment.mockResolvedValue({
      data: {
        id: ATTACHMENT_ID,
        download_url: "https://evil.example/attachment",
        expires_at: "2026-12-31T12:00:00Z",
      },
      error: null,
    });
    await expect(
      caller.attachment({ emailId: EMAIL_ID, id: ATTACHMENT_ID })
    ).rejects.toThrow("unsupported attachment download link");
  });
  it("rejects malformed input and still sends no-store headers", async () => {
    const ctx = context();
    await expect(
      schoolEmailRouter.createCaller(ctx).get({ id: "not-a-uuid" })
    ).rejects.toThrow();
    expect(ctx.res.setHeader).toHaveBeenCalledWith(
      "Cache-Control",
      "private, no-store"
    );
    expect(mocks.get).not.toHaveBeenCalled();
  });
});

describe("durable school reply idempotency", () => {
  it("checks same origin and confirmRecipient before reservation/send", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    await expect(
      caller.reply({ ...replyInput, confirmRecipient: "override@example.org" })
    ).rejects.toThrow("confirmed recipient");
    await expect(
      schoolEmailRouter
        .createCaller(context("https://evil.example"))
        .reply(replyInput)
    ).rejects.toThrow("Same-origin");
    expect(store.data.school_email_replies).toHaveLength(0);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("reserves before sending, escapes branded HTML and logs accepted exactly once; accepted replay sends nothing", async () => {
    mocks.send.mockImplementation(async () => {
      expect(store.data.school_email_replies[0].state).toBe("pending");
      expect(store.data.email_logs).toHaveLength(0);
      return { data: { id: "provider-accepted-id" }, error: null };
    });
    const caller = schoolEmailRouter.createCaller(context());
    const input = {
      ...replyInput,
      body: '<script>alert("unsafe")</script>\nThanks & welcome',
    };
    expect(await caller.reply(input)).toEqual({
      state: "accepted",
      messageId: "provider-accepted-id",
    });
    expect(await caller.reply(input)).toEqual({
      state: "accepted",
      messageId: "provider-accepted-id",
    });
    expect(mocks.send).toHaveBeenCalledTimes(1);
    const [payload, options] = mocks.send.mock.calls[0];
    expect(payload).toMatchObject({
      from: `Universal One Academy <${ADMISSIONS}>`,
      to: [RECIPIENT],
      replyTo: ADMISSIONS,
      text: input.body,
      subject: "Re: Enrollment question",
    });
    expect(payload.html).toContain("&lt;script&gt;");
    expect(payload.html).not.toContain("<script>alert");
    expect(payload.html).toContain("Thanks &amp; welcome");
    expect(options).toEqual({ idempotencyKey: `school-reply/${REQUEST_ID}` });
    expect(store.data.email_logs).toHaveLength(1);
    expect(store.data.email_logs[0]).toMatchObject({
      templateName: "School inbox reply",
      sentBy: "staff:12",
      body: input.body,
      status: "sent",
    });
    expect(
      store.locks.filter(name => name === "school_email_replies").length
    ).toBeGreaterThanOrEqual(3);
  });
  it("binds reused requestId to immutable fingerprint and actor", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    await caller.reply(replyInput);
    await expect(
      caller.reply({ ...replyInput, body: "Changed" })
    ).rejects.toThrow("different payload");
    mocks.staff.mockResolvedValue({ actor: "staff:13" });
    await expect(caller.reply(replyInput)).rejects.toThrow(
      "Only the original staff sender"
    );
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(store.data.email_logs).toHaveLength(1);
    expect(
      schoolReplyFingerprint({
        emailId: EMAIL_ID,
        body: "a",
        recipient: RECIPIENT,
        mailbox: ADMISSIONS,
      })
    ).not.toBe(
      schoolReplyFingerprint({
        emailId: EMAIL_ID,
        body: "b",
        recipient: RECIPIENT,
        mailbox: ADMISSIONS,
      })
    );
  });
  it("concurrent identical sends use the same key and atomically produce only one accepted audit", async () => {
    const waiting: Array<(result: any) => void> = [];
    mocks.send.mockImplementation(
      () =>
        new Promise(resolve => {
          waiting.push(resolve);
        })
    );
    const caller = schoolEmailRouter.createCaller(context());
    const first = caller.reply(replyInput);
    const second = caller.reply(replyInput);
    await vi.waitFor(() => expect(waiting).toHaveLength(2));
    waiting.forEach(resolve =>
      resolve({ data: { id: "same-provider-id" }, error: null })
    );
    expect(await Promise.all([first, second])).toEqual([
      { state: "accepted", messageId: "same-provider-id" },
      { state: "accepted", messageId: "same-provider-id" },
    ]);
    expect(store.data.school_email_replies).toHaveLength(1);
    expect(store.data.email_logs).toHaveLength(1);
    expect(mocks.send.mock.calls[0]).toEqual(mocks.send.mock.calls[1]);
  });
  it("definitive provider rejection is failed and failed replay does not send/log again", async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: {
        name: "validation_error",
        statusCode: 422,
        message: "secret provider payload",
      },
    });
    const caller = schoolEmailRouter.createCaller(context());
    const first = await caller.reply(replyInput);
    expect(first.state).toBe("failed");
    expect(first.error).not.toContain("secret");
    expect(await caller.reply(replyInput)).toEqual(first);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(store.data.email_logs).toHaveLength(1);
    expect(store.data.email_logs[0].status).toBe("failed");
  });
  it("transport uncertainty remains pending without accepted/failed logs; retry identical saved payload/key", async () => {
    mocks.send.mockRejectedValueOnce(
      new Error("Network timeout; secret API key")
    );
    const caller = schoolEmailRouter.createCaller(context());
    const first = await caller.reply(replyInput);
    expect(first.state).toBe("pending");
    expect(first.error).not.toContain("secret API");
    expect(store.data.email_logs).toHaveLength(0);
    // Incoming subject/headers can change; retry must use original outbound payload.
    mocks.get.mockResolvedValue({
      data: message({
        subject: "Changed upstream",
        message_id: "<changed@example.org>",
      }),
      error: null,
    });
    expect((await caller.reply(replyInput)).state).toBe("accepted");
    expect(mocks.send.mock.calls[0]).toEqual(mocks.send.mock.calls[1]);
    expect(store.data.email_logs).toHaveLength(1);
  });
  it("unknown/5xx/concurrent errors remain pending, never claim acceptance", async () => {
    for (const error of [
      { name: "application_error", statusCode: null },
      { name: "internal_server_error", statusCode: 500 },
      { name: "concurrent_idempotent_requests", statusCode: 409 },
      { name: "invalid_idempotent_request", statusCode: 409 },
    ] as const)
      expect(definitiveSchoolSendError(error)).toBe(false);
    mocks.send.mockResolvedValue({
      data: null,
      error: {
        name: "concurrent_idempotent_requests",
        statusCode: 409,
        message: "concurrent",
      },
    });
    expect(
      (await schoolEmailRouter.createCaller(context()).reply(replyInput)).state
    ).toBe("pending");
    expect(store.data.email_logs).toHaveLength(0);
  });
  it("rejects expired pending retries without resetting creation time or calling provider", async () => {
    mocks.send.mockRejectedValueOnce(new Error("timeout"));
    const caller = schoolEmailRouter.createCaller(context());
    await caller.reply(replyInput);
    const row = store.data.school_email_replies[0];
    row.createdAtMs = Date.now() - SCHOOL_REPLY_RETRY_WINDOW_MS;
    const savedTime = row.createdAtMs;
    await expect(caller.reply(replyInput)).rejects.toThrow(
      "Staff must review Resend history"
    );
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(store.data.school_email_replies[0].createdAtMs).toBe(savedTime);
    expect(store.data.email_logs).toHaveLength(0);
    expect(() =>
      validateSchoolReplyReplay(
        row as SchoolEmailReply,
        row.fingerprint,
        row.actor,
        savedTime - 1
      )
    ).toThrow("safe 23-hour retry window");
  });
  it("get includes durable safe reply history without private payload/fingerprint", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    await caller.reply(replyInput);
    const result = await caller.get({ id: EMAIL_ID });
    expect(result.replies).toHaveLength(1);
    expect(result.replies[0]).toMatchObject({
      requestId: REQUEST_ID,
      state: "accepted",
      body: replyInput.body,
      recipient: RECIPIENT,
      actor: "staff:12",
      providerMessageId: "provider-accepted-id",
      error: null,
    });
    expect(JSON.stringify(result.replies)).not.toMatch(
      /outboundPayload|fingerprint|<html/
    );
  });
  it("canonicalizes UUID casing so SQL-equivalent IDs retain one provider key", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    await caller.reply({
      ...replyInput,
      emailId: EMAIL_ID.toUpperCase(),
      requestId: REQUEST_ID.toUpperCase(),
    });
    await caller.reply(replyInput);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send.mock.calls[0][1]).toEqual({
      idempotencyKey: `school-reply/${REQUEST_ID}`,
    });
    expect(store.data.school_email_replies[0].requestId).toBe(REQUEST_ID);
  });
  it("only the original live staff sender may retry a pending record", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    mocks.send.mockRejectedValueOnce(new Error("uncertain"));
    await caller.reply(replyInput);
    mocks.staff.mockResolvedValue({ actor: "google-admin:19" });
    await expect(caller.reply(replyInput)).rejects.toThrow(
      "Only the original staff sender"
    );
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(store.data.school_email_replies[0].state).toBe("pending");
  });
  it("audit failure rolls finalization back to pending and safe retry reconciles without duplicate logs", async () => {
    const caller = schoolEmailRouter.createCaller(context());
    const originalInsert = store.db.insert;
    store.db.insert = (table: any) => {
      if (getTableName(table) === "email_logs")
        throw new Error("synthetic confidential DB details");
      return originalInsert(table);
    };
    await expect(caller.reply(replyInput)).rejects.toThrow(
      "The reply result could not be saved"
    );
    expect(store.data.school_email_replies[0].state).toBe("pending");
    expect(store.data.email_logs).toHaveLength(0);
    store.db.insert = originalInsert;
    expect((await caller.reply(replyInput)).state).toBe("accepted");
    expect(store.data.email_logs).toHaveLength(1);
    expect(mocks.send.mock.calls[0]).toEqual(mocks.send.mock.calls[1]);
  });
});
