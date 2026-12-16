import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { Product } from "@/data/catalog";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionLift } from "@/components/ui/motion";

export function ProductCard({ product }: { product: Product }) {
  const discountPct =
    product.compareAtPriceInr && product.compareAtPriceInr > product.priceInr
      ? Math.round(
          ((product.compareAtPriceInr - product.priceInr) /
            product.compareAtPriceInr) *
            100
        )
      : 0;

  return (
    <MotionLift className="h-full">
      <Card className="group h-full flex flex-col justify-between p-6 hover:border-gold/60 hover:shadow-xl hover:shadow-gold/10">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <Badge variant="gold">{product.typeName}</Badge>
          {discountPct > 0 ? (
            <Badge variant="profit">{discountPct}% OFF</Badge>
          ) : product.badge ? (
            <Badge variant="neutral">{product.badge}</Badge>
          ) : null}
        </div>

        <Link href={`/products/${product.slug}`} className="block">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-snug group-hover:text-gold transition-colors">
            {product.title}
          </h3>
        </Link>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
          {product.subtitle}
        </p>

        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-gold" />
            {product.durationLabel}
          </span>
          <span>•</span>
          <span>{product.language}</span>
        </div>

        <ul className="mt-4 space-y-1.5 border-t border-border pt-4">
          {product.outcomes.slice(0, 2).map((outcome, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-xs text-muted-foreground"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-gold shrink-0 mt-0.5" />
              <span className="line-clamp-1">{outcome}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-end justify-between border-t border-border pt-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-[family-name:var(--font-mono)] text-2xl font-bold text-foreground">
              {formatINR(product.priceInr)}
            </span>
            {product.compareAtPriceInr && (
              <span className="font-[family-name:var(--font-mono)] text-xs text-muted-foreground line-through">
                {formatINR(product.compareAtPriceInr)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground">
            Instant access • UPI / Cards
          </span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <Button variant="outline" size="sm" className="group-hover:border-gold group-hover:text-gold">
            View
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </Card>
    </MotionLift>
  );
}
