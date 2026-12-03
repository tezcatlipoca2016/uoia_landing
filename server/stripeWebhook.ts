import type { Express, Request, Response } from "express";
import express from "express";
import Stripe from "stripe";
import { getDb } from "./db";
import { payments, applications } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { notifyOwner } from "./_core/notification";
import { handleEdTechLicenseWebhook } from "./edTechLicenseFulfillment";

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key, { apiVersion: "2026-04-22.dahlia" });
}

export function registerStripeWebhook(app: Express) {
  // MUST register raw body parser BEFORE express.json for webhook signature verification
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      const sig = req.headers["stripe-signature"] as string;
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      let event: Stripe.Event;

      try {
        const stripe = getStripe();
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret || "");
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[Stripe Webhook] Signature verification failed:", message);
        res.status(400).send(`Webhook Error: ${message}`);
        return;
      }

      // Handle test events
      if (event.id.startsWith("evt_test_")) {
        console.log("[Stripe Webhook] Test event detected, returning verification response");
        res.json({ verified: true });
        return;
      }

      console.log(`[Stripe Webhook] Event received: ${event.type} (${event.id})`);

      // Software licenses have manual activation and must never enroll a student.
      try {
        if (await handleEdTechLicenseWebhook(event, getStripe())) {
          res.json({ received: true });
          return;
        }
      } catch (error) {
        console.error("[Stripe Webhook] Software-license fulfillment failed:", error);
        res.status(500).json({ error: "Software-license fulfillment pending; retry required" });
        return;
      }

      try {
        if (event.type === "checkout.session.completed") {
          const session = event.data.object as Stripe.Checkout.Session;
          const db = await getDb();
          if (!db) {
            res.status(500).json({ error: "Database unavailable" });
            return;
          }

          // Update payment record to completed
          await db
            .update(payments)
            .set({
              status: "completed",
              stripePaymentIntentId: session.payment_intent as string || null,
              customerEmail: session.customer_details?.email || null,
              customerName: session.customer_details?.name || null,
              completedAt: new Date(),
            })
            .where(eq(payments.stripeSessionId, session.id));

          // If we have a leadId in metadata, link to application
          const leadId = session.metadata?.lead_id;
          if (leadId) {
            const appResult = await db
              .select()
              .from(applications)
              .where(eq(applications.leadId, leadId))
              .limit(1);
            if (appResult[0]) {
              await db
                .update(applications)
                .set({ status: "enrolled", enrolledAt: new Date() })
                .where(eq(applications.leadId, leadId));
            }
          }

          // Notify owner
          const paymentType = session.metadata?.payment_type;
          const programName = paymentType === "merchandise"
            ? `Merchandise order: ${session.metadata?.merchandise_summary || "LIOTA × UOIA products"}`
            : session.metadata?.program_name || "Unknown Program";
          const customerEmail = session.customer_details?.email || session.metadata?.customer_email || "Unknown";
          const customerName = session.customer_details?.name || session.metadata?.customer_name || "Unknown";
          const amountTotal = session.amount_total ? (session.amount_total / 100).toFixed(2) : "N/A";
          const currency = (session.currency || "usd").toUpperCase();

          await notifyOwner({
            title: paymentType === "merchandise" ? "🛍️ New Merchandise Order Paid" : "💳 New Payment Received!",
            content: `Payment confirmed for ${programName}.\nStudent/Family: ${customerName} (${customerEmail})\nAmount: ${currency} ${amountTotal}\nLead ID: ${leadId || "N/A"}\nSession: ${session.id}`,
          });
        }

        if (event.type === "checkout.session.expired") {
          const session = event.data.object as Stripe.Checkout.Session;
          const db = await getDb();
          if (db) {
            await db
              .update(payments)
              .set({ status: "failed" })
              .where(eq(payments.stripeSessionId, session.id));
          }
        }
      } catch (err) {
        console.error("[Stripe Webhook] Error processing event:", err);
      }

      res.json({ received: true });
    }
  );
}
