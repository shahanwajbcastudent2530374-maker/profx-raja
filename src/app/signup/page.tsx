"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { signupOtpSchema, verifyOtpSchema } from "@/lib/validations/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [acceptedPolicy, setAcceptedPolicy] = React.useState(false);
  const [otp, setOtp] = React.useState("");
  const [step, setStep] = React.useState<"details" | "otp">("details");
  const [loading, setLoading] = React.useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    const parsed = signupOtpSchema.safeParse({
      fullName,
      email,
      phone,
      acceptedPolicy,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: parsed.data.email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
          data: {
            full_name: parsed.data.fullName,
            phone: parsed.data.phone,
            policy_accepted_at: new Date().toISOString(),
          },
        },
      });
      if (error) throw error;
      setStep("otp");
      toast.success("6-digit verification OTP sent to your email!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Signup failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const parsed = verifyOtpSchema.safeParse({ email, token: otp });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "email",
      });
      if (error) throw error;
      toast.success("Account verified! Welcome to ProFx Raja.");
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8 space-y-6 border-gold/25">
      <div className="space-y-2 text-center">
        <Badge variant="gold">Create Student Account</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
          Join ProFx Raja Academy
        </h1>
        <p className="text-xs text-muted-foreground">
          Phone number is required for account support &amp; anti-piracy forensic watermarking.
        </p>
      </div>

      {step === "details" ? (
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label htmlFor="s-name" className="block text-xs font-medium mb-1.5">
              Full Name *
            </label>
            <input
              id="s-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rohit Verma"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="s-email" className="block text-xs font-medium mb-1.5">
              Email Address *
            </label>
            <input
              id="s-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="s-phone" className="block text-xs font-medium mb-1.5">
              Mobile Number (India) *
            </label>
            <input
              id="s-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedPolicy}
              onChange={(e) => setAcceptedPolicy(e.target.checked)}
              className="mt-0.5 rounded border-border accent-gold"
            />
            <span>
              I accept the{" "}
              <Link href="/legal/content-usage" className="text-gold underline">
                Anti-Piracy &amp; Content Usage Policy
              </Link>{" "}
              and{" "}
              <Link href="/legal/risk-disclosure" className="text-gold underline">
                Risk Disclosure
              </Link>
              . Recording or sharing content leads to permanent ban without refund.
            </span>
          </label>

          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Verification OTP"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <p className="text-xs text-muted-foreground text-center">
            Enter the 6-digit OTP sent to <strong className="text-foreground">{email}</strong>
          </p>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            className="w-full text-center font-[family-name:var(--font-mono)] tracking-[0.4em] text-lg rounded-xl border border-border bg-background px-4 py-3 focus:border-gold focus:outline-none"
          />
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify & Complete Signup"}
          </Button>
        </form>
      )}

      <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-gold hover:underline"
        >
          Sign In
        </Link>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-profit" />
        <span>Protected by Supabase Auth &amp; RLS</span>
      </div>
    </Card>
  );
}

export default function SignupPage() {
  return (
    <section className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12">
      <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <SignupForm />
      </React.Suspense>
    </section>
  );
}
