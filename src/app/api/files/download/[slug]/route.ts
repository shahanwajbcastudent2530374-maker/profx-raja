import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("role, is_banned")
      .eq("id", user.id)
      .single();

    if (profile?.is_banned) {
      return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    }

    const { data: product } = await admin
      .from("products")
      .select("id, metadata")
      .eq("slug", slug)
      .single();

    const pdfPath = (product?.metadata as { pdf_path?: string } | null)?.pdf_path;
    if (!product || !pdfPath) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const isAdmin = profile?.role === "admin";
    if (!isAdmin) {
      const { data: ent } = await admin
        .from("user_entitlements")
        .select("id, expires_at")
        .eq("user_id", user.id)
        .eq("product_id", product.id)
        .eq("status", "active")
        .single();

      if (
        !ent ||
        (ent.expires_at && new Date(ent.expires_at).getTime() < Date.now())
      ) {
        return NextResponse.json(
          { error: "Purchase required to download this study material." },
          { status: 403 }
        );
      }
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    await admin.from("security_audit_logs").insert({
      user_id: user.id,
      event_type: "pdf_download",
      resource_id: slug,
      ip_address: ip,
      metadata: { pdf_path: pdfPath },
    });

    // Try Supabase Storage signed URL first; fallback to private_assets on disk
    const { data: signed } = await admin.storage
      .from("protected-files")
      .createSignedUrl(pdfPath, 60, {
        download: "ProFx-Raja-Study-Material.pdf",
      });

    if (signed?.signedUrl) {
      return NextResponse.redirect(signed.signedUrl);
    }

    const localFilePath = path.join(
      process.cwd(),
      "private_assets",
      path.basename(pdfPath)
    );
    if (!fs.existsSync(localFilePath)) {
      return NextResponse.json({ error: "PDF asset missing" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(localFilePath);
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="ProFx-Raja-Study-Material.pdf"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Download failed" },
      { status: 500 }
    );
  }
}
