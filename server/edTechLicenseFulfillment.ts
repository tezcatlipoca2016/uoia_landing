import type Stripe from "stripe";
import { notifyOwner } from "./_core/notification";
import { getEdTechLicenseQuote } from "../shared/edTechLicenseCatalog";

// Serialize duplicate deliveries within this process; persisted Stripe metadata handles later retries.
const inFlight = new Map<string, Promise<void>>();

function displayAmount(amount: number | null): string {
  if (amount === null || !Number.isSafeInteger(amount) || amount < 0)
    return "Not available";
  const digits = String(amount).padStart(3, "0");
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

async function processPaidLicense(
  event: Stripe.Event,
  stripe: Stripe,
  eventSession: Stripe.Checkout.Session
): Promise<void> {
  // Event snapshots retain old metadata. Always retrieve before checking the notification flag.
  const session = await stripe.checkout.sessions.retrieve(eventSession.id);
  if (
    session.metadata?.payment_type !== "edtech_license" ||
    session.payment_status !== "paid"
  )
    return;
  const metadata = session.metadata;
  const quote = getEdTechLicenseQuote({
    productId: metadata.product_id,
    term: metadata.license_term,
    tier: metadata.license_tier,
    currency: metadata.license_currency,
  });
  if (!event.livemode || !eventSession.livemode || !session.livemode) {
    // Test purchases remain visible and pending manual activation, but NEVER notify real people.
    await stripe.checkout.sessions.update(session.id, {
      metadata: {
        ...metadata,
        license_status: "awaiting_activation",
        license_environment: "test",
        fulfillment_notified: "false",
        fulfillment_notification: "test_mode_skipped",
      },
    });
    return;
  }
  if (metadata.fulfillment_notified === "true") return;
  const contact = session.customer_details;
  const notified = await notifyOwner({
    title: "Software license paid — manual activation required",
    content: [
      "LIVE purchase. Payment is confirmed; software access has NOT been activated.",
      `Tool: ${quote.productTitle} (${quote.productId})`,
      `Term: ${quote.term} (${quote.durationMonths} months)`,
      `Tier: ${quote.tier}; seats: ${quote.seatCount}${quote.tier === "family" ? " maximum, same household" : " student"}`,
      `Amount: ${(session.currency || quote.currency).toUpperCase()} ${displayAmount(session.amount_total)}`,
      `Session: ${session.id}`,
      `Customer: ${contact?.name || metadata.user_name || "Not provided"}`,
      `Email: ${contact?.email || session.customer_email || metadata.user_email || "Not provided"}`,
      `Phone: ${contact?.phone || "Not provided"}`,
      `Language: ${metadata.language || "en"}`,
      "Manually arrange activation. This purchase does not enroll a student in school.",
    ].join("\n"),
  });
  if (!notified)
    throw new Error(
      "Software license owner notification failed; retry webhook delivery."
    );
  // Mark only after successful notification. Never store credentials or grant an entitlement here.
  await stripe.checkout.sessions.update(session.id, {
    metadata: {
      ...metadata,
      license_status: "awaiting_activation",
      license_environment: "live",
      fulfillment_notified: "true",
      fulfillment_notification: "owner_notified",
    },
  });
}

/**
 * Call after Stripe signature verification, BEFORE existing database/payment/enrollment handlers.
 * If true, acknowledge and RETURN: this is an isolated software license event, including unpaid
 * or expired sessions, and must never fall through into school enrollment handling.
 * Errors intentionally bubble so the webhook endpoint can return 5xx for Stripe retries.
 * No customer email automation is performed; activation is manual and receipts are Stripe-managed.
 */
export async function handleEdTechLicenseWebhook(
  event: Stripe.Event,
  stripe: Stripe
): Promise<boolean> {
  if (!event.type.startsWith("checkout.session.")) return false;
  const session = event.data.object as Stripe.Checkout.Session;
  if (session.metadata?.payment_type !== "edtech_license") return false;
  if (
    (event.type !== "checkout.session.completed" &&
      event.type !== "checkout.session.async_payment_succeeded") ||
    session.payment_status !== "paid"
  )
    return true;
  const existing = inFlight.get(session.id);
  if (existing) {
    await existing;
    return true;
  }
  const work = processPaidLicense(event, stripe, session);
  inFlight.set(session.id, work);
  try {
    await work;
  } finally {
    inFlight.delete(session.id);
  }
  return true;
}
