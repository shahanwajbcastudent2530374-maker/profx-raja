"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function OrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  if (status !== "pending" && status !== "created") {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  async function handleAction(action: "approve" | "reject") {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Action failed");
      toast.success(
        action === "approve"
          ? "Order approved & access unlocked!"
          : "Order rejected."
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        variant="gold"
        size="sm"
        disabled={loading}
        onClick={() => handleAction("approve")}
      >
        <Check className="h-3.5 w-3.5" />
        Approve
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => handleAction("reject")}
      >
        <X className="h-3.5 w-3.5 text-loss" />
      </Button>
    </div>
  );
}
