"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminIndicatorsPage() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["admin-indicators"],
    queryFn: async () => {
      const res = await fetch("/api/admin/indicators");
      if (!res.ok) return { requests: [] };
      return res.json();
    },
  });

  async function updateStatus(requestId: string, status: "granted" | "revoked") {
    try {
      const res = await fetch("/api/admin/indicators", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, status }),
      });
      if (!res.ok) throw new Error();
      toast.success(
        status === "granted"
          ? "Access marked GRANTED & email sent to customer!"
          : "Access revoked."
      );
      queryClient.invalidateQueries({ queryKey: ["admin-indicators"] });
    } catch {
      toast.error("Could not update indicator status.");
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            TradingView Invite-Only Queue
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Add the username in TradingView, then click &ldquo;Grant&rdquo; to auto-notify the customer via email.
          </p>
        </div>

        <Card className="p-5 space-y-3">
          {(data?.requests ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No pending TradingView requests.
            </p>
          ) : (
            (data?.requests ?? []).map(
              (r: {
                id: string;
                tradingview_username: string;
                status: string;
                profiles: { email: string } | null;
                products: { title: string } | null;
              }) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background p-4"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-gold">
                      @{r.tradingview_username}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {r.products?.title} • {r.profiles?.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={r.status === "granted" ? "profit" : "gold"}>
                      {r.status.toUpperCase()}
                    </Badge>
                    {r.status !== "granted" && (
                      <Button
                        type="button"
                        variant="gold"
                        size="sm"
                        onClick={() => updateStatus(r.id, "granted")}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Grant
                      </Button>
                    )}
                    {r.status !== "revoked" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatus(r.id, "revoked")}
                      >
                        <X className="h-3.5 w-3.5 text-loss" />
                        Revoke
                      </Button>
                    )}
                  </div>
                </div>
              )
            )
          )}
        </Card>
      </div>
    </AdminShell>
  );
}
