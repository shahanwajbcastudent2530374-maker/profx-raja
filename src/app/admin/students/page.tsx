"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle, Search } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminStudentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");

  const { data } = useQuery({
    queryKey: ["admin-students", search],
    queryFn: async () => {
      const res = await fetch(
        `/api/admin/students?q=${encodeURIComponent(search)}`
      );
      if (!res.ok) return { students: [] };
      return res.json();
    },
  });

  async function toggleBan(userId: string, currentlyBanned: boolean) {
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: currentlyBanned ? "unban" : "ban",
          userId,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(currentlyBanned ? "User unbanned." : "User banned & sessions revoked.");
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
    } catch {
      toast.error("Action failed.");
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              Students &amp; Access Control
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Search students, inspect accounts, and ban/unban policy violators.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full rounded-xl border border-border bg-surface pl-9 pr-3 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <Card className="p-5 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2.5 pr-4">Student</th>
                <th className="py-2.5 pr-4">Phone</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(data?.students ?? []).map(
                (s: {
                  id: string;
                  full_name: string;
                  email: string;
                  phone: string;
                  is_banned: boolean;
                }) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{s.full_name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{s.email}</p>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">{s.phone || "—"}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={s.is_banned ? "loss" : "profit"}>
                        {s.is_banned ? "BANNED" : "ACTIVE"}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => toggleBan(s.id, s.is_banned)}
                      >
                        {s.is_banned ? (
                          <>
                            <CheckCircle className="h-3.5 w-3.5 text-profit" />
                            Unban
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5 text-loss" />
                            Ban
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </AdminShell>
  );
}
