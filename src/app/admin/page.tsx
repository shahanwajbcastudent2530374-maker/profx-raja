"use client";

import { useQuery } from "@tanstack/react-query";
import { IndianRupee, Receipt, RotateCcw, Users } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const res = await fetch("/api/admin/overview");
      if (!res.ok) throw new Error("Admin access required");
      return res.json();
    },
  });

  const stats = [
    {
      label: "Gross Revenue",
      value: formatINR(data?.grossRevenueInr ?? 0),
      icon: IndianRupee,
    },
    {
      label: "Net Revenue (After Refunds)",
      value: formatINR(data?.netRevenueInr ?? 0),
      icon: IndianRupee,
    },
    {
      label: "Paid Orders",
      value: `${data?.paidOrdersCount ?? 0} / ${data?.totalOrders ?? 0}`,
      icon: Receipt,
    },
    {
      label: "Registered Students",
      value: String(data?.studentCount ?? 0),
      icon: Users,
    },
  ];

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold">
            Sales, Revenue &amp; Profit Overview
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Real-time INR metrics from verified Razorpay orders.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{s.label}</span>
                  <Icon className="h-4 w-4 text-gold" />
                </div>
                <p className="font-[family-name:var(--font-mono)] text-2xl font-bold">
                  {isLoading ? "…" : s.value}
                </p>
              </Card>
            );
          })}
        </div>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Recent Orders
            </h2>
            <Badge variant="neutral">
              <RotateCcw className="h-3 w-3" />
              Refunds: {formatINR(data?.totalRefundsInr ?? 0)}
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data?.recentOrders ?? []).map(
                  (o: {
                    id: string;
                    total_inr: number;
                    status: string;
                    created_at: string;
                    products: { title: string } | null;
                  }) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-4 font-medium">
                        {o.products?.title ?? "Program"}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {formatINR(o.total_inr)}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={o.status === "paid" ? "profit" : "neutral"}>
                          {o.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {new Date(o.created_at).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminShell>
  );
}
