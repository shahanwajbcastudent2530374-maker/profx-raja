import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: order } = await admin
      .from("orders")
      .select("*, products(title), profiles(full_name, email, phone)")
      .eq("id", orderId)
      .single();

    if (!order || order.user_id !== user.id) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const profile = order.profiles as {
      full_name?: string;
      email?: string;
      phone?: string;
    } | null;
    const product = order.products as { title?: string } | null;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Invoice ${order.invoice_number ?? order.order_number} | ProFx Raja</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
  .card { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px; }
  .row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  h1 { margin: 0; font-size: 22px; color: #0b132b; }
  .gold { color: #b47d10; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  th, td { text-align: left; padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
  .right { text-align: right; }
  .total { font-size: 18px; font-weight: 700; }
  .note { margin-top: 24px; font-size: 12px; color: #64748b; }
  @media print { body { background: #fff; padding: 0; } .no-print { display: none; } }
</style>
</head>
<body>
  <div class="card">
    <div class="row">
      <div>
        <h1>ProFx <span class="gold">Raja</span> Academy</h1>
        <p style="font-size:13px;color:#475569;margin-top:4px;">Educational Trading Programs • India</p>
      </div>
      <div class="right" style="font-size:13px;">
        <div><strong>Invoice #:</strong> ${order.invoice_number ?? order.order_number}</div>
        <div><strong>Order #:</strong> ${order.order_number}</div>
        <div><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString("en-IN")}</div>
        <div><strong>Status:</strong> ${String(order.status).toUpperCase()}</div>
      </div>
    </div>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
    <div style="font-size:13px;">
      <strong>Billed To:</strong> ${profile?.full_name ?? "Student"}<br/>
      Email: ${profile?.email ?? user.email}<br/>
      Phone: ${profile?.phone ?? "—"}
    </div>
    <table>
      <thead>
        <tr><th>Description</th><th class="right">Amount (INR)</th></tr>
      </thead>
      <tbody>
        <tr><td>${product?.title ?? "Digital Program"}</td><td class="right">₹${order.subtotal_inr}</td></tr>
        ${order.discount_inr > 0 ? `<tr><td>Coupon Discount</td><td class="right">-₹${order.discount_inr}</td></tr>` : ""}
        <tr><td>GST (${order.gst_rate ?? 0}%)</td><td class="right">₹${order.gst_inr ?? 0}</td></tr>
        <tr><td class="total">Total Paid</td><td class="right total">₹${order.total_inr}</td></tr>
      </tbody>
    </table>
    <p class="note">
      Payment Ref: ${order.razorpay_payment_id ?? "Pending"} • Strictly for educational purposes only.
    </p>
    <button class="no-print" onclick="window.print()" style="margin-top:16px;padding:10px 18px;background:#0b132b;color:#fff;border:none;border-radius:8px;cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>
</body>
</html>`;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invoice error" },
      { status: 500 }
    );
  }
}
