import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPaymentSchema } from "@/lib/validations/checkout";
import { verifyRazorpayCheckoutSignature } from "@/lib/razorpay";
import { fulfillPaidOrder } from "@/lib/entitlements";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: order } = await admin
      .from("orders")
      .select("id, user_id, razorpay_order_id")
      .eq("id", parsed.data.orderId)
      .single();

    if (!order || order.user_id !== user.id) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.razorpay_order_id !== parsed.data.razorpayOrderId) {
      return NextResponse.json(
        { error: "Razorpay order mismatch." },
        { status: 400 }
      );
    }

    const valid = verifyRazorpayCheckoutSignature({
      razorpayOrderId: parsed.data.razorpayOrderId,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      razorpaySignature: parsed.data.razorpaySignature,
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid payment signature. Verification failed." },
        { status: 400 }
      );
    }

    await fulfillPaidOrder({
      orderId: order.id,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      source: "verify_api",
    });

    return NextResponse.json({ verified: true, orderId: order.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification error." },
      { status: 500 }
    );
  }
}
