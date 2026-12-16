import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { sendEmail } from "@/lib/email/resend";

const broadcastSchema = z.object({
  segment: z.enum(["all_students", "paid_students"]),
  subject: z.string().trim().min(3),
  html: z.string().trim().min(5),
});

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = broadcastSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid broadcast payload" }, { status: 400 });
  }

  let emails: string[] = [];
  if (parsed.data.segment === "all_students") {
    const { data } = await auth.admin
      .from("profiles")
      .select("email")
      .eq("is_banned", false);
    emails = (data ?? []).map((p) => p.email).filter(Boolean);
  } else {
    const { data } = await auth.admin
      .from("user_entitlements")
      .select("profiles(email)")
      .eq("status", "active");
    emails = Array.from(
      new Set(
        (data ?? [])
          .map((e) => (e.profiles as { email?: string } | null)?.email ?? "")
          .filter(Boolean)
      )
    );
  }

  let sentCount = 0;
  for (const to of emails) {
    await sendEmail({
      to,
      subject: parsed.data.subject,
      html: parsed.data.html,
    }).catch(() => {});
    sentCount++;
  }

  return NextResponse.json({ ok: true, recipientCount: sentCount });
}
