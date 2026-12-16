"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  FileText,
  LifeBuoy,
  LogOut,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/dashboard", label: "My Learning", icon: BookOpen },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/mentorship", label: "Mentorship", icon: Calendar },
  { href: "/support", label: "Support", icon: LifeBuoy },
  { href: "/settings", label: "Devices & Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin-badge"],
    queryFn: async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return false;
        const { data: prof } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        return prof?.role === "admin";
      } catch {
        return false;
      }
    },
  });

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore when env not configured
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3 space-y-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center justify-between rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-sm font-semibold text-gold hover:bg-gold hover:text-gold-foreground transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Open Admin Panel
              </span>
              <span>→</span>
            </Link>
          )}
          <div className="fintech-card rounded-2xl p-3 space-y-1">
            {LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-gold-soft text-gold"
                      : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-border">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="w-full justify-start text-muted-foreground hover:text-loss"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}
