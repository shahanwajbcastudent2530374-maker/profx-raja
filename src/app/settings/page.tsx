"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface DeviceSession {
  id: string;
  device_label: string;
  ip_address: string | null;
  last_active_at: string;
}

export default function SettingsPage() {
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["account-settings"],
    queryFn: async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return { profile: null, sessions: [] as DeviceSession[] };

        const [{ data: prof }, { data: sess }] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, email, phone")
            .eq("id", user.id)
            .single(),
          supabase
            .from("user_sessions")
            .select("id, device_label, ip_address, last_active_at")
            .eq("user_id", user.id)
            .eq("is_revoked", false)
            .order("last_active_at", { ascending: false }),
        ]);

        return {
          profile: prof ?? null,
          sessions: (sess ?? []) as DeviceSession[],
        };
      } catch {
        return { profile: null, sessions: [] as DeviceSession[] };
      }
    },
  });

  const profile = data?.profile ?? null;
  const sessions = data?.sessions ?? [];

  async function handleRevoke(id: string) {
    try {
      const res = await fetch(`/api/auth/session?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      toast.success("Device session revoked.");
      queryClient.invalidateQueries({ queryKey: ["account-settings"] });
    } catch {
      toast.error("Could not revoke device.");
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div>
          <Badge variant="gold" className="mb-2">
            Account Security
          </Badge>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Profile &amp; Active Devices
          </h1>
        </div>

        <Card className="p-6 space-y-3">
          <h2 className="font-semibold text-base">Student Details</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium">{profile?.full_name || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="font-medium">{profile?.email || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Phone (Watermark ID)</p>
              <p className="font-medium font-mono">{profile?.phone || "—"}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base">
                Active Devices ({sessions.length} / 2 Max)
              </h2>
              <p className="text-xs text-muted-foreground">
                Logging in on a 3rd device automatically logs out your oldest session.
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-profit" />
          </div>

          {sessions.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No active device sessions recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Laptop className="h-4 w-4 text-gold shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {s.device_label}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        IP: {s.ip_address ?? "Unknown"} • Last active:{" "}
                        {new Date(s.last_active_at).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRevoke(s.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-loss" />
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}
