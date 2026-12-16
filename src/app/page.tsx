import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { YouTubeIcon } from "@/components/ui/social-icons";
import { PRODUCTS, TESTIMONIALS, GENERAL_FAQS } from "@/data/catalog";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HeroChartBg } from "@/components/marketing/hero-chart-bg";
import { HeroTerminalCard } from "@/components/marketing/hero-terminal-card";
import { ProductCard } from "@/components/marketing/product-card";
import { FAQAccordion } from "@/components/marketing/faq-accordion";
import { StickyMobileCTA } from "@/components/marketing/sticky-mobile-cta";
import { MotionReveal } from "@/components/ui/motion";

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured).slice(0, 3);
  const bundleProduct = PRODUCTS.find((p) => p.slug === "profx-complete-trader-bundle");

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border bg-background hero-ambient">
        <HeroChartBg />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <Badge variant="gold" className="mb-5">
                <Sparkles className="h-3.5 w-3.5" />
                Hindi + English • Built for Indian Retail Traders
              </Badge>

              <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.4rem] leading-[1.08]">
                Trade Like Institutions.{" "}
                <span className="text-gold-gradient">Master SMC &amp; Price Action</span>{" "}
                Without Guesswork.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                Learn structured Smart Money Concepts (CHoCH, Inducement, Order Blocks, FVG) and strict risk management on{" "}
                <strong className="text-foreground">XAUUSD &amp; Forex</strong>. Clear Hinglish lessons, rule-based TradingView tools, and 1:1 journal mentorship.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Link href="/products">
                  <Button variant="gold" size="lg" className="w-full sm:w-auto">
                    Explore Courses &amp; Tools
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/resources">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto bg-surface/90">
                    <PlayCircle className="h-4 w-4 text-gold" />
                    Get Free SMC Checklist
                  </Button>
                </Link>
              </div>

              {/* Social Proof Strip */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-border/80 pt-7 max-w-2xl">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <YouTubeIcon className="h-4 w-4 text-loss" />
                    <span>500+ Traders</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    @Profx_Raja on YouTube (39+ videos)
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Send className="h-4 w-4 text-gold" />
                    <span>Active Community</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    t.me/Profx_Raja daily chart breakdowns
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <ShieldCheck className="h-4 w-4 text-profit" />
                    <span>Zero Fake Hype</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Pure structure, liquidity &amp; 1% risk rules
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroTerminalCard />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="neutral" className="mb-3">
                Structured Learning
              </Badge>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
                Featured Courses, Indicators &amp; Mentorship
              </h2>
              <p className="mt-2 text-muted-foreground max-w-2xl">
                Step-by-step programs designed for mobile and desktop learning, with instant INR checkout via UPI, Cards &amp; Netbanking.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline shrink-0"
            >
              View all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </MotionReveal>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product, i) => (
            <MotionReveal key={product.id} delay={i * 0.08}>
              <ProductCard product={product} />
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* 3. BUNDLE OFFER HIGHLIGHT */}
      {bundleProduct && (
        <section className="border-y border-border bg-surface/60">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <MotionReveal>
              <div className="glass-panel rounded-3xl p-6 sm:p-10 lg:p-12 border border-gold/35 shadow-xl shadow-gold/5">
              <div className="grid gap-8 lg:grid-cols-5 lg:items-center">
                <div className="lg:col-span-3 space-y-4">
                  <Badge variant="gold">
                    <Award className="h-3.5 w-3.5" />
                    {bundleProduct.badge}
                  </Badge>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-bold tracking-tight">
                    {bundleProduct.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {bundleProduct.description}
                  </p>
                  <ul className="grid sm:grid-cols-2 gap-2.5 pt-2">
                    {bundleProduct.includes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-2 rounded-2xl border border-border bg-background p-6 space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Limited-Time Launch Price
                    </p>
                    <div className="mt-2 flex items-baseline gap-3">
                      <span className="font-[family-name:var(--font-mono)] text-4xl font-bold text-foreground">
                        {formatINR(bundleProduct.priceInr)}
                      </span>
                      {bundleProduct.compareAtPriceInr && (
                        <span className="font-[family-name:var(--font-mono)] text-base text-muted-foreground line-through">
                          {formatINR(bundleProduct.compareAtPriceInr)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-profit font-medium">
                      You save ₹4,498 compared to buying separately
                    </p>
                  </div>

                  <Link href={`/products/${bundleProduct.slug}`} className="block">
                    <Button variant="gold" size="lg" className="w-full">
                      Get Complete Bundle
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <p className="text-center text-[11px] text-muted-foreground">
                    Instant access • Forensic DRM protection • 2 devices max
                  </p>
                </div>
              </div>
              </div>
            </MotionReveal>
          </div>
        </section>
      )}

      {/* 4. MENTOR BIO */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-5">
            <Badge variant="neutral">Meet Your Mentor</Badge>
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
              Built by <span className="text-gold">ProFx Raja</span> for Disciplined Execution
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Started with a simple mission on YouTube (@Profx_Raja): strip away confusing indicator clutter and teach Indian retail traders how institutional liquidity, HTF-to-LTF alignment, and strict risk rules actually work on XAUUSD and major FX pairs.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2">
              <Card className="p-4 text-center">
                <TrendingUp className="h-5 w-5 text-gold mx-auto mb-1.5" />
                <p className="font-[family-name:var(--font-display)] font-bold text-lg">SMC &amp; ICT</p>
                <p className="text-xs text-muted-foreground">Core Framework</p>
              </Card>
              <Card className="p-4 text-center">
                <BookOpen className="h-5 w-5 text-gold mx-auto mb-1.5" />
                <p className="font-[family-name:var(--font-display)] font-bold text-lg">Hinglish</p>
                <p className="text-xs text-muted-foreground">Simple Language</p>
              </Card>
              <Card className="p-4 text-center">
                <Users className="h-5 w-5 text-gold mx-auto mb-1.5" />
                <p className="font-[family-name:var(--font-display)] font-bold text-lg">1:1 Audit</p>
                <p className="text-xs text-muted-foreground">Journal Reviews</p>
              </Card>
            </div>
            <div className="pt-2">
              <Link href="/about">
                <Button variant="outline">
                  Read Full Story
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <Card className="p-6 sm:p-8 bg-surface-elevated/50 border-gold/20">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold mb-4">
              Our 4 Non-Negotiable Trading Principles
            </h3>
            <ul className="space-y-4">
              {[
                {
                  title: "1. Risk First, Setup Second",
                  desc: "Never risk more than 0.5%–1% on a single idea. Capital preservation keeps you in the market long enough to learn.",
                },
                {
                  title: "2. Wait for Inducement (IDM)",
                  desc: "Don't chase every Order Block. Let liquidity sweep first before looking for a CHoCH shift.",
                },
                {
                  title: "3. Trade Only Killzone Windows",
                  desc: "Focus on London & New York opens (IST) instead of staring at charts for 12 hours a day.",
                },
                {
                  title: "4. Zero Signal Dependency",
                  desc: "We don't sell 'copy-paste signals'. You learn the exact why behind every mark on the chart.",
                },
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-soft text-xs font-bold text-gold mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="border-t border-border bg-surface/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="neutral" className="mb-3">
              Student Feedback
            </Badge>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
              What Indian Traders Say About ProFx Raja
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Disclaimer: Individual learning experiences shared below. Trading involves risk of loss and no profits are guaranteed.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((t) => (
              <Card key={t.id} className="p-6 flex flex-col justify-between">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.location}</p>
                  <Badge variant="gold" className="mt-2 text-[10px]">
                    {t.course}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge variant="neutral" className="mb-3">
            Got Questions?
          </Badge>
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>
        <FAQAccordion items={GENERAL_FAQS} />
      </section>

      {/* 7. FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-surface via-surface to-gold/10 p-8 sm:p-12 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-4xl font-bold tracking-tight">
            Ready to Build a Structured Trading Process?
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            Start with our flagship SMC &amp; ICT Mastery Course or grab the Complete Trader Bundle to save 43%.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3.5">
            <Link href="/products">
              <Button variant="gold" size="lg" className="w-full sm:w-auto">
                Browse All Programs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a
              href="https://t.me/Profx_Raja"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Send className="h-4 w-4 text-gold" />
                Join Free Telegram
              </Button>
            </a>
          </div>
        </div>
      </section>

      <StickyMobileCTA />
    </>
  );
}
