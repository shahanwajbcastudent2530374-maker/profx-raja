import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { sendIndicatorGrantedEmail } from "@/lib/email/resend";

const updateSchema = z.object({
  requestId: z.string().uuid(),
  status: z.enum(["granted", "revoked"]),
});

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { data } = await auth.admin
    .from("indicator_access_requests")
    .select("*, profiles(full_name, email, phone), products(title)")
    .order("created_at", { ascending: false });

  return NextResponse.json({ requests: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { data: reqRow } = await auth.admin
    .from("indicator_access_requests")
    .select("*, profiles(email), products(title)")
    .eq("id", parsed.data.requestId)
    .single();

  if (!reqRow) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  await auth.admin
    .from("indicator_access_requests")
    .update({
      status: parsed.data.status,
      granted_by: auth.user.id,
      granted_at: parsed.data.status === "granted" ? new Date().toISOString() : null,
    })
    .eq("id", reqRow.id);

  if (parsed.data.status === "granted") {
    const email = (reqRow.profiles as { email?: string } | null)?.email;
    const title =
      (reqRow.products as { title?: string } | null)?.title ??
      "ProFx Raja Indicator";
    if (email) {
      await sendIndicatorGrantedEmail({
        to: email,
        tradingviewUsername: reqRow.tradingview_username,
        productTitle: title,
      }).catch(() => {});
    }
  }

  return NextResponse.json({ updated: true });
}
