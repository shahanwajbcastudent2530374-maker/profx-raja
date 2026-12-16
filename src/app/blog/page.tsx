import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { BLOG_POSTS } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Trading Education Blog",
  description:
    "In-depth articles on Smart Money Concepts (SMC), Inducement, XAUUSD liquidity, and risk management.",
};

export default function BlogPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <Badge variant="gold" className="mb-3">
          Articles &amp; Breakdowns
        </Badge>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
          ProFx Raja Trading Journal &amp; Blog
        </h1>
        <p className="mt-2 text-muted-foreground">
          Practical chart theory, institutional liquidity concepts, and psychology lessons in plain language.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {BLOG_POSTS.map((post) => (
          <Card
            key={post.slug}
            className="flex flex-col justify-between p-6 hover:border-gold/50 transition-colors"
          >
            <div>
              <Badge variant="neutral" className="mb-4">
                {post.category}
              </Badge>
              <Link href={`/blog/${post.slug}`}>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold leading-snug hover:text-gold transition-colors">
                  {post.title}
                </h2>
              </Link>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {post.excerpt}
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-4 flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readTime}
                </span>
              </div>
              <Link
                href={`/blog/${post.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-gold hover:underline"
              >
                Read
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
