"use client";

import * as React from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Lock, ShieldCheck, Tag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/catalog";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({ product }: { product: Product }) {
  const router = useRouter();
  const [couponCode, setCouponCode] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<{
    code: string;
    discountInr: number;
    totalInr: number;
  } | null>(null);
  const [tvUsername, setTvUsername] = React.useState("");
  const [acceptedPolicy, setAcceptedPolicy] = React.useState(false);
  const [applyingCoupon, setApplyingCoupon] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const finalTotal = appliedCoupon ? appliedCoupon.totalInr : product.priceInr;
  const discountInr = appliedCoupon ? appliedCoupon.discountInr : 0;

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await fetch("/api/checkout/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          couponCode: couponCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Invalid coupon");

      setAppliedCoupon({
        code: data.code,
        discountInr: data.discountInr,
        totalInr: data.totalInr,
      });
      toast.success(`Coupon ${data.code} applied! Saved ${formatINR(data.discountInr)}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not apply coupon.");
    } finally {
      setApplyingCoupon(false);
    }
  }

  async function handlePayNow(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedPolicy) {
      toast.error("Please accept the Content Usage & Refund Policy to continue.");
      return;
    }
    if (product.requiresTvUsername && !tvUsername.trim()) {
      toast.error("Please enter your TradingView username for indicator access.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          couponCode: appliedCoupon?.code,
          tradingviewUsername: tvUsername.trim() || undefined,
          acceptedPolicy: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          toast.error("Please sign in first to complete your purchase.");
          router.push(`/login?next=/checkout/${product.slug}`);
          return;
        }
        throw new Error(data.error ?? "Could not start checkout.");
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay payment SDK is still loading. Please retry.");
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "ProFx Raja",
        description: data.productTitle,
        order_id: data.razorpayOrderId,
        prefill: data.customer,
        theme: { color: "#d4a843" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.error ?? "Verification failed");
            }
            toast.success("Payment verified! Access unlocked.");
            router.push("/dashboard?purchase=success");
            router.refresh();
          } catch (err) {
            toast.error(
              err instanceof Error
                ? err.message
                : "Verification pending — webhook will confirm shortly."
            );
          }
        },
      });

      rzp.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <form onSubmit={handlePayNow} className="grid gap-8 lg:grid-cols-5">
        {/* Left Details */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="gold">{product.typeName}</Badge>
              <span className="text-xs text-muted-foreground">{product.durationLabel}</span>
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
              {product.title}
            </h1>
            <ul className="space-y-2 border-t border-border pt-4">
              {product.includes.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          {product.requiresTvUsername && (
            <Card className="p-6 space-y-3 border-gold/30">
              <label htmlFor="tv-user" className="block text-sm font-semibold">
                TradingView Username *
              </label>
              <p className="text-xs text-muted-foreground">
                Required for invite-only TradingView indicator activation (activated within 2–6 hours).
              </p>
              <input
                id="tv-user"
                type="text"
                required
                value={tvUsername}
                onChange={(e) => setTvUsername(e.target.value)}
                placeholder="e.g. profx_trader_in"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <label className="flex items-start gap-3 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
                className="mt-0.5 accent-gold"
              />
              <span>
                I agree to the{" "}
                <Link href="/legal/content-usage" className="text-gold underline">
                  Anti-Piracy &amp; Content Usage Policy
                </Link>
                ,{" "}
                <Link href="/legal/refund" className="text-gold underline">
                  Refund Policy
                </Link>
                , and{" "}
                <Link href="/legal/risk-disclosure" className="text-gold underline">
                  Risk Disclosure
                </Link>
                . I understand this is strictly educational and no profits are guaranteed.
              </span>
            </label>
          </Card>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-2">
          <Card className="sticky top-24 p-6 space-y-5 border-gold/30">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Order Summary
            </h2>

            {/* Coupon */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Coupon (e.g. RAJA10)"
                  className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs uppercase focus:border-gold focus:outline-none"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={applyingCoupon}
                onClick={handleApplyCoupon}
              >
                {applyingCoupon ? "..." : "Apply"}
              </Button>
            </div>

            <div className="space-y-2.5 border-y border-border py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price</span>
                <span className="font-mono">{formatINR(product.priceInr)}</span>
              </div>
              {discountInr > 0 && (
                <div className="flex justify-between text-profit">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="font-mono">-{formatINR(discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">GST</span>
                <span className="font-mono">₹0</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>Total Payable</span>
                <span className="font-mono text-gold">{formatINR(finalTotal)}</span>
              </div>
            </div>

            <Button type="submit" variant="gold" size="lg" className="w-full" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Pay {formatINR(finalTotal)} via Razorpay
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-profit" />
              <span>UPI • Cards • Netbanking • EMI • Server-Verified</span>
            </div>
          </Card>
        </div>
      </form>
    </>
  );
}
