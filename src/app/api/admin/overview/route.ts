import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/require-admin";

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { admin } = auth;
  const [{ data: orders }, { count: studentCount }, { data: refunds }] =
    await Promise.all([
      admin
        .from("orders")
        .select("id, total_inr, status, created_at, products(title)")
        .order("created_at", { ascending: false }),
      admin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student"),
      admin.from("refunds").select("amount_inr"),
    ]);

  const paidOrders = (orders ?? []).filter((o) => o.status === "paid");
  const grossRevenueInr = paidOrders.reduce(
    (sum, o) => sum + (o.total_inr ?? 0),
    0
  );
  const totalRefundsInr = (refunds ?? []).reduce(
    (sum, r) => sum + (r.amount_inr ?? 0),
    0
  );

  return NextResponse.json({
    grossRevenueInr,
    netRevenueInr: Math.max(0, grossRevenueInr - totalRefundsInr),
    totalRefundsInr,
    totalOrders: orders?.length ?? 0,
    paidOrdersCount: paidOrders.length,
    studentCount: studentCount ?? 0,
    recentOrders: (orders ?? []).slice(0, 10),
  });
}
