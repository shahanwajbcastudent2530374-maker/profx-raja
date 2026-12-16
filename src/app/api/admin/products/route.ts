import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth/require-admin";

const createTypeSchema = z.object({
  kind: z.literal("product_type"),
  slug: z.string().trim().min(2),
  name: z.string().trim().min(2),
  deliveryKind: z.enum([
    "course",
    "strategy_bundle",
    "indicator_tv",
    "indicator_mt",
    "mentorship",
    "bundle",
    "custom",
  ]),
  requiresTvUsername: z.boolean().default(false),
  hasCurriculum: z.boolean().default(false),
});

const createProductSchema = z.object({
  kind: z.literal("product"),
  productTypeId: z.string().uuid(),
  slug: z.string().trim().min(2),
  title: z.string().trim().min(2),
  subtitle: z.string().default(""),
  priceInr: z.number().int().min(0),
});

const createLessonSchema = z.object({
  kind: z.literal("lesson"),
  moduleId: z.string().uuid(),
  title: z.string().trim().min(2),
  videoProvider: z.enum(["vdocipher", "bunny"]),
  videoId: z.string().trim().min(1),
  durationSeconds: z.number().int().min(0).default(0),
  isFreePreview: z.boolean().default(false),
});

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const [{ data: productTypes }, { data: products }, { data: modules }] =
    await Promise.all([
      auth.admin.from("product_types").select("*").order("sort_order"),
      auth.admin
        .from("products")
        .select("*, product_types(name, delivery_kind)")
        .order("created_at", { ascending: false }),
      auth.admin
        .from("modules")
        .select("id, title, courses(products(title))")
        .order("sort_order"),
    ]);

  return NextResponse.json({
    productTypes: productTypes ?? [],
    products: products ?? [],
    modules: modules ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminUser();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();

  if (body.kind === "product_type") {
    const parsed = createTypeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { data, error } = await auth.admin
      .from("product_types")
      .insert({
        slug: parsed.data.slug.toLowerCase(),
        name: parsed.data.name,
        delivery_kind: parsed.data.deliveryKind,
        requires_tv_username: parsed.data.requiresTvUsername,
        has_curriculum: parsed.data.hasCurriculum,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ productType: data });
  }

  if (body.kind === "product") {
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { data, error } = await auth.admin
      .from("products")
      .insert({
        product_type_id: parsed.data.productTypeId,
        slug: parsed.data.slug.toLowerCase(),
        title: parsed.data.title,
        subtitle: parsed.data.subtitle,
        price_inr: parsed.data.priceInr,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ product: data });
  }

  if (body.kind === "lesson") {
    const parsed = createLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { data, error } = await auth.admin
      .from("lessons")
      .insert({
        module_id: parsed.data.moduleId,
        title: parsed.data.title,
        video_provider: parsed.data.videoProvider,
        video_id: parsed.data.videoId,
        duration_seconds: parsed.data.durationSeconds,
        is_free_preview: parsed.data.isFreePreview,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ lesson: data });
  }

  return NextResponse.json({ error: "Unknown action kind" }, { status: 400 });
}
