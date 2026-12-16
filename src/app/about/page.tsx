import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Send, ShieldCheck } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/social-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About ProFx Raja",
  description:
    "Learn about ProFx Raja, our mission to bring transparent SMC & ICT trading education to Indian retail traders.",
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-4">
        <Badge variant="gold">About the Educator</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-bold tracking-tight">
          Why <span className="text-gold">ProFx Raja</span> Exists
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
          Most Indian retail traders enter Forex and Gold (XAUUSD) lured by fake &ldquo;guaranteed profit&rdquo; channels and signal groups—only to blow multiple accounts because nobody taught them market structure, liquidity, or risk management.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 sm:p-8 space-y-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
            Education Without Hype
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Through our YouTube channel (@Profx_Raja) and Telegram community (t.me/Profx_Raja), we break down HTF-to-LTF Smart Money Concepts, CHoCH + IDM entry models, and weekly XAUUSD bias in clear Hindi + English.
          </p>
        </Card>

        <Card className="p-6 sm:p-8 space-y-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
            Process Over Outcomes
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We focus on repeatable execution: identifying institutional liquidity, waiting for confirmation inside London/NY Killzones, and capping every trade at 0.5%–1% risk.
          </p>
        </Card>
      </div>

      <Card className="p-6 sm:p-8 border-gold/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gold text-xs font-semibold uppercase">
            <ShieldCheck className="h-4 w-4" />
            Connect With Us
          </div>
          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold">
            Watch Free Breakdowns Before You Enroll
          </h3>
          <p className="text-sm text-muted-foreground">
            Check out our free SMC Entry Model Masterclass series on YouTube first.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href="https://www.youtube.com/@Profx_Raja"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline">
              <YouTubeIcon className="h-4 w-4 text-loss" />
              YouTube
            </Button>
          </a>
          <a
            href="https://t.me/Profx_Raja"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="gold">
              <Send className="h-4 w-4" />
              Telegram
            </Button>
          </a>
          <Link href="/products">
            <Button variant="primary">
              Courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </section>
  );
}
