"use client";

import * as React from "react";
import { Mail, Send, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ContactPage() {
  const [submitted, setSubmitted] = React.useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Message received! Our support team replies within 24 hours (IST).");
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2 space-y-5">
          <Badge variant="gold">Support • IST Hours</Badge>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
            Contact ProFx Raja
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Need help choosing a course, activating your TradingView indicator, or resolving a payment query? Reach out below.
          </p>

          <div className="space-y-3 pt-2">
            <Card className="p-4 flex items-center gap-3">
              <Send className="h-5 w-5 text-gold shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Telegram</p>
                <a
                  href="https://t.me/Profx_Raja"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold hover:text-gold"
                >
                  t.me/Profx_Raja
                </a>
              </div>
            </Card>
            <Card className="p-4 flex items-center gap-3">
              <Mail className="h-5 w-5 text-gold shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Support Email</p>
                <p className="text-sm font-semibold">support@profxraja.in</p>
              </div>
            </Card>
          </div>
        </div>

        <Card className="md:col-span-3 p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <MessageSquare className="h-10 w-10 text-profit mx-auto" />
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Thanks for reaching out!
              </h2>
              <p className="text-sm text-muted-foreground">
                We&apos;ve logged your inquiry and will respond during IST support hours (10 AM – 7 PM).
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Send a Message
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-medium mb-1.5">
                    Name *
                  </label>
                  <input
                    id="c-name"
                    required
                    type="text"
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-phone" className="block text-xs font-medium mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="c-phone"
                    required
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="c-email" className="block text-xs font-medium mb-1.5">
                  Email *
                </label>
                <input
                  id="c-email"
                  required
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="c-msg" className="block text-xs font-medium mb-1.5">
                  Message *
                </label>
                <textarea
                  id="c-msg"
                  required
                  rows={4}
                  placeholder="How can we help you?"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <Button type="submit" variant="gold" size="lg" className="w-full">
                Submit Inquiry
              </Button>
            </form>
          )}
        </Card>
      </div>
    </section>
  );
}
