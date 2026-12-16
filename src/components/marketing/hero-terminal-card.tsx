"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Activity, ArrowUpRight, ShieldCheck, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SETUPS = [
  {
    pair: "XAUUSD • 15M",
    model: "4H POI + Asian Sweep + CHoCH",
    bias: "Bullish Liquidity",
    rr: "1 : 4.2 R:R",
    risk: "0.5% Risk",
    session: "London Killzone",
  },
  {
    pair: "EURUSD • 5M",
    model: "PDL Sweep + IDM + FVG Entry",
    bias: "Institutional Shift",
    rr: "1 : 3.5 R:R",
    risk: "1.0% Risk",
    session: "NY Open (IST 6:30 PM)",
  },
];

export function HeroTerminalCard() {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const setup = SETUPS[activeIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel rounded-3xl p-5 sm:p-6 border border-gold/30 relative overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-soft text-gold">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm font-bold">
              SMC Execution Blueprint
            </p>
            <p className="text-[11px] text-muted-foreground">
              Educational Case Study Preview
            </p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {SETUPS.map((item, i) => (
            <button
              key={item.pair}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                activeIdx === i
                  ? "bg-gold text-gold-foreground"
                  : "bg-surface-elevated text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.pair.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Chart Mini-Preview */}
      <div className="mt-4 rounded-2xl border border-border bg-background/80 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-foreground">
            {setup.pair}
          </span>
          <Badge variant="profit" className="text-[10px]">
            <ArrowUpRight className="h-3 w-3" />
            {setup.rr}
          </Badge>
        </div>

        <svg viewBox="0 0 320 110" className="w-full h-28 overflow-visible">
          {/* Liquidity Sweep Zone */}
          <rect
            x="10"
            y="72"
            width="300"
            height="22"
            rx="4"
            fill="var(--gold)"
            fillOpacity="0.12"
            stroke="var(--gold)"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <text
            x="18"
            y="86"
            fontSize="8"
            fill="var(--gold)"
            fontFamily="monospace"
          >
            4H ORDER BLOCK + IDM SWEEP
          </text>

          {/* Animated Price Action Line */}
          <motion.path
            key={activeIdx}
            d={
              activeIdx === 0
                ? "M 12 36 L 60 58 L 95 44 L 138 84 L 166 56 L 204 68 L 245 28 L 306 14"
                : "M 12 28 L 54 52 L 96 42 L 134 86 L 170 62 L 212 72 L 254 34 L 306 18"
            }
            fill="none"
            stroke="var(--profit)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </svg>
      </div>

      {/* Setup Steps */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-surface/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Layers className="h-3.5 w-3.5 text-gold" />
            Entry Model
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground">{setup.model}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-profit" />
            Risk Rule
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground">
            {setup.risk} • {setup.session}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
