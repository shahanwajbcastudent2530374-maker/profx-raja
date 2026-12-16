import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { fulfillPaidOrder, revokeOrderEntitlements } from "@/lib/entitlements";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const eventId =
      request.headers.get("x-razorpay-event-id") ?? `evt_${Date.now()}`;

    if (!verifyRazorpayWebhookSignature({ rawBody, signature })) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody);
    const eventType: string = payload.event ?? "";
    const admin = createAdminClient();

    // Idempotency guard
    const { data: existingEvent } = await admin
      .from("webhook_events")
      .select("id")
      .eq("provider", "razorpay")
      .eq("event_id", eventId)
      .single();

    if (existingEvent) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await admin.from("webhook_events").insert({
      provider: "razorpay",
      event_id: eventId,
      event_type: eventType,
      payload,
    });

    if (eventType === "payment.captured") {
      const payment = payload.payload?.payment?.entity;
      const rzpOrderId = payment?.order_id;
      const rzpPaymentId = payment?.id;

      if (rzpOrderId && rzpPaymentId) {
        const { data: order } = await admin
          .from("orders")
          .select("id")
          .eq("razorpay_order_id", rzpOrderId)
          .single();

        if (order) {
          await fulfillPaidOrder({
            orderId: order.id,
            razorpayPaymentId: rzpPaymentId,
            source: "webhook",
          });
        }
      }
    } else if (eventType === "payment.failed") {
      const payment = payload.payload?.payment?.entity;
      const rzpOrderId = payment?.order_id;
      if (rzpOrderId) {
        const { data: order } = await admin
          .from("orders")
          .select("id, status")
          .eq("razorpay_order_id", rzpOrderId)
          .single();
        if (order && order.status !== "paid") {
          await admin
            .from("orders")
            .update({ status: "failed", updated_at: new Date().toISOString() })
            .eq("id", order.id);
          await admin.from("order_status_history").insert({
            order_id: order.id,
            from_status: order.status,
            to_status: "failed",
            source: "webhook",
            note: payment?.error_description ?? "Payment failed",
          });
        }
      }
    } else if (eventType === "refund.processed") {
      const refund = payload.payload?.refund?.entity;
      const rzpPaymentId = refund?.payment_id;
      if (rzpPaymentId) {
        const { data: order } = await admin
          .from("orders")
          .select("id")
          .eq("razorpay_payment_id", rzpPaymentId)
          .single();
        if (order) {
          await admin.from("refunds").upsert(
            {
              order_id: order.id,
              razorpay_refund_id: refund.id,
              amount_inr: Math.round((refund.amount ?? 0) / 100),
              status: "processed",
              reason: "Razorpay refund processed",
            },
            { onConflict: "razorpay_refund_id" }
          );
          await revokeOrderEntitlements({
            orderId: order.id,
            reason: `Refund ${refund.id} processed`,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook error" },
      { status: 500 }
    );
  }
}
