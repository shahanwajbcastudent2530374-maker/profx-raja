"use client";

import * as React from "react";
import { ShieldAlert } from "lucide-react";

function logAudit(eventType: string, resourceId?: string) {
  fetch("/api/security/audit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType, resourceId }),
  }).catch(() => {});
}

export function CaptureDeterrent({
  resourceId,
  onBlurPause,
  children,
}: {
  resourceId: string;
  onBlurPause?: () => void;
  children: React.ReactNode;
}) {
  const [shielded, setShielded] = React.useState(false);
  const [reason, setReason] = React.useState("");

  React.useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setReason("Tab focus lost — playback paused for content protection.");
        setShielded(true);
        onBlurPause?.();
        logAudit("tab_blur", resourceId);
      }
    };

    const onBlur = () => {
      setReason("Window inactive — click inside the player to resume.");
      setShielded(true);
      onBlurPause?.();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const blocked =
        e.key === "PrintScreen" ||
        (e.ctrlKey && (key === "p" || key === "s" || key === "u")) ||
        (e.ctrlKey && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        e.key === "F12";

      if (blocked) {
        e.preventDefault();
        logAudit("shortcut_blocked", resourceId);
      }
    };

    const devtoolsInterval = window.setInterval(() => {
      const widthGap = window.outerWidth - window.innerWidth > 180;
      const heightGap = window.outerHeight - window.innerHeight > 180;
      if (widthGap || heightGap) {
        setReason("Developer tools detected — close devtools to continue watching.");
        setShielded(true);
        onBlurPause?.();
        logAudit("devtools_detected", resourceId);
      }
    }, 2000);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("keydown", onKeyDown);
      window.clearInterval(devtoolsInterval);
    };
  }, [resourceId, onBlurPause]);

  return (
    <div
      className="protected-content relative select-none"
      onContextMenu={(e) => {
        e.preventDefault();
        logAudit("context_menu", resourceId);
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className={shielded ? "blur-xl pointer-events-none transition-all" : ""}>
        {children}
      </div>

      {shielded && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-background/85 backdrop-blur-md p-6 text-center rounded-2xl">
          <ShieldAlert className="h-10 w-10 text-gold mb-3" />
          <p className="font-[family-name:var(--font-display)] text-base font-bold">
            Protected Content Paused
          </p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm">{reason}</p>
          <button
            type="button"
            onClick={() => setShielded(false)}
            className="mt-4 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-gold-foreground cursor-pointer"
          >
            Resume Lesson
          </button>
        </div>
      )}
    </div>
  );
}
