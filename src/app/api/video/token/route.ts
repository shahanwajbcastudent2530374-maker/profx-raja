import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateDrmPlaybackToken } from "@/lib/drm/provider";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceDeviceSession } from "@/lib/security/session";

const requestSchema = z.object({
  lessonId: z.string().min(1),
  courseSlug: z.string().min(1),
  deviceFingerprint: z.string().min(4).max(128).default("web-default"),
  deviceLabel: z.string().max(100).default("Web Browser"),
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

    const rl = checkRateLimit({
      key: `video_token:${user.id}`,
      limit: 20,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many playback requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("full_name, email, phone, is_banned")
      .eq("id", user.id)
      .single();

    if (profile?.is_banned) {
      return NextResponse.json(
        { error: "Account suspended due to policy violation." },
        { status: 403 }
      );
    }

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    const userAgent = request.headers.get("user-agent") ?? null;

    await enforceDeviceSession({
      userId: user.id,
      deviceFingerprint: parsed.data.deviceFingerprint,
      deviceLabel: parsed.data.deviceLabel,
      ipAddress,
      userAgent,
    });

    // Check product & entitlement
    const { data: product } = await admin
      .from("products")
      .select("id")
      .eq("slug", parsed.data.courseSlug)
      .single();

    let hasAccess = false;
    if (product) {
      const { data: entitlement } = await admin
        .from("user_entitlements")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .eq("status", "active")
        .single();

      if (
        entitlement &&
        (!entitlement.expires_at ||
          new Date(entitlement.expires_at).getTime() > Date.now())
      ) {
        hasAccess = true;
      }
    }

    const { data: lesson } = await admin
      .from("lessons")
      .select("id, video_provider, video_id, is_free_preview")
      .eq("id", parsed.data.lessonId)
      .single();

    if (!hasAccess && !lesson?.is_free_preview) {
      return NextResponse.json(
        { error: "You do not own this course yet." },
        { status: 403 }
      );
    }

    const watermarkText = [
      profile?.full_name || "Student",
      profile?.email || user.email || "",
      profile?.phone || "",
    ]
      .filter(Boolean)
      .join(" • ");

    await admin.from("security_audit_logs").insert({
      user_id: user.id,
      event_type: "video_play",
      resource_id: parsed.data.lessonId,
      ip_address: ipAddress,
      device_fingerprint: parsed.data.deviceFingerprint,
      metadata: { course_slug: parsed.data.courseSlug },
    });

    const token = await generateDrmPlaybackToken({
      provider: (lesson?.video_provider as "vdocipher" | "bunny") ?? "vdocipher",
      videoId: lesson?.video_id ?? "",
      watermarkText,
    });

    return NextResponse.json({
      ...token,
      watermarkText,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Playback token error" },
      { status: 500 }
    );
  }
}
