import { Suspense } from "react";
import { Download } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

async function OrdersTable() {
  let orders: Array<{
    id: string;
    order_number: string;
    total_inr: number;
    status: string;
    tradingview_username: string | null;
    created_at: string;
    profiles: { full_name: string; email: string; phone: string } | null;
    products: { title: string } | null;
  }> = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("orders")
      .select(
        "id, order_number, total_inr, status, tradingview_username, created_at, profiles(full_name, email, phone), products(title)"
      )
      .order("created_at", { ascending: false })
      .limit(50);
    orders = (data as unknown as typeof orders) ?? [];
  }

  return (
    <Card className="p-5 overflow-x-auto">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="py-2.5 pr-4">Order #</th>
            <th className="py-2.5 pr-4">Customer</th>
            <th className="py-2.5 pr-4">Product</th>
            <th className="py-2.5 pr-4">Amount</th>
            <th className="py-2.5">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-muted-foreground">
                No orders found yet.
              </td>
            </tr>
          ) : (
            orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3 pr-4 font-mono text-xs">{o.order_number}</td>
                <td className="py-3 pr-4">
                  <p className="font-medium">{o.profiles?.full_name || "—"}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.profiles?.email} • {o.profiles?.phone}
                  </p>
                </td>
                <td className="py-3 pr-4">{o.products?.title ?? "—"}</td>
                <td className="py-3 pr-4 font-mono">{formatINR(o.total_inr)}</td>
                <td className="py-3">
                  <Badge variant={o.status === "paid" ? "profit" : "neutral"}>
                    {o.status.toUpperCase()}
                  </Badge>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Card>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Orders &amp; Customer Details
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              All Razorpay transactions, customer contact info, and TradingView IDs.
            </p>
          </div>
          <a href="/api/admin/export-orders">
            <Button variant="gold" size="sm">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </a>
        </div>

        <Suspense
          fallback={
            <Card className="p-8 text-center text-sm text-muted-foreground">
              Loading orders...
            </Card>
          }
        >
          <OrdersTable />
        </Suspense>
      </div>
    </AdminShell>
  );
}
