import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";

const actionSchema = z.object({
  action: z.enum(["ban", "unban", "grant_product", "revoke_product"]),
  userId: z.string().uuid(),
  productId: z.string().uuid().optional(),
  reason: z.string().optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  let query = auth.admin
    .from("profiles")
    .select("id, full_name, email, phone, role, is_banned, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (q) {
    query = query.or(`email.ilike.%${q}%,full_name.ilike.%${q}%,phone.ilike.%${q}%`);
  }

  const { data } = await query;
  return NextResponse.json({ students: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (parsed.data.action === "ban" || parsed.data.action === "unban") {
    const isBanned = parsed.data.action === "ban";
    await auth.admin
      .from("profiles")
      .update({ is_banned: isBanned, ban_reason: parsed.data.reason ?? null })
      .eq("id", parsed.data.userId);

    if (isBanned) {
      await auth.admin
        .from("user_sessions")
        .update({ is_revoked: true, revoked_reason: "User banned by admin" })
        .eq("user_id", parsed.data.userId);
    }
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "grant_product" && parsed.data.productId) {
    await auth.admin.from("user_entitlements").upsert(
      {
        user_id: parsed.data.userId,
        product_id: parsed.data.productId,
        status: "active",
        granted_by: auth.user.id,
      },
      { onConflict: "user_id,product_id" }
    );
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "revoke_product" && parsed.data.productId) {
    await auth.admin
      .from("user_entitlements")
      .update({ status: "revoked" })
      .eq("user_id", parsed.data.userId)
      .eq("product_id", parsed.data.productId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Missing productId" }, { status: 400 });
}
