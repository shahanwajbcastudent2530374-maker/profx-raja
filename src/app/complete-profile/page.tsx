"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { indianPhoneSchema } from "@/lib/validations/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function CompleteProfileForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [acceptedPolicy, setAcceptedPolicy] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const phoneCheck = indianPhoneSchema.safeParse(phone);
    if (!phoneCheck.success) {
      toast.error(phoneCheck.error.issues[0].message);
      return;
    }
    if (!acceptedPolicy) {
      toast.error("Please accept the Content Usage Policy to continue.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || user.user_metadata?.full_name || "",
          phone: phoneCheck.data,
          policy_accepted_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;
      toast.success("Profile completed!");
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8 space-y-5 border-gold/25">
      <div className="space-y-1.5 text-center">
        <Badge variant="gold">One Last Step</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
          Complete Your Profile
        </h1>
        <p className="text-xs text-muted-foreground">
          Add your mobile number for support &amp; anti-piracy watermarking.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="cp-name" className="block text-xs font-medium mb-1.5">
            Full Name *
          </label>
          <input
            id="cp-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="cp-phone" className="block text-xs font-medium mb-1.5">
            Mobile Number (India) *
          </label>
          <input
            id="cp-phone"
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
            className="mt-0.5 accent-gold"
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
            .
          </span>
        </label>

        <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save & Continue"}
        </Button>
      </form>
    </Card>
  );
}

export default function CompleteProfilePage() {
  return (
    <section className="mx-auto flex min-h-[75vh] max-w-7xl items-center justify-center px-4 py-12">
      <React.Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
        <CompleteProfileForm />
      </React.Suspense>
    </section>
  );
}
