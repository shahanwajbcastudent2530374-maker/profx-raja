"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Menu,
  X,
  ShieldCheck,
  ArrowRight,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/products", label: "Courses & Tools" },
  { href: "/resources", label: "Free Resources" },
  { href: "/blog", label: "Blog" },
  { href: "/testimonials", label: "Results" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const { data: authState } = useQuery({
    queryKey: ["navbar-auth"],
    queryFn: async () => {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return { loggedIn: false, isAdmin: false };
        const { data: prof } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        return { loggedIn: true, isAdmin: prof?.role === "admin" };
      } catch {
        return { loggedIn: false, isAdmin: false };
      }
    },
  });

  React.useEffect(() => {
    try {
      const supabase = createClient();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(() => {
        queryClient.invalidateQueries({ queryKey: ["navbar-auth"] });
      });
      return () => subscription.unsubscribe();
    } catch {
      return undefined;
    }
  }, [queryClient]);

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      queryClient.invalidateQueries({ queryKey: ["navbar-auth"] });
    } catch {
      // ignore
    }
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const loggedIn = Boolean(authState?.loggedIn);
  const isAdmin = Boolean(authState?.isAdmin);
  const portalHref = isAdmin ? "/admin" : "/dashboard";
  const portalLabel = isAdmin ? "Admin Panel" : "Dashboard";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 border border-gold/40 text-gold">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span>
              ProFx <span className="text-gold">Raja</span>
            </span>
            <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
              Trading Academy
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-gold-soft text-gold"
                    : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {loggedIn ? (
            <>
              <Link href={portalHref} className="hidden sm:inline-flex">
                <Button variant="outline" size="sm" className="border-gold/40 text-gold">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {portalLabel}
                </Button>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hidden sm:inline-flex text-muted-foreground hover:text-loss"
                aria-label="Sign out"
                title="Sign out"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Link href="/login" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
          )}

          <Link href="/products" className="hidden sm:inline-flex">
            <Button variant="gold" size="sm">
              Explore Courses
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-gold-soft text-gold"
                    : "text-foreground hover:bg-surface-elevated"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {loggedIn ? (
              <>
                <Link href={portalHref} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full border-gold/40 text-gold">
                    {portalLabel}
                  </Button>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-loss"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">
                  Student Login
                </Button>
              </Link>
            )}
            <Link href="/products" onClick={() => setMobileOpen(false)}>
              <Button variant="gold" className="w-full">
                Browse Courses &amp; Tools
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
