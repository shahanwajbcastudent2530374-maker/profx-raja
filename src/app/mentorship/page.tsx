"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Clock, Video, XCircle } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function MentorshipPage() {
  const queryClient = useQueryClient();
  const [slotDateTime, setSlotDateTime] = React.useState("");
  const [booking, setBooking] = React.useState(false);

  const { data } = useQuery({
    queryKey: ["student-mentorship"],
    queryFn: async () => {
      const res = await fetch("/api/mentorship/book");
      if (!res.ok) return { hasMentorshipAccess: false, bookings: [], availability: [] };
      return res.json();
    },
  });

  const hasAccess = Boolean(data?.hasMentorshipAccess);
  const bookings = (data?.bookings ?? []) as Array<{
    id: string;
    scheduled_start_utc: string;
    status: string;
    meeting_url: string | null;
  }>;

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!slotDateTime) return;
    setBooking(true);
    try {
      const iso = new Date(`${slotDateTime}:00+05:30`).toISOString();
      const res = await fetch("/api/mentorship/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledStartUtc: iso, durationMins: 45 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Booking failed");
      toast.success("1:1 Mentorship slot booked! Confirmation email sent.");
      setSlotDateTime("");
      queryClient.invalidateQueries({ queryKey: ["student-mentorship"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setBooking(false);
    }
  }

  async function handleCancel(bookingId: string) {
    try {
      const res = await fetch("/api/mentorship/book", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, action: "cancel" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Cancel failed");
      toast.success("Booking cancelled.");
      queryClient.invalidateQueries({ queryKey: ["student-mentorship"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel.");
    }
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <Badge variant="gold" className="mb-2">
            IST Slot Booking
          </Badge>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            1:1 &amp; Cohort Mentorship
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            All slots are scheduled in Indian Standard Time (IST). Automated reminders are sent 24h and 1h before your call.
          </p>
        </div>

        {!hasAccess ? (
          <Card className="p-8 text-center space-y-4">
            <Calendar className="h-10 w-10 text-gold mx-auto" />
            <div>
              <p className="font-semibold">No active Mentorship package</p>
              <p className="text-xs text-muted-foreground mt-1">
                Book 4 personal journal &amp; execution audit sessions with ProFx Raja.
              </p>
            </div>
            <Link href="/products/profx-raja-1on1-mentorship">
              <Button variant="gold" size="sm">
                View Mentorship Program
              </Button>
            </Link>
          </Card>
        ) : (
          <Card className="p-6">
            <form onSubmit={handleBook} className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <label htmlFor="m-slot" className="block text-xs font-medium mb-1.5">
                  Select Date &amp; Time (IST)
                </label>
                <input
                  id="m-slot"
                  type="datetime-local"
                  required
                  value={slotDateTime}
                  onChange={(e) => setSlotDateTime(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <Button type="submit" variant="gold" disabled={booking}>
                {booking ? "Booking..." : "Confirm Slot"}
              </Button>
            </form>
          </Card>
        )}

        {bookings.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-semibold text-base">Your Scheduled Sessions</h2>
            {bookings.map((b) => (
              <Card key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gold shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">
                      {new Date(b.scheduled_start_utc).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })}{" "}
                      IST
                    </p>
                    <Badge variant={b.status === "cancelled" ? "loss" : "profit"} className="mt-1">
                      {b.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {b.meeting_url && b.status !== "cancelled" && (
                    <a href={b.meeting_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="gold" size="sm">
                        <Video className="h-3.5 w-3.5" />
                        Join Call
                      </Button>
                    </a>
                  )}
                  {b.status !== "cancelled" && (
                    <Button variant="outline" size="sm" onClick={() => handleCancel(b.id)}>
                      <XCircle className="h-3.5 w-3.5 text-loss" />
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
