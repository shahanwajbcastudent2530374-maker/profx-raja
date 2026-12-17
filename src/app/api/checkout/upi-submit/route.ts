import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateOrderTotals } from "@/lib/razorpay";

const upiSubmitSchema = z.object({
  productSlug: z.string().min(1),
  couponCode: z.string().trim().max(32).optional(),
  tradingviewUsername: z.string().trim().max(64).optional(),
  utrNumber: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{8,24}$/, "Enter a valid 8–24 character UPI UTR / Ref number."),
  acceptedPolicy: z.literal(true, {
    message: "Please accept the Content Usage & Refund Policy.",
  }),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before submitting payment." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = upiSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("is_banned")
      .eq("id", user.id)
      .single();

    if (profile?.is_banned) {
      return NextResponse.json(
        { error: "Account suspended due to policy violation." },
        { status: 403 }
      );
    }

    const { data: product } = await admin
      .from("products")
      .select("*, product_types(*)")
      .eq("slug", parsed.data.productSlug)
      .eq("is_published", true)
      .single();

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const requiresTv = Boolean(
      (product.product_types as { requires_tv_username?: boolean } | null)
        ?.requires_tv_username
    );
    if (requiresTv && !parsed.data.tradingviewUsername?.trim()) {
      return NextResponse.json(
        { error: "TradingView username is required for indicator access." },
        { status: 400 }
      );
    }

    // Prevent duplicate UTR submissions
    const utrRef = `UPI_${parsed.data.utrNumber.toUpperCase()}`;
    const { data: dupUtr } = await admin
      .from("orders")
      .select("id")
      .eq("razorpay_payment_id", utrRef)
      .single();

    if (dupUtr) {
      return NextResponse.json(
        { error: "This UTR number has already been submitted." },
        { status: 409 }
      );
    }

    let couponId: string | null = null;
    let discountType: "percent" | "fixed" | null = null;
    let discountValue: number | null = null;

    if (parsed.data.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", parsed.data.couponCode.toUpperCase())
        .eq("is_active", true)
        .single();

      if (
        coupon &&
        (!coupon.valid_until ||
          new Date(coupon.valid_until).getTime() >= Date.now()) &&
        (!coupon.max_uses || coupon.used_count < coupon.max_uses)
      ) {
        couponId = coupon.id;
        discountType = coupon.discount_type;
        discountValue = coupon.discount_value;
      }
    }

    const totals = calculateOrderTotals({
      subtotalInr: product.price_inr,
      discountType,
      discountValue,
      gstRate: 0,
    });

    const orderNumber = `PFR-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    const { data: order, error: insertErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        product_id: product.id,
        coupon_id: couponId,
        subtotal_inr: totals.subtotalInr,
        discount_inr: totals.discountInr,
        gst_rate: 0,
        gst_inr: 0,
        total_inr: totals.totalInr,
        status: "pending",
        tradingview_username: parsed.data.tradingviewUsername?.trim() || null,
        policy_accepted_at: new Date().toISOString(),
        policy_ip: ip,
        razorpay_payment_id: utrRef,
      })
      .select("id, order_number")
      .single();

    if (insertErr || !order) {
      throw insertErr ?? new Error("Could not submit UPI order.");
    }

    await admin.from("order_status_history").insert({
      order_id: order.id,
      from_status: null,
      to_status: "pending",
      source: "checkout",
      note: `Manual UPI UTR submitted: ${parsed.data.utrNumber.toUpperCase()}`,
    });

    return NextResponse.json({
      submitted: true,
      orderId: order.id,
      orderNumber: order.order_number,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "UPI submission failed." },
      { status: 500 }
    );
  }
}
