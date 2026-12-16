import { Suspense } from "react";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/card";
import { ProductsCatalog } from "@/components/marketing/products-catalog";

export const metadata: Metadata = {
  title: "Courses, Strategies, Indicators & Mentorship",
  description:
    "Explore ProFx Raja SMC & ICT video courses, XAUUSD strategy bundles, TradingView/MT4/MT5 indicators, and 1:1 mentorship.",
};

export default function ProductsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <Badge variant="gold" className="mb-3">
          Catalog • INR (₹)
        </Badge>
        <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
          Courses, Indicators &amp; Mentorship
        </h1>
        <p className="mt-2 text-muted-foreground">
          Practical, structured trading education in Hindi + English. Choose a standalone program or save with a combo bundle.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        }
      >
        <ProductsCatalog />
      </Suspense>
    </section>
  );
}
