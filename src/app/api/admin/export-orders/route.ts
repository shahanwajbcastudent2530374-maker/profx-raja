import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/require-admin";

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data: orders } = await auth.admin
    .from("orders")
    .select(
      "order_number, invoice_number, status, total_inr, discount_inr, tradingview_username, razorpay_payment_id, created_at, profiles(full_name, email, phone), products(title)"
    )
    .order("created_at", { ascending: false });

  const header = [
    "OrderNumber",
    "InvoiceNumber",
    "Status",
    "TotalINR",
    "DiscountINR",
    "CustomerName",
    "CustomerEmail",
    "CustomerPhone",
    "Product",
    "TradingViewUsername",
    "RazorpayPaymentID",
    "CreatedAt",
  ].join(",");

  const rows = (orders ?? []).map((o) => {
    const prof = o.profiles as {
      full_name?: string;
      email?: string;
      phone?: string;
    } | null;
    const prod = o.products as { title?: string } | null;
    const cols = [
      o.order_number,
      o.invoice_number ?? "",
      o.status,
      o.total_inr,
      o.discount_inr,
      prof?.full_name ?? "",
      prof?.email ?? "",
      prof?.phone ?? "",
      prod?.title ?? "",
      o.tradingview_username ?? "",
      o.razorpay_payment_id ?? "",
      o.created_at,
    ].map((val) => `"${String(val).replace(/"/g, '""')}"`);
    return cols.join(",");
  });

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="profx-raja-orders.csv"`,
    },
  });
}
