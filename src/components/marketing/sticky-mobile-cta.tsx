import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function StickyMobileCTA({
  href = "/checkout/profx-complete-trader-bundle",
  label = "Enroll • ₹5,999",
  sublabel = "Complete Trader Bundle",
}: {
  href?: string;
  label?: string;
  sublabel?: string;
}) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md px-4 py-2.5 md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">
            {sublabel}
          </p>
          <p className="text-[11px] text-muted-foreground">
            UPI / QR • Instant Access
          </p>
        </div>
        <Link
          href={href}
          className={buttonVariants({
            variant: "gold",
            size: "sm",
            className: "shrink-0",
          })}
        >
          {label}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
