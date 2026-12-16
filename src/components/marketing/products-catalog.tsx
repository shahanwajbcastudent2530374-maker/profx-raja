"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { PRODUCTS, PRODUCT_TYPES } from "@/data/catalog";
import { ProductCard } from "@/components/marketing/product-card";
import { cn } from "@/lib/utils";

export function ProductsCatalog() {
  const searchParams = useSearchParams();
  const urlType = searchParams.get("type") ?? "all";

  const [manualType, setManualType] = React.useState<string | null>(null);
  const selectedType = manualType ?? urlType;
  const setSelectedType = (val: string) => setManualType(val);
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchesType = selectedType === "all" || p.typeSlug === selectedType;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.typeName.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [selectedType, query]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
              selectedType === "all"
                ? "bg-gold text-gold-foreground border-gold"
                : "bg-surface text-muted-foreground border-border hover:border-gold/50"
            )}
          >
            All Programs
          </button>
          {PRODUCT_TYPES.map((pt) => (
            <button
              key={pt.id}
              type="button"
              onClick={() => setSelectedType(pt.slug)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                selectedType === pt.slug
                  ? "bg-gold text-gold-foreground border-gold"
                  : "bg-surface text-muted-foreground border-border hover:border-gold/50"
              )}
            >
              {pt.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SMC, XAUUSD, MT5..."
            aria-label="Search courses and tools"
            className="w-full rounded-xl border border-border bg-surface pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
            No matching programs found
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing your search or switching category filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
