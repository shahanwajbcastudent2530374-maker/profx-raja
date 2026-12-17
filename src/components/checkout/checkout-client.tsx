"use client";

import * as React from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/catalog";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const UPI_ID = "9296345415@ptyes";
const UPI_NAME = "Shahanwaj Alam";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export function CheckoutClient({ product }: { product: Product }) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = React.useState<"upi" | "razorpay">("upi");
  const [couponCode, setCouponCode] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<{
    code: string;
    discountInr: number;
    totalInr: number;
  } | null>(null);
  const [tvUsername, setTvUsername] = React.useState("");
  const [utrNumber, setUtrNumber] = React.useState("");
  const [acceptedPolicy, setAcceptedPolicy] = React.useState(false);
  const [applyingCoupon, setApplyingCoupon] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const finalTotal = appliedCoupon ? appliedCoupon.totalInr : product.priceInr;
  const discountInr = appliedCoupon ? appliedCoupon.discountInr : 0;

  async function handleCopyUpi() {
    await navigator.clipboard.writeText(UPI_ID);
    toast.success(`Copied UPI ID: ${UPI_ID}`);
  }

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

  async function handleUpiSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedPolicy) {
      toast.error("Please accept the Content Usage & Refund Policy to continue.");
      return;
    }
    if (product.requiresTvUsername && !tvUsername.trim()) {
      toast.error("Please enter your TradingView username for indicator access.");
      return;
    }
    if (utrNumber.trim().length < 8) {
      toast.error("Please enter your valid 12-digit UPI UTR / Reference number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout/upi-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          couponCode: appliedCoupon?.code,
          tradingviewUsername: tvUsername.trim() || undefined,
          utrNumber: utrNumber.trim(),
          acceptedPolicy: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          toast.error("Please sign in first to submit your payment.");
          router.push(`/login?next=/checkout/${product.slug}`);
          return;
        }
        throw new Error(data.error ?? "Could not submit UPI order.");
      }

      toast.success("UPI payment submitted! Admin will verify your UTR and unlock access.");
      router.push("/invoices?submitted=1");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRazorpayPay(e: React.FormEvent) {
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
        throw new Error(data.error ?? "Could not start Razorpay checkout.");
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

      <form
        noValidate
        onSubmit={paymentMethod === "upi" ? handleUpiSubmit : handleRazorpayPay}
        className="grid gap-8 lg:grid-cols-5"
      >
        {/* Left Details */}
        <div className="lg:col-span-3 min-w-0 space-y-6">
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

          {/* Payment Method Switcher + Direct UPI QR */}
          <Card className="p-6 space-y-5 border-gold/25">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-background p-1 border border-border">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === "upi"
                    ? "bg-gold text-gold-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                UPI / QR Code (0% Fee)
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  paymentMethod === "razorpay"
                    ? "bg-gold text-gold-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                Cards / Netbanking
              </button>
            </div>

            {paymentMethod === "upi" && (
              <div className="grid sm:grid-cols-2 gap-6 items-center">
                <div className="flex flex-col items-center space-y-3 rounded-2xl border border-gold/25 bg-background/90 p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                    Scan &amp; Pay • Any UPI App
                  </span>
                  <div className="rounded-2xl border border-border bg-[#181a20] p-3 shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/upi-qr.png"
                      alt="ProFx Raja UPI QR Code"
                      className="w-44 h-44 rounded-lg object-contain"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-foreground">{UPI_NAME}</p>
                    <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs">
                      <span className="font-mono font-semibold text-gold">{UPI_ID}</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="text-muted-foreground hover:text-gold cursor-pointer"
                        aria-label="Copy UPI ID"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:hidden gap-2 w-full pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyUpi}
                      className="w-full border-gold/40 text-gold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy UPI ID ({UPI_ID})
                    </Button>
                    <a
                      href="/images/upi-qr.png"
                      download="ProFx-Raja-UPI-QR.png"
                      className="w-full"
                    >
                      <Button type="button" variant="ghost" size="sm" className="w-full">
                        <Download className="h-3.5 w-3.5" />
                        Save QR to Scan in GPay / Paytm
                      </Button>
                    </a>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-[family-name:var(--font-display)] text-base font-bold">
                    2-Step Instant UPI Payment
                  </h3>
                  <ol className="space-y-1.5 text-xs text-muted-foreground list-decimal pl-4">
                    <li>
                      Scan the QR (or pay <strong className="text-foreground">{formatINR(finalTotal)}</strong> to{" "}
                      <span className="font-mono text-gold">{UPI_ID}</span>).
                    </li>
                    <li>Enter your 12-digit UTR / Ref Number below.</li>
                    <li>Admin verifies &amp; unlocks your course/indicator access!</li>
                  </ol>
                  <div>
                    <label htmlFor="utr-num" className="block text-xs font-medium mb-1">
                      12-Digit UPI UTR / Ref Number *
                    </label>
                    <input
                      id="utr-num"
                      type="text"
                      required
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="e.g. 435123456789"
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-mono focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </Card>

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
        <div className="lg:col-span-2 min-w-0">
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
              ) : paymentMethod === "upi" ? (
                <>
                  <QrCode className="h-4 w-4" />
                  Submit UPI Payment ({formatINR(finalTotal)})
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Pay {formatINR(finalTotal)} via Razorpay
                </>
              )}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-profit" />
              <span>
                {paymentMethod === "upi"
                  ? "Direct UPI • Zero Fee • Admin Verified"
                  : "UPI • Cards • Netbanking • Server-Verified"}
              </span>
            </div>
          </Card>
        </div>
      </form>
    </>
  );
}
