"use client";

import * as React from "react";
import { LifeBuoy, Send } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SupportPage() {
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in first.");

      const { data: ticket, error } = await supabase
        .from("support_tickets")
        .insert({ user_id: user.id, subject: subject.trim() })
        .select("id")
        .single();
      if (error) throw error;

      await supabase.from("ticket_messages").insert({
        ticket_id: ticket.id,
        sender_id: user.id,
        message: message.trim(),
      });

      setSubject("");
      setMessage("");
      toast.success("Support ticket created! Our team will reply within 24h IST.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit ticket.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <Badge variant="gold" className="mb-2">
            Student Helpdesk
          </Badge>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Support Tickets
          </h1>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <LifeBuoy className="h-4 w-4 text-gold" />
              Raise a New Ticket
            </div>
            <div>
              <label htmlFor="t-sub" className="block text-xs font-medium mb-1.5">
                Subject *
              </label>
              <input
                id="t-sub"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. TradingView access / Lesson playback issue"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="t-msg" className="block text-xs font-medium mb-1.5">
                Details *
              </label>
              <textarea
                id="t-msg"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue or share your Order ID..."
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>
            <Button type="submit" variant="gold" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Ticket"}
            </Button>
          </form>
        </Card>
      </div>
    </DashboardShell>
  );
}
