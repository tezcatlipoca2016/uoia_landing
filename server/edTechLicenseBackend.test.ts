import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import type { TrpcContext } from "./_core/context";
import {
  EDTECH_LICENSE_CATALOG,
  getEdTechLicensePrice,
  getEdTechLicenseQuote,
  validateEdTechLicenseSelection,
  type EdTechLicenseSelection,
} from "../shared/edTechLicenseCatalog";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  retrieve: vi.fn(),
  update: vi.fn(),
  notify: vi.fn(),
  constructor: vi.fn(),
}));
vi.mock("stripe", () => {
  class InvalidRequestError extends Error {
    code = "resource_missing";
  }
  class MockStripe {
    static errors = { StripeInvalidRequestError: InvalidRequestError };
    checkout = {
      sessions: {
        create: mocks.create,
        retrieve: mocks.retrieve,
        update: mocks.update,
      },
    };
    constructor(...args: unknown[]) {
      mocks.constructor(...args);
    }
  }
  return { default: MockStripe };
});
vi.mock("./_core/notification", () => ({ notifyOwner: mocks.notify }));
import {
  edTechLicenseRouter,
  validateEdTechCheckoutOrigin,
} from "./edTechLicenseRouter";
import { handleEdTechLicenseWebhook } from "./edTechLicenseFulfillment";

const prices: Array<
  [
    EdTechLicenseSelection["productId"],
    EdTechLicenseSelection["term"],
    EdTechLicenseSelection["tier"],
    EdTechLicenseSelection["currency"],
    number,
  ]
> = [
  ["typebridge", "semester", "individual", "mxn", 45000],
  ["typebridge", "semester", "family", "mxn", 85000],
  ["typebridge", "annual", "individual", "mxn", 79000],
  ["typebridge", "annual", "family", "mxn", 149000],
  ["typebridge", "semester", "individual", "usd", 2900],
  ["typebridge", "semester", "family", "usd", 4900],
  ["typebridge", "annual", "individual", "usd", 4900],
  ["typebridge", "annual", "family", "usd", 8900],
  ["starnetquest", "semester", "individual", "mxn", 75000],
  ["starnetquest", "semester", "family", "mxn", 139000],
  ["starnetquest", "annual", "individual", "mxn", 129000],
  ["starnetquest", "annual", "family", "mxn", 239000],
  ["starnetquest", "semester", "individual", "usd", 4500],
  ["starnetquest", "semester", "family", "usd", 7900],
  ["starnetquest", "annual", "individual", "usd", 7900],
  ["starnetquest", "annual", "family", "usd", 13900],
  ["amoxcalli", "semester", "individual", "mxn", 65000],
  ["amoxcalli", "semester", "family", "mxn", 99000],
  ["amoxcalli", "annual", "individual", "mxn", 115000],
  ["amoxcalli", "annual", "family", "mxn", 179000],
  ["amoxcalli", "semester", "individual", "usd", 3900],
  ["amoxcalli", "semester", "family", "usd", 5900],
  ["amoxcalli", "annual", "individual", "usd", 6900],
  ["amoxcalli", "annual", "family", "usd", 9900],
  ["bundle", "annual", "family", "mxn", 399000],
  ["bundle", "annual", "family", "usd", 24900],
];
const input = {
  productId: "typebridge",
  term: "semester",
  tier: "individual",
  currency: "mxn",
  origin: "https://universaloneacademy.com",
  language: "en",
} as const;
function caller(user: TrpcContext["user"] = null) {
  return edTechLicenseRouter.createCaller({
    user,
    req: { headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  });
}
function makeSession(
  overrides: Partial<Stripe.Checkout.Session> = {}
): Stripe.Checkout.Session {
  return {
    id: "cs_test_example123",
    object: "checkout.session",
    url: "https://checkout.stripe.com/example",
    payment_status: "paid",
    livemode: true,
    amount_total: 45000,
    currency: "mxn",
    metadata: {
      payment_type: "edtech_license",
      product_id: "typebridge",
      license_term: "semester",
      license_tier: "individual",
      license_currency: "mxn",
      seats: "1",
      duration_months: "5",
      license_status: "pending_payment",
      language: "en",
    },
    customer_details: {
      name: "Private Customer",
      email: "private@example.com",
      phone: "+15555555555",
    },
    customer: "cus_secret",
    payment_intent: "pi_secret",
    client_reference_id: "private-user",
    ...overrides,
  } as Stripe.Checkout.Session;
}
function makeEvent(
  session: Stripe.Checkout.Session,
  type = "checkout.session.completed",
  live = true
): Stripe.Event {
  return {
    id: "evt_example",
    type,
    livemode: live,
    data: { object: session },
  } as Stripe.Event;
}
function stripeMock(): Stripe {
  return {
    checkout: { sessions: { retrieve: mocks.retrieve, update: mocks.update } },
  } as unknown as Stripe;
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_mock_only");
  mocks.create.mockResolvedValue(makeSession());
  mocks.retrieve.mockResolvedValue(makeSession());
  mocks.update.mockResolvedValue(makeSession());
  mocks.notify.mockResolvedValue(true);
});
afterEach(() => vi.unstubAllEnvs());

describe("approved software license catalog", () => {
  it.each(prices)(
    "exact integer price %s %s %s %s",
    (productId, term, tier, currency, amount) => {
      const selection = { productId, term, tier, currency };
      expect(getEdTechLicensePrice(selection)).toBe(amount);
      expect(getEdTechLicensePrice(productId, term, tier, currency)).toBe(
        amount
      );
      expect(Number.isSafeInteger(amount)).toBe(true);
      expect(getEdTechLicenseQuote(selection)).toMatchObject({
        amountMinor: amount,
        seatCount: tier === "family" ? 4 : 1,
        durationMonths: term === "semester" ? 5 : 12,
      });
    }
  );
  it.each([
    ["semester", "individual"],
    ["semester", "family"],
    ["annual", "individual"],
  ] as const)("rejects bundle %s %s", (term, tier) => {
    expect(() =>
      getEdTechLicensePrice({
        productId: "bundle",
        term,
        tier,
        currency: "usd",
      })
    ).toThrow("annual family");
    expect(getEdTechLicensePrice("bundle", term, tier, "usd")).toBeUndefined();
  });
  it.each([
    { productId: "school" },
    { tier: "micro-school" },
    { tier: "5" },
    { term: "monthly" },
    { currency: "eur" },
    { productId: "__proto__" },
  ])("rejects unsupported catalog selections %o", override => {
    expect(() =>
      validateEdTechLicenseSelection({ ...input, ...override })
    ).toThrow("require a quote");
  });
  it("deep-freezes authoritative prices", () => {
    expect(Object.isFrozen(EDTECH_LICENSE_CATALOG)).toBe(true);
    expect(() => {
      (
        EDTECH_LICENSE_CATALOG.typebridge.prices.mxn.semester as {
          individual: number;
        }
      ).individual = 1;
    }).toThrow();
    expect(
      getEdTechLicensePrice("typebridge", "semester", "individual", "mxn")
    ).toBe(45000);
  });
});

describe("software checkout origins", () => {
  it.each([
    "https://universaloneacademy.com",
    "https://www.universaloneacademy.com",
    "https://example.manus.space",
    "https://3000-example.manus.computer",
    "http://localhost:3000",
    "https://localhost:3000",
  ])("accepts trusted origin %s", origin =>
    expect(validateEdTechCheckoutOrigin(origin)).toBe(origin)
  );
  it.each([
    "http://universaloneacademy.com",
    "http://www.universaloneacademy.com",
    "http://preview.manus.space",
    "http://preview.manus.computer",
    "https://evil.com",
    "https://universaloneacademy.com.evil.com",
    "https://evilmanus.space",
    "https://manus.space",
    "https://preview.manus.space.evil.com",
    "https://localhost.evil.com",
    "https://localhost@evil.com",
    "https://evil@universaloneacademy.com",
    "ftp://universaloneacademy.com",
    "javascript:alert(1)",
    "not-a-url",
    "//universaloneacademy.com",
    "https://universaloneacademy.com/redirect",
    "https://universaloneacademy.com/?next=evil",
    "https://universaloneacademy.com/#evil",
  ])("rejects untrusted origin %s", origin =>
    expect(() => validateEdTechCheckoutOrigin(origin)).toThrow()
  );
});

describe("dedicated licensing router", () => {
  it.each(prices)(
    "server-authoritative checkout %s %s %s %s",
    async (productId, term, tier, currency, amount) => {
      expect(
        await caller().createCheckout({
          ...input,
          productId,
          term,
          tier,
          currency,
        })
      ).toEqual({ checkoutUrl: "https://checkout.stripe.com/example" });
      const params = mocks.create.mock.calls[0][0];
      expect(params).toMatchObject({
        mode: "payment",
        payment_method_types: ["card"],
        allow_promotion_codes: true,
        customer_creation: "always",
        locale: "en",
      });
      expect(params.line_items).toHaveLength(1);
      expect(params.line_items[0]).toMatchObject({
        quantity: 1,
        price_data: { currency, unit_amount: amount },
      });
      expect(params.line_items[0].price_data.recurring).toBeUndefined();
      expect(params.metadata).toEqual({
        payment_type: "edtech_license",
        product_id: productId,
        license_term: term,
        license_tier: tier,
        license_currency: currency,
        seats: tier === "family" ? "4" : "1",
        duration_months: term === "semester" ? "5" : "12",
        license_status: "pending_payment",
        language: "en",
      });
      expect(params.success_url).toBe(
        "https://universaloneacademy.com/software-license-confirmation?session_id={CHECKOUT_SESSION_ID}"
      );
      expect(params.cancel_url).toBe(
        "https://universaloneacademy.com/learning-software?checkout=cancelled"
      );
      expect(mocks.constructor).toHaveBeenCalledWith("sk_test_mock_only", {
        apiVersion: "2026-04-22.dahlia",
      });
      expect(mocks.notify).not.toHaveBeenCalled();
      expect(mocks.update).not.toHaveBeenCalled();
    }
  );
  it("prefills authenticated contact and reference metadata without accepting client identity", async () => {
    await caller({
      id: 42,
      openId: "owner-open-id",
      email: "user@example.com",
      name: "Example User",
    } as TrpcContext["user"]).createCheckout({
      ...input,
      tier: "family",
      language: "es",
    });
    expect(mocks.create.mock.calls[0][0]).toMatchObject({
      customer_email: "user@example.com",
      client_reference_id: "42",
      locale: "es",
      metadata: {
        user_id: "42",
        user_open_id: "owner-open-id",
        user_email: "user@example.com",
        user_name: "Example User",
      },
    });
    expect(
      mocks.create.mock.calls[0][0].line_items[0].price_data.product_data
        .description
    ).toContain("mismo hogar");
  });
  it.each([
    { unit_amount: 1 },
    { amount: 1 },
    { priceId: "price_fake" },
    { seats: 100 },
    { customerEmail: "attacker@example.com" },
    { tier: "school" },
    { tier: "micro-school" },
    { productId: "bundle", term: "semester" },
    { productId: "bundle", tier: "individual" },
    { origin: "http://universaloneacademy.com" },
  ])(
    "rejects unauthorized inputs before Stripe creation %o",
    async override => {
      await expect(
        caller().createCheckout({ ...input, ...override } as typeof input)
      ).rejects.toThrow();
      expect(mocks.create).not.toHaveBeenCalled();
    }
  );
  it("returns clear unconfigured errors for both payment APIs", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    await expect(caller().createCheckout(input)).rejects.toMatchObject({
      code: "PRECONDITION_FAILED",
      message: expect.stringContaining("Stripe is not configured"),
    });
    await expect(
      caller().paymentStatus({ sessionId: "cs_test_example123" })
    ).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(mocks.constructor).not.toHaveBeenCalled();
  });
  it.each([
    ["", false, false],
    ["sk_test_mock_only", true, false],
    ["sk_live_mock_only", true, true],
    ["invalid", false, false],
  ])(
    "exposes safe checkoutConfig for %s",
    async (key, configured, liveMode) => {
      vi.stubEnv("STRIPE_SECRET_KEY", key as string);
      expect(await caller().checkoutConfig()).toEqual({ configured, liveMode });
      expect(mocks.constructor).not.toHaveBeenCalled();
    }
  );
  it("rejects a checkout without URL and sanitizes Stripe errors", async () => {
    mocks.create.mockResolvedValueOnce(makeSession({ url: null }));
    await expect(caller().createCheckout(input)).rejects.toThrow(
      "checkout link"
    );
    mocks.create.mockRejectedValueOnce(new Error("Secret sk_live_sensitive"));
    await expect(caller().createCheckout(input)).rejects.toThrow(
      "Unable to create software license checkout"
    );
  });
  it.each(["paid", "unpaid", "no_payment_required"] as const)(
    "returns only minimal status for %s, not an entitlement",
    async payment_status => {
      mocks.retrieve.mockResolvedValue(
        makeSession({
          payment_status,
          livemode: false,
          metadata: {
            ...makeSession().metadata,
            seats: "100",
            duration_months: "999",
            license_status: "active",
            user_email: "private@example.com",
            credentials: "NEVER_EXPOSE",
          },
        })
      );
      expect(
        await caller().paymentStatus({ sessionId: "cs_test_example123" })
      ).toEqual({
        productTitle: "TypeBridge",
        term: "semester",
        tier: "individual",
        seatCount: 1,
        durationMonths: 5,
        currency: "mxn",
        paid: payment_status === "paid",
        liveMode: false,
      });
      expect(mocks.retrieve).toHaveBeenCalledWith("cs_test_example123");
      expect(mocks.update).not.toHaveBeenCalled();
      expect(mocks.notify).not.toHaveBeenCalled();
    }
  );
  it("rejects other payment types without exposing their data", async () => {
    mocks.retrieve.mockResolvedValue(
      makeSession({ metadata: { payment_type: "school" } })
    );
    await expect(
      caller().paymentStatus({ sessionId: "cs_test_example123" })
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
  it("rejects malformed session IDs before retrieval", async () => {
    await expect(
      caller().paymentStatus({ sessionId: "https://evil.com/private" })
    ).rejects.toThrow();
    expect(mocks.retrieve).not.toHaveBeenCalled();
  });
  it("sanitizes status lookup failures", async () => {
    mocks.retrieve.mockRejectedValue(new Error("Secret customer information"));
    await expect(
      caller().paymentStatus({ sessionId: "cs_test_example123" })
    ).rejects.toThrow("Unable to check software license payment");
  });
});

describe("paid licensing manual fulfillment", () => {
  it.each([
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
  ])("notifies owner and awaits manual activation on %s", async type => {
    expect(
      await handleEdTechLicenseWebhook(
        makeEvent(makeSession(), type),
        stripeMock()
      )
    ).toBe(true);
    expect(mocks.notify).toHaveBeenCalledTimes(1);
    expect(mocks.notify.mock.calls[0][0]).toMatchObject({
      title: expect.stringContaining("manual activation"),
    });
    const content = mocks.notify.mock.calls[0][0].content;
    for (const value of [
      "TypeBridge",
      "semester (5 months)",
      "seats: 1",
      "MXN 450.00",
      "cs_test_example123",
      "private@example.com",
      "+15555555555",
      "NOT been activated",
      "does not enroll",
    ])
      expect(content).toContain(value);
    expect(mocks.update).toHaveBeenCalledWith("cs_test_example123", {
      metadata: {
        ...makeSession().metadata,
        license_status: "awaiting_activation",
        fulfillment_notified: "true",
        license_environment: "live",
        fulfillment_notification: "owner_notified",
      },
    });
    expect(mocks.notify.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.update.mock.invocationCallOrder[0]
    );
  });
  it("includes family household coverage and Stripe discounted total, not catalog total", async () => {
    const session = makeSession({
      currency: "usd",
      amount_total: 20000,
      metadata: {
        ...makeSession().metadata,
        product_id: "bundle",
        license_term: "annual",
        license_tier: "family",
        license_currency: "usd",
        seats: "4",
        duration_months: "12",
      },
    });
    mocks.retrieve.mockResolvedValue(session);
    await handleEdTechLicenseWebhook(makeEvent(session), stripeMock());
    expect(mocks.notify.mock.calls[0][0].content).toContain(
      "annual (12 months)"
    );
    expect(mocks.notify.mock.calls[0][0].content).toContain(
      "seats: 4 maximum, same household"
    );
    expect(mocks.notify.mock.calls[0][0].content).toContain("USD 200.00");
  });
  it.each(["unpaid", "no_payment_required"] as const)(
    "handles but never fulfills %s",
    async payment_status => {
      expect(
        await handleEdTechLicenseWebhook(
          makeEvent(makeSession({ payment_status })),
          stripeMock()
        )
      ).toBe(true);
      expect(mocks.retrieve).not.toHaveBeenCalled();
      expect(mocks.notify).not.toHaveBeenCalled();
      expect(mocks.update).not.toHaveBeenCalled();
    }
  );
  it("checks paid status on the freshly retrieved Stripe session", async () => {
    mocks.retrieve.mockResolvedValue(makeSession({ payment_status: "unpaid" }));
    expect(
      await handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
    ).toBe(true);
    expect(mocks.notify).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("does not intercept unrelated payments or event types", async () => {
    expect(
      await handleEdTechLicenseWebhook(
        makeEvent(makeSession({ metadata: { payment_type: "enrollment" } })),
        stripeMock()
      )
    ).toBe(false);
    expect(
      await handleEdTechLicenseWebhook(
        makeEvent(makeSession(), "payment_intent.succeeded"),
        stripeMock()
      )
    ).toBe(false);
    expect(mocks.retrieve).not.toHaveBeenCalled();
  });
  it("isolates expired license sessions from school/payment database fallback", async () => {
    expect(
      await handleEdTechLicenseWebhook(
        makeEvent(makeSession(), "checkout.session.expired"),
        stripeMock()
      )
    ).toBe(true);
    expect(mocks.retrieve).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
  it.each(["event", "snapshot", "retrieved"])(
    "never sends real notifications when %s is test mode",
    async source => {
      const snapshot = makeSession({ livemode: source !== "snapshot" });
      const retrieved = makeSession({ livemode: source !== "retrieved" });
      mocks.retrieve.mockResolvedValue(retrieved);
      expect(
        await handleEdTechLicenseWebhook(
          makeEvent(snapshot, "checkout.session.completed", source !== "event"),
          stripeMock()
        )
      ).toBe(true);
      expect(mocks.notify).not.toHaveBeenCalled();
      expect(mocks.update).toHaveBeenCalledWith(retrieved.id, {
        metadata: {
          ...retrieved.metadata,
          license_status: "awaiting_activation",
          license_environment: "test",
          fulfillment_notified: "false",
          fulfillment_notification: "test_mode_skipped",
        },
      });
    }
  );
  it("throws on failed owner notification without falsely marking fulfillment", async () => {
    mocks.notify.mockResolvedValueOnce(false);
    await expect(
      handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
    ).rejects.toThrow("retry webhook delivery");
    expect(mocks.update).not.toHaveBeenCalled();
    expect(
      await handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
    ).toBe(true);
    expect(mocks.notify).toHaveBeenCalledTimes(2);
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
  it("propagates notification exceptions and Stripe update failure for webhook retries", async () => {
    mocks.notify.mockRejectedValueOnce(new Error("notification unavailable"));
    await expect(
      handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
    ).rejects.toThrow("notification unavailable");
    expect(mocks.update).not.toHaveBeenCalled();
    mocks.update.mockRejectedValueOnce(
      new Error("metadata update unavailable")
    );
    await expect(
      handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
    ).rejects.toThrow("metadata update unavailable");
  });
  it("checks latest Stripe metadata, not stale event metadata, on repeated deliveries", async () => {
    let stored = makeSession();
    mocks.retrieve.mockImplementation(async () => stored);
    mocks.update.mockImplementation(async (_id, params) => {
      stored = { ...stored, metadata: params.metadata };
      return stored;
    });
    const staleEvent = makeEvent(makeSession());
    await handleEdTechLicenseWebhook(staleEvent, stripeMock());
    await handleEdTechLicenseWebhook(staleEvent, stripeMock());
    expect(mocks.notify).toHaveBeenCalledTimes(1);
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
  it("serializes concurrent duplicate deliveries in this process", async () => {
    await Promise.all(
      Array.from({ length: 4 }, () =>
        handleEdTechLicenseWebhook(makeEvent(makeSession()), stripeMock())
      )
    );
    expect(mocks.retrieve).toHaveBeenCalledTimes(1);
    expect(mocks.notify).toHaveBeenCalledTimes(1);
    expect(mocks.update).toHaveBeenCalledTimes(1);
  });
});
