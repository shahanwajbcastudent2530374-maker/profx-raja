import { notFound } from "next/navigation";
import { PRODUCTS } from "@/data/catalog";
import { LessonPlayerClient } from "@/components/player/lesson-player-client";

export function generateStaticParams() {
  const params: { courseSlug: string; lessonId: string }[] = [];
  for (const p of PRODUCTS) {
    for (const mod of p.curriculum ?? []) {
      for (const l of mod.lessons) {
        params.push({ courseSlug: p.slug, lessonId: l.id });
      }
    }
  }
  return params;
}

export default async function LearnLessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonId: string }>;
}) {
  const { courseSlug, lessonId } = await params;
  const product = PRODUCTS.find((p) => p.slug === courseSlug);
  if (!product) notFound();

  return <LessonPlayerClient product={product} lessonId={lessonId} />;
}
