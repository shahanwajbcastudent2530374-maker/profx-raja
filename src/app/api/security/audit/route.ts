import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const auditSchema = z.object({
  eventType: z.enum([
    "devtools_detected",
    "tab_blur",
    "print_attempt",
    "context_menu",
    "shortcut_blocked",
  ]),
  resourceId: z.string().max(128).optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true });
    }

    const rl = checkRateLimit({
      key: `audit:${user.id}`,
      limit: 30,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await request.json();
    const parsed = auditSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid audit event" }, { status: 400 });
    }

    const admin = createAdminClient();
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;

    await admin.from("security_audit_logs").insert({
      user_id: user.id,
      event_type: parsed.data.eventType,
      resource_id: parsed.data.resourceId ?? null,
      ip_address: ip,
    });

    return NextResponse.json({ logged: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
