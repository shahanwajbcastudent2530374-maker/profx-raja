import { z } from "zod";

export const createOrderSchema = z.object({
  productSlug: z.string().min(1, "Product slug is required."),
  couponCode: z.string().trim().max(32).optional(),
  tradingviewUsername: z
    .string()
    .trim()
    .max(64)
    .optional(),
  acceptedPolicy: z.literal(true, {
    message:
      "Please accept the Content Usage & Refund Policy before proceeding to payment.",
  }),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().uuid("Invalid order ID."),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const validateCouponSchema = z.object({
  productSlug: z.string().min(1),
  couponCode: z.string().trim().min(2, "Enter a coupon code."),
});
