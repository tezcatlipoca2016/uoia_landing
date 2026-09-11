import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const merchandiseSource = readFileSync(resolve(process.cwd(), "client/src/pages/Merch.tsx"), "utf8");
const productsSource = readFileSync(resolve(process.cwd(), "server/merchProducts.ts"), "utf8");
const routerSource = readFileSync(resolve(process.cwd(), "server/routers.ts"), "utf8");
const webhookSource = readFileSync(resolve(process.cwd(), "server/stripeWebhook.ts"), "utf8");
const successSource = readFileSync(resolve(process.cwd(), "client/src/pages/PaymentSuccess.tsx"), "utf8");
const cancelSource = readFileSync(resolve(process.cwd(), "client/src/pages/PaymentCancel.tsx"), "utf8");

describe("merchandise Stripe Checkout", () => {
  it("defines all nine merchandise products at server-authoritative MXN centavo prices", () => {
    expect(productsSource).toContain("MERCH_CHECKOUT_PRODUCTS");
    expect(productsSource.match(/id: "/g)).toHaveLength(9);
    expect(productsSource.match(/price: 25000/g)).toHaveLength(4);
    expect(productsSource.match(/price: 15000/g)).toHaveLength(3);
    expect(productsSource.match(/price: 50000/g)).toHaveLength(2);
    expect(productsSource).toContain("getMerchCheckoutProduct");
  });

  it("creates only server-validated MXN Checkout line items and returns to merchandise-specific payment screens", () => {
    expect(routerSource).toContain("createMerchCheckout: publicProcedure");
    expect(routerSource).toContain("getMerchCheckoutProduct(item.productId)");
    expect(routerSource).toContain('currency: "mxn"');
    expect(routerSource).toContain("unit_amount: product.price");
    expect(routerSource).toContain('payment_type: "merchandise"');
    expect(routerSource).toContain("customer_creation: \"always\"");
    expect(routerSource).toContain("isApprovedCheckoutOrigin");
    expect(routerSource).toContain("Unapproved checkout return origin.");
    expect(routerSource).toContain("/payment-success?session_id={CHECKOUT_SESSION_ID}&type=merch");
    expect(routerSource).toContain("/payment-cancel?type=merch");
    expect(webhookSource).toContain('paymentType === "merchandise"');
    expect(webhookSource).toContain("customerEmail: session.customer_details?.email || null");
  });

  it("provides cart quantity controls, secure checkout, and merchandise-specific return messaging", () => {
    expect(merchandiseSource).toContain("trpc.payment.createMerchCheckout.useMutation()");
    expect(merchandiseSource).toContain("const updateQuantity");
    expect(merchandiseSource).toContain("Secure checkout");
    expect(merchandiseSource).toContain("Pagar de forma segura");
    expect(merchandiseSource).toContain('window.open(checkoutUrl, "_blank", "noopener,noreferrer")');
    expect(successSource).toContain('params.get("type") === "merch"');
    expect(successSource).toContain("Order confirmed!");
    expect(cancelSource).toContain('params.get("type") === "merch"');
    expect(cancelSource).toContain('const returnPath = isMerchandise ? "/merch" : "/apply"');
  });
});
