import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { fulfillPaidOrder } from "@/lib/entitlements";

const approveSchema = z.object({
  orderId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
});

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { data: order } = await auth.admin
    .from("orders")
    .select("id, status, razorpay_payment_id")
    .eq("id", parsed.data.orderId)
    .single();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (parsed.data.action === "approve") {
    await fulfillPaidOrder({
      orderId: order.id,
      razorpayPaymentId: order.razorpay_payment_id ?? `ADMIN_${Date.now()}`,
      source: "admin",
    });
    return NextResponse.json({ ok: true, status: "paid" });
  }

  await auth.admin
    .from("orders")
    .update({ status: "failed", updated_at: new Date().toISOString() })
    .eq("id", order.id);

  await auth.admin.from("order_status_history").insert({
    order_id: order.id,
    from_status: order.status,
    to_status: "failed",
    source: "admin",
    note: "Rejected by admin (UPI UTR not matched)",
  });

  return NextResponse.json({ ok: true, status: "failed" });
}
