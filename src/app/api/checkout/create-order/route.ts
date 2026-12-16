import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrderSchema } from "@/lib/validations/checkout";
import { calculateOrderTotals, getRazorpayClient } from "@/lib/razorpay";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in before purchasing." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Check user ban status
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, email, phone, is_banned")
      .eq("id", user.id)
      .single();

    if (profile?.is_banned) {
      return NextResponse.json(
        { error: "Your account has been suspended for policy violations." },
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
        { error: "TradingView username is required for indicator delivery." },
        { status: 400 }
      );
    }

    // Optional coupon lookup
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

    // Read GST setting (defaults to 0%)
    const { data: billingSetting } = await admin
      .from("site_settings")
      .select("value")
      .eq("key", "billing")
      .single();
    const gstRate = Number(
      (billingSetting?.value as { gst_rate?: number } | null)?.gst_rate ?? 0
    );

    const totals = calculateOrderTotals({
      subtotalInr: product.price_inr,
      discountType,
      discountValue,
      gstRate,
    });

    const orderNumber = `PFR-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.create({
      amount: totals.totalInr * 100, // paise
      currency: "INR",
      receipt: orderNumber,
      notes: {
        user_id: user.id,
        product_slug: product.slug,
      },
    });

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
        gst_rate: totals.gstRate,
        gst_inr: totals.gstInr,
        total_inr: totals.totalInr,
        status: "created",
        tradingview_username: parsed.data.tradingviewUsername?.trim() || null,
        policy_accepted_at: new Date().toISOString(),
        policy_ip: ip,
        razorpay_order_id: rzpOrder.id,
      })
      .select("id, order_number")
      .single();

    if (insertErr || !order) {
      throw insertErr ?? new Error("Could not create order.");
    }

    await admin.from("order_status_history").insert({
      order_id: order.id,
      from_status: null,
      to_status: "created",
      source: "checkout",
      note: `Razorpay order ${rzpOrder.id} created`,
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
      amountPaise: totals.totalInr * 100,
      currency: "INR",
      customer: {
        name: profile?.full_name ?? "",
        email: profile?.email ?? user.email ?? "",
        contact: profile?.phone ?? "",
      },
      productTitle: product.title,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order creation failed." },
      { status: 500 }
    );
  }
}
