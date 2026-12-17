import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Lock,
  PlayCircle,
  ShieldCheck,
  Star,
} from "lucide-react";
import { PRODUCTS } from "@/data/catalog";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { StickyMobileCTA } from "@/components/marketing/sticky-mobile-cta";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.title,
    description: product.subtitle,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const discountPct =
    product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr
      ? Math.round(
          ((product.compareAtPriceInr - product.priceInr) /
            product.compareAtPriceInr) *
            100
        )
      : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": product.deliveryKind === "course" ? "Course" : "Product",
    name: product.title,
    description: product.subtitle,
    provider: {
      "@type": "Organization",
      name: "ProFx Raja",
      sameAs: "https://www.youtube.com/@Profx_Raja",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.priceInr,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-gold transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          All Courses &amp; Tools
        </Link>

        <div className="grid gap-10 lg:grid-cols-3">
          {/* Left Main Content */}
          <div className="lg:col-span-2 min-w-0 space-y-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant="gold">{product.typeName}</Badge>
                {discountPct > 0 && (
                  <Badge variant="profit">Save {discountPct}%</Badge>
                )}
                <Badge variant="neutral">{product.level}</Badge>
              </div>
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
                {product.title}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed">
                {product.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-gold" />
                  {product.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-gold" />
                  {product.language}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-profit" />
                  DRM &amp; Forensic Protected
                </span>
              </div>
            </div>

            {/* Overview */}
            <Card className="p-6 sm:p-8 space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                What You Will Learn
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {product.description}
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 pt-2">
                {product.outcomes.map((o, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Curriculum Preview */}
            {product.curriculum && product.curriculum.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  Course Curriculum
                </h2>
                <div className="space-y-4">
                  {product.curriculum.map((mod) => (
                    <Card key={mod.id} className="overflow-hidden">
                      <div className="bg-surface-elevated/70 px-5 py-3.5 border-b border-border font-semibold text-sm sm:text-base">
                        {mod.title}
                      </div>
                      <ul className="divide-y divide-border">
                        {mod.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {lesson.type === "pdf" ? (
                                <FileText className="h-4 w-4 text-gold shrink-0" />
                              ) : lesson.isFreePreview ? (
                                <PlayCircle className="h-4 w-4 text-profit shrink-0" />
                              ) : (
                                <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                              )}
                              <span className="truncate">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {lesson.isFreePreview && (
                                <Badge variant="profit" className="text-[10px]">
                                  Free Preview
                                </Badge>
                              )}
                              <span className="font-[family-name:var(--font-mono)] text-xs text-muted-foreground">
                                {lesson.duration}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {product.reviews.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  Student Reviews
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {product.reviews.map((rev) => (
                    <Card key={rev.id} className="p-5 space-y-3">
                      <div className="flex items-center gap-1 text-gold">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                      <p className="text-xs font-semibold">
                        {rev.author} • {rev.city} ({rev.date})
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* FAQs */}
            {product.faqs.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                  Program FAQs
                </h2>
                <FAQAccordion items={product.faqs} />
              </div>
            )}
          </div>

          {/* Right Sticky Purchase Card */}
          <div className="lg:col-span-1 min-w-0">
            <Card className="sticky top-24 p-6 space-y-6 border-gold/30 shadow-lg shadow-gold/5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  One-Time Payment (No Hidden Fees)
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-[family-name:var(--font-mono)] text-4xl font-bold">
                    {formatINR(product.priceInr)}
                  </span>
                  {product.compareAtPriceInr && (
                    <span className="font-[family-name:var(--font-mono)] text-base text-muted-foreground line-through">
                      {formatINR(product.compareAtPriceInr)}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 border-y border-border py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  What&apos;s Included
                </p>
                {product.includes.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {product.requiresTvUsername && (
                <div className="rounded-xl bg-gold-soft border border-gold/25 p-3 text-xs text-foreground">
                  <strong>TradingView Required:</strong> You&apos;ll enter your TradingView username at checkout for invite-only script activation.
                </div>
              )}

              <Link
                href={`/checkout/${product.slug}`}
                className={buttonVariants({
                  variant: "gold",
                  size: "lg",
                  className: "w-full",
                })}
              >
                Buy Now • {formatINR(product.priceInr)}
              </Link>
              <p className="text-[11px] text-center text-muted-foreground">
                Direct UPI / QR (0% Fee) or Razorpay • Instant access after verification.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <StickyMobileCTA
        href={`/checkout/${product.slug}`}
        label={`Buy • ${formatINR(product.priceInr)}`}
        sublabel={product.title}
      />
    </>
  );
}
