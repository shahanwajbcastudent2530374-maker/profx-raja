"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  KeyRound,
  Mail,
  Package,
  Receipt,
  ShieldAlert,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview & Profit", icon: BarChart3 },
  { href: "/admin/products", label: "Products & Videos", icon: Package },
  { href: "/admin/orders", label: "Orders & CSV", icon: Receipt },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/indicators", label: "TV Indicators Queue", icon: KeyRound },
  { href: "/admin/broadcast", label: "Email Broadcast", icon: Mail },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Badge variant="gold">Admin Control Center</Badge>
        </div>
        <Link
          href="/dashboard"
          className="text-xs text-muted-foreground hover:text-gold"
        >
          Switch to Student View →
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="fintech-card rounded-2xl p-3 space-y-1">
            {ADMIN_LINKS.map((item) => {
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
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}
