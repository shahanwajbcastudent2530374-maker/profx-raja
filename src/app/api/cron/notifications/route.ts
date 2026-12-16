import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail, sendMentorshipReminderEmail } from "@/lib/email/resend";

/**
 * Cron endpoint (protected by CRON_SECRET) for:
 * 1. 24h & 1h mentorship reminders
 * 2. Abandoned checkout recovery emails (> 1h old, status = 'created')
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = Date.now();
  let remindersSent = 0;
  let recoverySent = 0;

  // 1. Mentorship reminders
  const { data: upcoming } = await admin
    .from("mentorship_bookings")
    .select("*, profiles(email)")
    .in("status", ["confirmed", "rescheduled"])
    .gt("scheduled_start_utc", new Date(now).toISOString());

  for (const b of upcoming ?? []) {
    const email = (b.profiles as { email?: string } | null)?.email;
    if (!email) continue;
    const diffHours =
      (new Date(b.scheduled_start_utc).getTime() - now) / (1000 * 60 * 60);
    const ist = new Date(b.scheduled_start_utc).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    if (diffHours <= 24 && diffHours > 1.5 && !b.reminder_24h_sent) {
      await sendMentorshipReminderEmail({
        to: email,
        whenLabel: "24 hours",
        scheduledIst: ist,
        meetingUrl: b.meeting_url ?? "#",
      }).catch(() => {});
      await admin
        .from("mentorship_bookings")
        .update({ reminder_24h_sent: true })
        .eq("id", b.id);
      remindersSent++;
    } else if (diffHours <= 1.2 && diffHours > 0 && !b.reminder_1h_sent) {
      await sendMentorshipReminderEmail({
        to: email,
        whenLabel: "1 hour",
        scheduledIst: ist,
        meetingUrl: b.meeting_url ?? "#",
      }).catch(() => {});
      await admin
        .from("mentorship_bookings")
        .update({ reminder_1h_sent: true })
        .eq("id", b.id);
      remindersSent++;
    }
  }

  // 2. Abandoned checkout recovery (> 1h old)
  const oneHourAgo = new Date(now - 60 * 60 * 1000).toISOString();
  const { data: abandoned } = await admin
    .from("orders")
    .select("id, total_inr, profiles(email, full_name), products(title, slug)")
    .eq("status", "created")
    .is("abandoned_email_sent_at", null)
    .lt("created_at", oneHourAgo)
    .limit(20);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  for (const o of abandoned ?? []) {
    const prof = o.profiles as { email?: string; full_name?: string } | null;
    const prod = o.products as { title?: string; slug?: string } | null;
    if (!prof?.email || !prod?.slug) continue;

    await sendEmail({
      to: prof.email,
      subject: `Complete your enrollment: ${prod.title}`,
      html: `<p>Hi ${prof.full_name || "Trader"},</p><p>You left <strong>${prod.title}</strong> (₹${o.total_inr}) in checkout. Resume anytime: <a href="${appUrl}/checkout/${prod.slug}">Complete Enrollment</a></p>`,
    }).catch(() => {});

    await admin
      .from("orders")
      .update({ abandoned_email_sent_at: new Date().toISOString() })
      .eq("id", o.id);
    recoverySent++;
  }

  return NextResponse.json({ ok: true, remindersSent, recoverySent });
}
