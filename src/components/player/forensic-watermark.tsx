"use client";

import * as React from "react";

export function ForensicWatermark({ text }: { text: string }) {
  const [pos, setPos] = React.useState({ top: "18%", left: "14%" });

  React.useEffect(() => {
    const move = () => {
      const top = Math.floor(10 + Math.random() * 72);
      const left = Math.floor(8 + Math.random() * 58);
      setPos({ top: `${top}%`, left: `${left}%` });
    };

    const id = window.setInterval(move, 4500);
    return () => window.clearInterval(id);
  }, []);

  if (!text) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute z-30 transition-all duration-700 ease-in-out"
      style={{ top: pos.top, left: pos.left }}
    >
      <span className="rounded bg-black/45 px-2.5 py-1 font-mono text-[11px] sm:text-xs font-semibold tracking-wide text-gold/80 backdrop-blur-[1px] border border-gold/20">
        {text}
      </span>
    </div>
  );
}
