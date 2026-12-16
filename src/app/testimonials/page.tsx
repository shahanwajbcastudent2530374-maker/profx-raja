import type { Metadata } from "next";
import { ShieldAlert, Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Student Testimonials & Reviews",
  description: "Verified feedback from ProFx Raja students across India.",
};

export default function TestimonialsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl">
        <Badge variant="gold" className="mb-3">
          Student Voices
        </Badge>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
          Student Reviews &amp; Learning Experiences
        </h1>
        <p className="mt-2 text-muted-foreground">
          Hear how structured SMC rules and risk management helped students reduce overtrading and build discipline.
        </p>
      </div>

      <div className="rounded-xl border border-gold/30 bg-gold-soft p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-gold shrink-0 mt-0.5" />
        <p className="text-xs text-foreground leading-relaxed">
          <strong>Educational Disclaimer:</strong> Testimonials reflect individual learning experiences and discipline improvements. They do not represent guaranteed trading profits or typical financial returns. Trading carries substantial risk of loss.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {TESTIMONIALS.map((t) => (
          <Card key={t.id} className="p-6 space-y-4">
            <div className="flex items-center gap-1 text-gold">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-base text-foreground leading-relaxed">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t.role} • {t.location}
                </p>
              </div>
              <Badge variant="gold">{t.course}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
