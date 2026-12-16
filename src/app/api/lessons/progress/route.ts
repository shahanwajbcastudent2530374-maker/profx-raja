import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const progressSchema = z.object({
  lessonId: z.string().min(1),
  lastPositionSeconds: z.number().int().min(0).optional(),
  completed: z.boolean().optional(),
  notes: z.string().max(10_000).optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    if (
      parsed.data.lastPositionSeconds !== undefined ||
      parsed.data.completed !== undefined
    ) {
      await supabase.from("lesson_progress").upsert(
        {
          user_id: user.id,
          lesson_id: parsed.data.lessonId,
          ...(parsed.data.lastPositionSeconds !== undefined && {
            last_position_seconds: parsed.data.lastPositionSeconds,
          }),
          ...(parsed.data.completed !== undefined && {
            completed: parsed.data.completed,
            completed_at: parsed.data.completed
              ? new Date().toISOString()
              : null,
          }),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }

    if (parsed.data.notes !== undefined) {
      await supabase.from("lesson_notes").upsert(
        {
          user_id: user.id,
          lesson_id: parsed.data.lessonId,
          content: parsed.data.notes,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );
    }

    return NextResponse.json({ saved: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save progress" },
      { status: 500 }
    );
  }
}
