import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateCouponSchema } from "@/lib/validations/checkout";
import { calculateOrderTotals } from "@/lib/razorpay";
import { PRODUCTS } from "@/data/catalog";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validateCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const code = parsed.data.couponCode.toUpperCase();
    const fallbackProduct = PRODUCTS.find(
      (p) => p.slug === parsed.data.productSlug
    );

    // Local preview fallback when Supabase env vars are not yet configured
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      if (!fallbackProduct) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      const demoCoupons: Record<
        string,
        { type: "percent" | "fixed"; value: number }
      > = {
        RAJA10: { type: "percent", value: 10 },
        LAUNCH500: { type: "fixed", value: 500 },
      };
      const demo = demoCoupons[code];
      if (!demo) {
        return NextResponse.json(
          { error: "Invalid coupon code. Try RAJA10 or LAUNCH500." },
          { status: 404 }
        );
      }
      const totals = calculateOrderTotals({
        subtotalInr: fallbackProduct.priceInr,
        discountType: demo.type,
        discountValue: demo.value,
        gstRate: 0,
      });
      return NextResponse.json({ valid: true, code, ...totals });
    }

    const admin = createAdminClient();

    const { data: dbProduct } = await admin
      .from("products")
      .select("id, price_inr")
      .eq("slug", parsed.data.productSlug)
      .single();

    const subtotalInr = dbProduct?.price_inr ?? fallbackProduct?.priceInr;
    if (subtotalInr === undefined) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const { data: coupon } = await admin
      .from("coupons")
      .select("*")
      .eq("code", code)
      .eq("is_active", true)
      .single();

    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid or expired coupon code." },
        { status: 404 }
      );
    }

    const now = Date.now();
    if (coupon.valid_until && new Date(coupon.valid_until).getTime() < now) {
      return NextResponse.json(
        { error: "This coupon has expired." },
        { status: 400 }
      );
    }
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      return NextResponse.json(
        { error: "Coupon usage limit reached." },
        { status: 400 }
      );
    }

    const totals = calculateOrderTotals({
      subtotalInr,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      gstRate: 0,
    });

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      ...totals,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Coupon check failed." },
      { status: 500 }
    );
  }
}
