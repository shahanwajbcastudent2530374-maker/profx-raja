"use client";

import * as React from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminBroadcastPage() {
  const [segment, setSegment] = React.useState<"all_students" | "paid_students">(
    "paid_students"
  );
  const [subject, setSubject] = React.useState("");
  const [html, setHtml] = React.useState("");
  const [sending, setSending] = React.useState(false);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/admin/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segment, subject, html }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(`Broadcast queued for ${json.recipientCount} recipients.`);
      setSubject("");
      setHtml("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Broadcast failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Email Broadcast
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Send announcements or new module updates via Resend to student segments.
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5">Audience Segment</label>
              <select
                value={segment}
                onChange={(e) =>
                  setSegment(e.target.value as "all_students" | "paid_students")
                }
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
              >
                <option value="paid_students">Paid Students Only</option>
                <option value="all_students">All Registered Students</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Subject *</label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. New XAUUSD Case Study Uploaded!"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Email Body (HTML or Text) *</label>
              <textarea
                required
                rows={6}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="<p>Hi Traders, ...</p>"
                className="w-full rounded-xl border border-border bg-background p-3.5 text-sm font-mono"
              />
            </div>
            <Button type="submit" variant="gold" disabled={sending}>
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send Broadcast"}
            </Button>
          </form>
        </Card>
      </div>
    </AdminShell>
  );
}
