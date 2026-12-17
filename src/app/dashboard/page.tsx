import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Download, KeyRound, PlayCircle, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

async function DashboardContent() {
  let entitlements: Array<{
    id: string;
    status: string;
    products: {
      slug: string;
      title: string;
      duration_label: string;
      metadata: { pdf_path?: string } | null;
    } | null;
  }> = [];
  let indicatorRequests: Array<{
    id: string;
    tradingview_username: string;
    status: string;
    expires_at: string | null;
    products: { title: string } | null;
  }> = [];
  let userEmail = "";

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      userEmail = user.email ?? "";
      const { data: ent } = await supabase
        .from("user_entitlements")
        .select("id, status, products(slug, title, duration_label, metadata)")
        .eq("user_id", user.id)
        .eq("status", "active");
      entitlements = (ent as unknown as typeof entitlements) ?? [];

      const { data: ind } = await supabase
        .from("indicator_access_requests")
        .select("id, tradingview_username, status, expires_at, products(title)")
        .eq("user_id", user.id);
      indicatorRequests = (ind as unknown as typeof indicatorRequests) ?? [];
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="gold" className="mb-2">
          Student Dashboard
        </Badge>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold">
          Welcome back{userEmail ? `, ${userEmail}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Continue your lessons, check TradingView indicator activation, and manage your learning progress.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
          My Purchases &amp; Continue Learning
        </h2>

        {entitlements.length === 0 ? (
          <Card className="p-8 text-center space-y-4">
            <BookOpen className="h-10 w-10 text-gold mx-auto" />
            <div>
              <h3 className="font-semibold text-base">No active courses yet</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Explore our SMC &amp; ICT Mastery course or try a free preview lesson first.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/products">
                <Button variant="gold" size="sm">
                  Browse Courses
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/learn/smc-ict-mastery-xauusd/l-1">
                <Button variant="outline" size="sm">
                  <PlayCircle className="h-4 w-4 text-profit" />
                  Watch Free Preview Lesson
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {entitlements.map((item) => (
              <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <Badge variant="profit" className="mb-2">
                    Active Access
                  </Badge>
                  <h3 className="font-[family-name:var(--font-display)] font-bold text-base">
                    {item.products?.title ?? "Purchased Program"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.products?.duration_label}
                  </p>
                </div>
                {item.products?.metadata?.pdf_path ? (
                  <a
                    href={`/api/files/download/${item.products.slug}`}
                    className="block"
                  >
                    <Button variant="gold" size="sm" className="w-full">
                      <Download className="h-4 w-4" />
                      Download Study Material (PDF)
                    </Button>
                  </a>
                ) : (
                  <Link href={`/learn/${item.products?.slug ?? "smc-ict-mastery-xauusd"}/l-1`}>
                    <Button variant="gold" size="sm" className="w-full">
                      <PlayCircle className="h-4 w-4" />
                      Continue Learning
                    </Button>
                  </Link>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {indicatorRequests.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
            TradingView Indicator Access Status
          </h2>
          <div className="space-y-3">
            {indicatorRequests.map((req) => (
              <Card key={req.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <KeyRound className="h-5 w-5 text-gold shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">
                      {req.products?.title ?? "TradingView Indicator"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      TradingView ID:{" "}
                      <span className="font-mono text-foreground">
                        {req.tradingview_username}
                      </span>
                    </p>
                  </div>
                </div>
                <Badge variant={req.status === "granted" ? "profit" : "gold"}>
                  <Sparkles className="h-3 w-3" />
                  {req.status.toUpperCase()}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <DashboardShell>
      <Suspense
        fallback={
          <Card className="p-8 text-center text-sm text-muted-foreground">
            Loading dashboard...
          </Card>
        }
      >
        <DashboardContent />
      </Suspense>
    </DashboardShell>
  );
}
