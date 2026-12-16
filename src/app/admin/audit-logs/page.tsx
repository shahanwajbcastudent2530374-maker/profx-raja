import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

async function AuditLogsTable() {
  let logs: Array<{
    id: string;
    event_type: string;
    resource_id: string | null;
    ip_address: string | null;
    created_at: string;
    profiles: { email: string } | null;
  }> = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("security_audit_logs")
      .select("id, event_type, resource_id, ip_address, created_at, profiles(email)")
      .order("created_at", { ascending: false })
      .limit(100);
    logs = (data as unknown as typeof logs) ?? [];
  }

  return (
    <Card className="p-5 overflow-x-auto">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="py-2.5 pr-4">Event</th>
            <th className="py-2.5 pr-4">User</th>
            <th className="py-2.5 pr-4">IP Address</th>
            <th className="py-2.5">Timestamp</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {logs.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-8 text-center text-muted-foreground">
                No security audit events recorded yet.
              </td>
            </tr>
          ) : (
            logs.map((l) => (
              <tr key={l.id}>
                <td className="py-2.5 pr-4">
                  <Badge
                    variant={l.event_type === "video_play" ? "neutral" : "loss"}
                  >
                    {l.event_type}
                  </Badge>
                </td>
                <td className="py-2.5 pr-4 text-xs">
                  {l.profiles?.email ?? "—"}
                </td>
                <td className="py-2.5 pr-4 font-mono text-xs">
                  {l.ip_address ?? "—"}
                </td>
                <td className="py-2.5 text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleString("en-IN")}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </Card>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Security &amp; Playback Audit Logs
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Tracks video playback, 2-device evictions, devtools detection, and blocked capture shortcuts.
          </p>
        </div>

        <Suspense
          fallback={
            <Card className="p-8 text-center text-sm text-muted-foreground">
              Loading audit logs...
            </Card>
          }
        >
          <AuditLogsTable />
        </Suspense>
      </div>
    </AdminShell>
  );
}
