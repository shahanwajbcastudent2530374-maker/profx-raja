"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusCircle, Video } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const res = await fetch("/api/admin/products");
      if (!res.ok) return { productTypes: [], products: [], modules: [] };
      return res.json();
    },
  });

  // Dynamic Product Type form
  const [typeName, setTypeName] = React.useState("");
  const [typeSlug, setTypeSlug] = React.useState("");
  const [deliveryKind, setDeliveryKind] = React.useState("custom");

  // Lesson Video ID form
  const [moduleId, setModuleId] = React.useState("");
  const [lessonTitle, setLessonTitle] = React.useState("");
  const [videoProvider, setVideoProvider] = React.useState<"vdocipher" | "bunny">("vdocipher");
  const [videoId, setVideoId] = React.useState("");

  async function handleCreateType(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "product_type",
          name: typeName,
          slug: typeSlug,
          deliveryKind,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(`Product type "${typeName}" added!`);
      setTypeName("");
      setTypeSlug("");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "lesson",
          moduleId,
          title: lessonTitle,
          videoProvider,
          videoId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success(`Video lesson "${lessonTitle}" connected!`);
      setLessonTitle("");
      setVideoId("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to attach video");
    }
  }

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            Products, Dynamic Types &amp; Video Lectures
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Add new product types without code changes and connect DRM video IDs (VdoCipher / Bunny Stream) to course lessons.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Dynamic Product Type Creator */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <PlusCircle className="h-4 w-4 text-gold" />
              Add New Product Type (No Code Needed)
            </div>
            <form onSubmit={handleCreateType} className="space-y-3">
              <input
                required
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                placeholder="Type Name (e.g. Live Bootcamp)"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
              />
              <input
                required
                value={typeSlug}
                onChange={(e) => setTypeSlug(e.target.value)}
                placeholder="Slug (e.g. live-bootcamp)"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
              />
              <select
                value={deliveryKind}
                onChange={(e) => setDeliveryKind(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
              >
                <option value="course">Course (Video Curriculum)</option>
                <option value="strategy_bundle">Strategy Bundle</option>
                <option value="indicator_tv">TradingView Indicator</option>
                <option value="indicator_mt">MT4/MT5 Indicator</option>
                <option value="mentorship">Mentorship</option>
                <option value="bundle">Combo Bundle</option>
                <option value="custom">Custom Digital Product</option>
              </select>
              <Button type="submit" variant="gold" size="sm" className="w-full">
                Create Product Type
              </Button>
            </form>
          </Card>

          {/* Attach Video Lecture ID */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Video className="h-4 w-4 text-gold" />
              Connect DRM Video Lecture to Module
            </div>
            <form onSubmit={handleAddLesson} className="space-y-3">
              <select
                required
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
              >
                <option value="">Select Course Module...</option>
                {(data?.modules ?? []).map(
                  (m: { id: string; title: string }) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  )
                )}
              </select>
              <input
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Lesson Title"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={videoProvider}
                  onChange={(e) =>
                    setVideoProvider(e.target.value as "vdocipher" | "bunny")
                  }
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="vdocipher">VdoCipher DRM</option>
                  <option value="bunny">Bunny Stream</option>
                </select>
                <input
                  required
                  value={videoId}
                  onChange={(e) => setVideoId(e.target.value)}
                  placeholder="DRM Video ID"
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-mono"
                />
              </div>
              <Button type="submit" variant="gold" size="sm" className="w-full">
                Attach Video Lesson
              </Button>
            </form>
          </Card>
        </div>

        {/* Active Product Types */}
        <Card className="p-6 space-y-3">
          <h2 className="font-semibold text-base">Active Product Types</h2>
          <div className="flex flex-wrap gap-2">
            {(data?.productTypes ?? []).map(
              (pt: { id: string; name: string; delivery_kind: string }) => (
                <Badge key={pt.id} variant="gold">
                  {pt.name} ({pt.delivery_kind})
                </Badge>
              )
            )}
          </div>
        </Card>
      </div>
    </AdminShell>
  );
}
