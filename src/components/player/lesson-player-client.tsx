"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  Lock,
  PlayCircle,
  Save,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CaptureDeterrent } from "@/components/player/capture-deterrent";
import { ForensicWatermark } from "@/components/player/forensic-watermark";

function getDeviceFingerprint(): string {
  if (typeof window === "undefined") return "server";
  const key = "pfr_device_fp";
  let fp = window.localStorage.getItem(key);
  if (!fp) {
    fp = `dev_${Math.random().toString(36).slice(2)}_${screen.width}x${screen.height}`;
    window.localStorage.setItem(key, fp);
  }
  return fp;
}

export function LessonPlayerClient({
  product,
  lessonId,
}: {
  product: Product;
  lessonId: string;
}) {
  const allLessons = React.useMemo(
    () =>
      (product.curriculum ?? []).flatMap((m) =>
        m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))
      ),
    [product]
  );

  const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
  const currentLesson = allLessons[currentIndex] ?? allLessons[0];
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null;

  const [watermarkText, setWatermarkText] = React.useState(
    "ProFx Raja Protected Stream"
  );
  const [drmState, setDrmState] = React.useState<{
    loading: boolean;
    embedUrl?: string;
    otp?: string;
    playbackInfo?: string;
    isDemoFallback?: boolean;
    error?: string;
  }>({ loading: true });

  const [speed, setSpeed] = React.useState("1");
  const [completed, setCompleted] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [savingNotes, setSavingNotes] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    async function loadToken() {
      setDrmState({ loading: true });
      try {
        const res = await fetch("/api/video/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonId: currentLesson?.id ?? lessonId,
            courseSlug: product.slug,
            deviceFingerprint: getDeviceFingerprint(),
            deviceLabel: navigator.userAgent.slice(0, 60),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error ?? "Access denied");
        }
        if (active) {
          setWatermarkText(data.watermarkText || "ProFx Raja Student");
          setDrmState({
            loading: false,
            embedUrl: data.embedUrl,
            otp: data.otp,
            playbackInfo: data.playbackInfo,
            isDemoFallback: data.isDemoFallback,
          });
        }
      } catch (err) {
        if (active) {
          setDrmState({
            loading: false,
            error:
              err instanceof Error
                ? err.message
                : "Sign in or purchase course to unlock playback.",
          });
        }
      }
    }
    loadToken();
    return () => {
      active = false;
    };
  }, [currentLesson?.id, lessonId, product.slug]);

  async function handleToggleComplete() {
    const nextVal = !completed;
    setCompleted(nextVal);
    try {
      await fetch("/api/lessons/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: currentLesson?.id ?? lessonId,
          completed: nextVal,
        }),
      });
      toast.success(nextVal ? "Lesson marked complete!" : "Marked incomplete.");
    } catch {
      toast.error("Could not update progress.");
    }
  }

  async function handleSaveNotes() {
    setSavingNotes(true);
    try {
      const res = await fetch("/api/lessons/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: currentLesson?.id ?? lessonId,
          notes,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("Notes saved to your account.");
    } catch {
      toast.error("Sign in to save lesson notes.");
    } finally {
      setSavingNotes(false);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="gold">
            <ShieldCheck className="h-3.5 w-3.5" />
            DRM + Forensic Watermark Active
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Player + Controls + Notes */}
        <div className="lg:col-span-8 space-y-5">
          <CaptureDeterrent resourceId={currentLesson?.id ?? lessonId}>
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black">
              <ForensicWatermark text={watermarkText} />

              {drmState.loading ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Generating encrypted DRM playback session...
                </div>
              ) : drmState.error ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <Lock className="h-10 w-10 text-gold mb-3" />
                  <p className="font-semibold text-base">{drmState.error}</p>
                  <Link href={`/checkout/${product.slug}`} className="mt-4">
                    <Button variant="gold" size="sm">
                      Enroll in Course
                    </Button>
                  </Link>
                </div>
              ) : drmState.embedUrl ? (
                <iframe
                  src={drmState.embedUrl}
                  title={currentLesson?.title}
                  className="h-full w-full border-0"
                  allow="encrypted-media; fullscreen"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-surface via-background to-gold/10">
                  <PlayCircle className="h-12 w-12 text-gold mb-3" />
                  <p className="font-[family-name:var(--font-display)] text-lg font-bold">
                    {currentLesson?.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground max-w-md">
                    DRM Player Ready (Configure `VDOCIPHER_API_SECRET` or `BUNNY_STREAM_TOKEN_KEY` in `.env.local` to stream encrypted video).
                  </p>
                </div>
              )}
            </div>
          </CaptureDeterrent>

          {/* Controls Bar */}
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-gold font-semibold">
                {currentLesson?.moduleTitle}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-lg font-bold truncate">
                {currentLesson?.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Playback speed"
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-mono"
              >
                {["0.75", "1", "1.25", "1.5", "2"].map((s) => (
                  <option key={s} value={s}>
                    {s}x
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant={completed ? "primary" : "outline"}
                size="sm"
                onClick={handleToggleComplete}
              >
                {completed ? (
                  <CheckCircle2 className="h-4 w-4 text-profit" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
                {completed ? "Completed" : "Mark Complete"}
              </Button>
            </div>
          </Card>

          {/* Prev / Next Navigation */}
          <div className="flex items-center justify-between gap-3">
            {prevLesson ? (
              <Link href={`/learn/${product.slug}/${prevLesson.id}`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous Lesson
                </Button>
              </Link>
            ) : (
              <div />
            )}
            {nextLesson && (
              <Link href={`/learn/${product.slug}/${nextLesson.id}`}>
                <Button variant="gold" size="sm">
                  Next Lesson
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>

          {/* Personal Notes */}
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-base font-bold">
                Your Lesson Notes
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={savingNotes}
                onClick={handleSaveNotes}
              >
                <Save className="h-3.5 w-3.5 text-gold" />
                {savingNotes ? "Saving..." : "Save Notes"}
              </Button>
            </div>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your HTF bias notes, entry rules, or questions here..."
              className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:border-gold focus:outline-none"
            />
          </Card>
        </div>

        {/* Right Curriculum Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border bg-surface-elevated/70 px-5 py-4">
              <h2 className="font-[family-name:var(--font-display)] text-base font-bold">
                Course Curriculum
              </h2>
            </div>
            <div className="divide-y divide-border max-h-[540px] overflow-y-auto">
              {(product.curriculum ?? []).map((mod) => (
                <div key={mod.id} className="p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    {mod.title}
                  </p>
                  <ul className="space-y-1">
                    {mod.lessons.map((l) => {
                      const active = l.id === currentLesson?.id;
                      return (
                        <li key={l.id}>
                          <Link
                            href={`/learn/${product.slug}/${l.id}`}
                            className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                              active
                                ? "bg-gold-soft text-gold font-semibold"
                                : "text-muted-foreground hover:bg-surface-elevated hover:text-foreground"
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {l.type === "pdf" ? (
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                              ) : (
                                <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                              )}
                              <span className="truncate">{l.title}</span>
                            </span>
                            <span className="font-mono text-[10px] shrink-0">
                              {l.duration}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
