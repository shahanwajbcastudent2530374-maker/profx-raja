import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { enforceDeviceSession } from "@/lib/security/session";

const sessionSchema = z.object({
  deviceFingerprint: z.string().min(4).max(128),
  deviceLabel: z.string().min(2).max(100),
});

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
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const userAgent = request.headers.get("user-agent") ?? null;

    const result = await enforceDeviceSession({
      userId: user.id,
      deviceFingerprint: parsed.data.deviceFingerprint,
      deviceLabel: parsed.data.deviceLabel,
      ipAddress,
      userAgent,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Session error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("id");
    if (!sessionId) {
      return NextResponse.json({ error: "Session ID required" }, { status: 400 });
    }

    const admin = createAdminClient();
    await admin
      .from("user_sessions")
      .update({
        is_revoked: true,
        revoked_reason: "Revoked by user from settings",
      })
      .eq("id", sessionId)
      .eq("user_id", user.id);

    return NextResponse.json({ revoked: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not revoke session" },
      { status: 500 }
    );
  }
}
