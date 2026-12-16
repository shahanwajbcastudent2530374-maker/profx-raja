import Link from "next/link";
import { ShieldAlert, Send } from "lucide-react";
import { YouTubeIcon, InstagramIcon } from "@/components/ui/social-icons";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight"
            >
              ProFx <span className="text-gold">Raja</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Structured Smart Money Concepts (SMC), ICT, and Risk Management education for Indian retail traders.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="https://www.youtube.com/@Profx_Raja"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ProFx Raja YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-gold hover:text-gold transition-colors"
              >
                <YouTubeIcon className="h-4 w-4" />
              </a>
              <a
                href="https://t.me/Profx_Raja"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ProFx Raja Telegram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-gold hover:text-gold transition-colors"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/profx_raja"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ProFx Raja Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-gold hover:text-gold transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Learning */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Products
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/products?type=video-courses" className="hover:text-gold transition-colors">
                  Video Courses
                </Link>
              </li>
              <li>
                <Link href="/products?type=trading-strategies" className="hover:text-gold transition-colors">
                  Trading Strategies
                </Link>
              </li>
              <li>
                <Link href="/products?type=indicators" className="hover:text-gold transition-colors">
                  Indicators (TV & MT4/5)
                </Link>
              </li>
              <li>
                <Link href="/products?type=mentorship" className="hover:text-gold transition-colors">
                  1:1 & Cohort Mentorship
                </Link>
              </li>
              <li>
                <Link href="/products?type=bundles" className="hover:text-gold transition-colors">
                  Combo Bundles
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Academy
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/resources" className="hover:text-gold transition-colors">
                  Free Resources
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-gold transition-colors">
                  Trading Blog
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-gold transition-colors">
                  Student Reviews
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold transition-colors">
                  About Mentor
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold transition-colors">
                  Contact & Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Legal & Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/legal/risk-disclosure" className="hover:text-gold transition-colors">
                  Risk Disclosure & Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-gold transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-gold transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/refund" className="hover:text-gold transition-colors">
                  Refund & Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/content-usage" className="hover:text-gold transition-colors">
                  Anti-Piracy & Content Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Risk Disclaimer */}
        <div className="mt-10 rounded-xl border border-border bg-background p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Risk Disclosure & Educational Disclaimer:</strong>{" "}
              All courses, strategies, indicators, and mentorship programs offered by ProFx Raja are strictly for{" "}
              <strong>educational purposes only</strong> and do not constitute SEBI-registered investment advice, portfolio management, or buy/sell signals. Trading in Forex, Gold (XAUUSD), Commodities, and Derivatives involves substantial risk of loss and is not suitable for every investor. Past performance or student case studies do not guarantee future results. Always trade responsibly with risk capital you can afford to lose.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 ProFx Raja. All rights reserved.</p>
          <p>Built for disciplined Indian retail traders • Currency: INR (₹)</p>
        </div>
      </div>
    </footer>
  );
}
