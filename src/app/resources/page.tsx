"use client";

import * as React from "react";
import { Download, CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { FREE_RESOURCES } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ResourcesPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [unlocked, setUnlocked] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Please enter your name and email address.");
      return;
    }
    setUnlocked(true);
    toast.success("Resources unlocked! Check your email or download below.");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5 lg:items-start">
        <div className="lg:col-span-3 space-y-6">
          <Badge variant="gold">100% Free Starter Kit</Badge>
          <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight">
            Free SMC Checklists, Killzone Sheet &amp; Trade Journal
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            New to ProFx Raja? Start with our free educational PDFs and backtesting spreadsheet before enrolling in any paid program.
          </p>

          <div className="space-y-4 pt-2">
            {FREE_RESOURCES.map((res) => (
              <Card key={res.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] font-semibold text-base">
                    {res.title}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {res.description}
                  </p>
                  <span className="inline-block mt-2 text-xs font-mono text-gold">
                    {res.format}
                  </span>
                </div>
                {unlocked ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(`Downloading ${res.title}...`)}
                  >
                    <Download className="h-4 w-4 text-gold" />
                    Get
                  </Button>
                ) : (
                  <Badge variant="neutral" className="shrink-0">
                    Unlock →
                  </Badge>
                )}
              </Card>
            ))}
          </div>
        </div>

        <Card className="lg:col-span-2 p-6 sm:p-8 border-gold/30">
          {unlocked ? (
            <div className="text-center space-y-4 py-6">
              <CheckCircle2 className="h-12 w-12 text-profit mx-auto" />
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Resources Unlocked!
              </h2>
              <p className="text-sm text-muted-foreground">
                Thank you, {name}. Click any &ldquo;Get&rdquo; button on the left to access your starter kit.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-gold text-xs font-semibold uppercase tracking-wider">
                <Mail className="h-4 w-4" />
                Instant Free Access
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Where should we send your kit?
              </h2>

              <div>
                <label htmlFor="res-name" className="block text-xs font-medium mb-1.5">
                  Full Name *
                </label>
                <input
                  id="res-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="res-email" className="block text-xs font-medium mb-1.5">
                  Email Address *
                </label>
                <input
                  id="res-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="res-phone" className="block text-xs font-medium mb-1.5">
                  WhatsApp / Phone (Optional)
                </label>
                <input
                  id="res-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <Button type="submit" variant="gold" size="lg" className="w-full">
                Unlock Free Resources
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                No spam. Strictly educational updates.
              </p>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
