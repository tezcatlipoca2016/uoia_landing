import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import {
  EDTECH_TOOL_IDS,
  EDTECH_LICENSE_TERMS,
  EDTECH_LICENSE_TIERS,
  EDTECH_LICENSE_CURRENCIES,
  getEdTechLicenseQuote,
} from "../shared/edTechLicenseCatalog";

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key)
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message:
        "Software license checkout is unavailable: Stripe is not configured.",
    });
  return new Stripe(key, { apiVersion: "2026-04-22.dahlia" });
}

/** Accept origins only, not URLs with credentials, paths, or redirect query strings. */
export function validateEdTechCheckoutOrigin(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Invalid checkout return origin.",
    });
  }
  const hostname = url.hostname;
  const trusted =
    hostname === "universaloneacademy.com" ||
    hostname === "www.universaloneacademy.com" ||
    hostname.endsWith(".manus.space") ||
    hostname.endsWith(".manus.computer");
  const protocolAllowed =
    (trusted && url.protocol === "https:") ||
    (hostname === "localhost" &&
      (url.protocol === "http:" || url.protocol === "https:"));
  if (
    !protocolAllowed ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Unapproved checkout return origin.",
    });
  }
  return url.origin;
}

const checkoutInput = z
  .object({
    productId: z.enum(EDTECH_TOOL_IDS),
    term: z.enum(EDTECH_LICENSE_TERMS),
    tier: z.enum(EDTECH_LICENSE_TIERS),
    currency: z.enum(EDTECH_LICENSE_CURRENCIES),
    origin: z.string().min(1).max(2048),
    language: z.enum(["en", "es"]),
  })
  .strict();

function licenseQuote(input: Parameters<typeof getEdTechLicenseQuote>[0]) {
  try {
    return getEdTechLicenseQuote(input);
  } catch (error) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message:
        error instanceof Error
          ? error.message
          : "Invalid software license selection.",
    });
  }
}

export const edTechLicenseRouter = router({
  checkoutConfig: publicProcedure.query(() => {
    const key = process.env.STRIPE_SECRET_KEY || "";
    return {
      configured: key.startsWith("sk_test_") || key.startsWith("sk_live_"),
      liveMode: key.startsWith("sk_live_"),
    };
  }),

  createCheckout: publicProcedure
    .input(checkoutInput)
    .mutation(async ({ input, ctx }) => {
      const quote = licenseQuote(input);
      const origin = validateEdTechCheckoutOrigin(input.origin);
      const stripe = getStripe();
      const metadata: Record<string, string> = {
        payment_type: "edtech_license",
        product_id: quote.productId,
        license_term: quote.term,
        license_tier: quote.tier,
        license_currency: quote.currency,
        seats: String(quote.seatCount),
        duration_months: String(quote.durationMonths),
        license_status: "pending_payment",
        language: input.language,
      };
      if (ctx.user) {
        metadata.user_id = String(ctx.user.id);
        metadata.user_open_id = ctx.user.openId.slice(0, 500);
        if (ctx.user.email) metadata.user_email = ctx.user.email.slice(0, 500);
        if (ctx.user.name) metadata.user_name = ctx.user.name.slice(0, 500);
      }
      let session: Stripe.Checkout.Session;
      try {
        session = await stripe.checkout.sessions.create({
          mode: "payment",
          payment_method_types: ["card"],
          allow_promotion_codes: true,
          customer_creation: "always",
          customer_email: ctx.user?.email || undefined,
          client_reference_id: ctx.user ? String(ctx.user.id) : undefined,
          locale: input.language,
          line_items: [
            {
              price_data: {
                currency: quote.currency,
                unit_amount: quote.amountMinor,
                product_data: {
                  name: quote.productTitle,
                  description:
                    input.language === "es"
                      ? `${quote.durationMonths} meses · ${quote.tier === "family" ? "Hasta 4 estudiantes del mismo hogar" : "1 estudiante"} · Pago único, sin renovación automática. Activación manual después del pago.`
                      : `${quote.durationMonths} months · ${quote.tier === "family" ? "Up to 4 students in the same household" : "1 student"} · One-time payment, no automatic renewal. Manual activation after payment.`,
                },
              },
              quantity: 1,
            },
          ],
          metadata,
          success_url: `${origin}/software-license-confirmation?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/learning-software?checkout=cancelled`,
        });
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Unable to create software license checkout. Please try again.",
        });
      }
      if (!session.url)
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Stripe did not return a checkout link.",
        });
      return { checkoutUrl: session.url };
    }),

  paymentStatus: publicProcedure
    .input(
      z
        .object({
          sessionId: z
            .string()
            .max(255)
            .regex(/^cs_(?:test_|live_)?[A-Za-z0-9]+$/),
        })
        .strict()
    )
    .query(async ({ input }) => {
      const stripe = getStripe();
      let session: Stripe.Checkout.Session;
      try {
        session = await stripe.checkout.sessions.retrieve(input.sessionId);
      } catch (error) {
        const missing =
          error instanceof Stripe.errors.StripeInvalidRequestError &&
          error.code === "resource_missing";
        throw new TRPCError({
          code: missing ? "NOT_FOUND" : "INTERNAL_SERVER_ERROR",
          message: missing
            ? "Software license payment not found."
            : "Unable to check software license payment. Please try again.",
        });
      }
      if (session.metadata?.payment_type !== "edtech_license") {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Software license payment not found.",
        });
      }
      const quote = licenseQuote({
        productId: session.metadata.product_id,
        term: session.metadata.license_term,
        tier: session.metadata.license_tier,
        currency: session.metadata.license_currency,
      });
      // Stripe is the only payment source of truth. This query never grants access.
      return {
        productTitle: quote.productTitle,
        term: quote.term,
        tier: quote.tier,
        seatCount: quote.seatCount,
        durationMonths: quote.durationMonths,
        currency: quote.currency,
        paid: session.payment_status === "paid",
        liveMode: session.livemode,
      };
    }),
});
