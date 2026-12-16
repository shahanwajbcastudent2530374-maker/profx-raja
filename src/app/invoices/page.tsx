import { Suspense } from "react";
import { FileText, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/utils";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

async function InvoicesList() {
  let orders: Array<{
    id: string;
    order_number: string;
    invoice_number: string | null;
    total_inr: number;
    status: string;
    created_at: string;
    products: { title: string } | null;
  }> = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from("orders")
        .select("id, order_number, invoice_number, total_inr, status, created_at, products(title)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      orders = (data as unknown as typeof orders) ?? [];
    }
  }

  if (orders.length === 0) {
    return (
      <Card className="p-8 text-center space-y-2">
        <FileText className="h-9 w-9 text-gold mx-auto" />
        <p className="font-semibold">No orders yet</p>
        <p className="text-xs text-muted-foreground">
          Completed purchases will appear here with printable PDF invoices.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Card
          key={order.id}
          className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="font-semibold text-sm">
              {order.products?.title ?? "Program"}
            </p>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">
              {order.invoice_number ?? order.order_number} •{" "}
              {new Date(order.created_at).toLocaleDateString("en-IN")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-sm">
              {formatINR(order.total_inr)}
            </span>
            <Badge variant={order.status === "paid" ? "profit" : "neutral"}>
              {order.status.toUpperCase()}
            </Badge>
            <a
              href={`/api/invoices/${order.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <Download className="h-3.5 w-3.5 text-gold" />
                Invoice
              </Button>
            </a>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <Badge variant="gold" className="mb-2">
            Billing &amp; Receipts
          </Badge>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Your Invoices
          </h1>
        </div>

        <Suspense
          fallback={
            <Card className="p-8 text-center text-sm text-muted-foreground">
              Loading invoices...
            </Card>
          }
        >
          <InvoicesList />
        </Suspense>
      </div>
    </DashboardShell>
  );
}
