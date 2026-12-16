import crypto from "crypto";
import Razorpay from "razorpay";

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export function verifyRazorpayCheckoutSignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  secret = process.env.RAZORPAY_KEY_SECRET ?? "",
}: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secret?: string;
}): boolean {
  if (!secret || !razorpaySignature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(razorpaySignature, "utf8");

  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature({
  rawBody,
  signature,
  webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
}: {
  rawBody: string;
  signature: string;
  webhookSecret?: string;
}): boolean {
  if (!webhookSecret || !signature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function calculateOrderTotals({
  subtotalInr,
  discountType,
  discountValue,
  gstRate = 0,
}: {
  subtotalInr: number;
  discountType?: "percent" | "fixed" | null;
  discountValue?: number | null;
  gstRate?: number;
}) {
  let discountInr = 0;
  if (discountType === "percent" && discountValue && discountValue > 0) {
    discountInr = Math.round((subtotalInr * Math.min(discountValue, 100)) / 100);
  } else if (discountType === "fixed" && discountValue && discountValue > 0) {
    discountInr = Math.min(discountValue, subtotalInr);
  }

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const gstInr = gstRate > 0 ? Math.round((taxableInr * gstRate) / 100) : 0;
  const totalInr = taxableInr + gstInr;

  return {
    subtotalInr,
    discountInr,
    gstRate,
    gstInr,
    totalInr,
  };
}
