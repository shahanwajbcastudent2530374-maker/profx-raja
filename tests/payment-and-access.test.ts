import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
  calculateOrderTotals,
} from "../src/lib/razorpay.ts";
import { createOrderSchema } from "../src/lib/validations/checkout.ts";
import { signupOtpSchema } from "../src/lib/validations/auth.ts";

test("verifyRazorpayCheckoutSignature accepts valid HMAC-SHA256 signature", () => {
  const secret = "test_rzp_secret_123";
  const orderId = "order_test_001";
  const paymentId = "pay_test_001";
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(
    verifyRazorpayCheckoutSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: sig,
      secret,
    }),
    true
  );
});

test("verifyRazorpayCheckoutSignature rejects tampered or empty signature", () => {
  const secret = "test_rzp_secret_123";
  assert.equal(
    verifyRazorpayCheckoutSignature({
      razorpayOrderId: "order_test_001",
      razorpayPaymentId: "pay_test_001",
      razorpaySignature: "tampered_signature",
      secret,
    }),
    false
  );
  assert.equal(
    verifyRazorpayCheckoutSignature({
      razorpayOrderId: "order_test_001",
      razorpayPaymentId: "pay_test_001",
      razorpaySignature: "",
      secret,
    }),
    false
  );
});

test("verifyRazorpayWebhookSignature validates raw webhook payload", () => {
  const webhookSecret = "whsec_profx_raja";
  const rawBody = JSON.stringify({ event: "payment.captured", id: "evt_1" });
  const sig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  assert.equal(
    verifyRazorpayWebhookSignature({ rawBody, signature: sig, webhookSecret }),
    true
  );
  assert.equal(
    verifyRazorpayWebhookSignature({
      rawBody: rawBody + " ",
      signature: sig,
      webhookSecret,
    }),
    false
  );
});

test("calculateOrderTotals computes percent and fixed discounts with 0% GST", () => {
  const percentRes = calculateOrderTotals({
    subtotalInr: 5000,
    discountType: "percent",
    discountValue: 10,
    gstRate: 0,
  });
  assert.deepEqual(percentRes, {
    subtotalInr: 5000,
    discountInr: 500,
    gstRate: 0,
    gstInr: 0,
    totalInr: 4500,
  });

  const cappedFixed = calculateOrderTotals({
    subtotalInr: 1000,
    discountType: "fixed",
    discountValue: 2500,
    gstRate: 0,
  });
  assert.equal(cappedFixed.totalInr, 0);
  assert.equal(cappedFixed.discountInr, 1000);
});

test("checkout and signup schemas enforce policy consent and Indian phone format", () => {
  const badOrder = createOrderSchema.safeParse({
    productSlug: "smc-ict-mastery-xauusd",
    acceptedPolicy: false,
  });
  assert.equal(badOrder.success, false);

  const badPhone = signupOtpSchema.safeParse({
    fullName: "Rahul",
    email: "rahul@example.com",
    phone: "12345",
    acceptedPolicy: true,
  });
  assert.equal(badPhone.success, false);

  const validSignup = signupOtpSchema.safeParse({
    fullName: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "9876543210",
    acceptedPolicy: true,
  });
  assert.equal(validSignup.success, true);
});
