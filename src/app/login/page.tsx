"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { loginOtpSchema, verifyOtpSchema } from "@/lib/validations/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [mode, setMode] = React.useState<"otp" | "password">("password");
  const [step, setStep] = React.useState<"email" | "otp">("email");
  const [loading, setLoading] = React.useState(false);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      toast.error("Please enter your email and password (min 6 characters).");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;

      let target = nextPath;
      if (!searchParams.get("next") && authData.user) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", authData.user.id)
          .single();
        if (prof?.role === "admin") target = "/admin";
      }

      toast.success("Welcome back to ProFx Raja!");
      router.push(target);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginOtpSchema.safeParse({ email });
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
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });
      if (error) throw error;
      setStep("otp");
      toast.success("6-digit OTP sent to your email!");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not send OTP. Are you registered? Try Sign Up."
      );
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
      toast.success("Welcome back to ProFx Raja!");
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });
      if (error) throw error;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Google sign-in unavailable."
      );
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8 space-y-6 border-gold/25">
      <div className="space-y-2 text-center">
        <Badge variant="gold">Student Portal</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
          Sign In to ProFx Raja
        </h1>
        <p className="text-xs text-muted-foreground">
          Access your courses, indicators, invoices &amp; mentorship slots.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={loading}
        onClick={handleGoogleLogin}
      >
        Continue with Google
      </Button>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border" />
        <span className="mx-3 shrink text-[11px] uppercase tracking-wider text-muted-foreground">
          Or Email OTP
        </span>
        <div className="flex-grow border-t border-border" />
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-background p-1 border border-border">
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            mode === "password"
              ? "bg-gold text-gold-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => setMode("otp")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            mode === "otp"
              ? "bg-gold text-gold-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Email OTP
        </button>
      </div>

      {mode === "password" ? (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email-pw" className="block text-xs font-medium mb-1.5">
              Registered Email *
            </label>
            <input
              id="login-email-pw"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="login-pw" className="block text-xs font-medium mb-1.5">
              Password *
            </label>
            <input
              id="login-pw"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      ) : step === "email" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium mb-1.5">
              Registered Email *
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            </div>
          </div>
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Login OTP"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <p className="text-xs text-muted-foreground text-center">
            Enter the 6-digit code sent to <strong className="text-foreground">{email}</strong>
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
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify & Sign In"}
          </Button>
          <button
            type="button"
            onClick={() => setStep("email")}
            className="w-full text-xs text-muted-foreground hover:text-gold cursor-pointer"
          >
            Change email address
          </button>
        </form>
      )}

      <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
        New to ProFx Raja?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent(nextPath)}`}
          className="font-semibold text-gold hover:underline"
        >
          Create Account
        </Link>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-profit" />
        <span>Max 2 active devices per account</span>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <section className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12">
      <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <LoginForm />
      </React.Suspense>
    </section>
  );
}
