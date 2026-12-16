import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/resend";

const bookSchema = z.object({
  scheduledStartUtc: z.string().datetime(),
  durationMins: z.number().int().min(15).max(120).default(45),
});

const updateSchema = z.object({
  bookingId: z.string().uuid(),
  action: z.enum(["cancel", "reschedule"]),
  newStartUtc: z.string().datetime().optional(),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const [{ data: bookings }, { data: availability }, { data: ents }] =
      await Promise.all([
        admin
          .from("mentorship_bookings")
          .select("*")
          .eq("user_id", user.id)
          .order("scheduled_start_utc", { ascending: true }),
        admin
          .from("mentorship_availability")
          .select("*")
          .eq("is_active", true),
        admin
          .from("user_entitlements")
          .select("id, product_id, products(title, product_types(delivery_kind))")
          .eq("user_id", user.id)
          .eq("status", "active"),
      ]);

    const mentorshipEnt = (ents ?? []).find((e) => {
      const p = e.products as unknown as {
        product_types?: { delivery_kind?: string };
      } | null;
      return p?.product_types?.delivery_kind === "mentorship";
    });

    return NextResponse.json({
      hasMentorshipAccess: Boolean(mentorshipEnt),
      bookings: bookings ?? [],
      availability: availability ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load mentorship" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = bookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: ents } = await admin
      .from("user_entitlements")
      .select("id, product_id, products(product_types(delivery_kind))")
      .eq("user_id", user.id)
      .eq("status", "active");

    const mentorshipEnt = (ents ?? []).find((e) => {
      const p = e.products as unknown as {
        product_types?: { delivery_kind?: string };
      } | null;
      return p?.product_types?.delivery_kind === "mentorship";
    });

    if (!mentorshipEnt) {
      return NextResponse.json(
        { error: "Please purchase a Mentorship package first." },
        { status: 403 }
      );
    }

    const start = new Date(parsed.data.scheduledStartUtc);
    const end = new Date(
      start.getTime() + parsed.data.durationMins * 60 * 1000
    );
    const meetingUrl =
      process.env.MENTORSHIP_DEFAULT_MEET_URL ??
      "https://meet.google.com/profx-raja-mentorship";

    const { data: booking, error } = await admin
      .from("mentorship_bookings")
      .insert({
        entitlement_id: mentorshipEnt.id,
        user_id: user.id,
        product_id: mentorshipEnt.product_id,
        scheduled_start_utc: start.toISOString(),
        scheduled_end_utc: end.toISOString(),
        status: "confirmed",
        meeting_url: meetingUrl,
      })
      .select("*")
      .single();

    if (error) throw error;

    if (user.email) {
      const istString = start.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      });
      await sendEmail({
        to: user.email,
        subject: `Mentorship Slot Confirmed: ${istString} IST`,
        html: `<p>Your 1:1 session is confirmed for <strong>${istString} IST</strong>.</p><p>Meeting Link: <a href="${meetingUrl}">${meetingUrl}</a></p>`,
      }).catch(() => {});
    }

    return NextResponse.json({ booking });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Booking failed" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("mentorship_bookings")
      .select("*")
      .eq("id", parsed.data.bookingId)
      .eq("user_id", user.id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const hoursUntil =
      (new Date(existing.scheduled_start_utc).getTime() - Date.now()) /
      (1000 * 60 * 60);
    if (hoursUntil < 12) {
      return NextResponse.json(
        { error: "Reschedule/cancel is only allowed 12+ hours before slot." },
        { status: 400 }
      );
    }

    if (parsed.data.action === "cancel") {
      await admin
        .from("mentorship_bookings")
        .update({ status: "cancelled" })
        .eq("id", existing.id);
      return NextResponse.json({ updated: true });
    }

    if (!parsed.data.newStartUtc) {
      return NextResponse.json(
        { error: "New slot time is required" },
        { status: 400 }
      );
    }

    const newStart = new Date(parsed.data.newStartUtc);
    const newEnd = new Date(newStart.getTime() + 45 * 60 * 1000);
    await admin
      .from("mentorship_bookings")
      .update({
        scheduled_start_utc: newStart.toISOString(),
        scheduled_end_utc: newEnd.toISOString(),
        status: "rescheduled",
        reschedule_count: (existing.reschedule_count ?? 0) + 1,
      })
      .eq("id", existing.id);

    return NextResponse.json({ updated: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}
