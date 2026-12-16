"use client";

import { motion } from "framer-motion";

const CANDLES = [
  { x: 40, o: 190, c: 165, h: 155, l: 200, bull: true },
  { x: 90, o: 165, c: 175, h: 158, l: 185, bull: false },
  { x: 140, o: 175, c: 140, h: 132, l: 180, bull: true },
  { x: 190, o: 140, c: 152, h: 135, l: 160, bull: false },
  { x: 240, o: 152, c: 120, h: 112, l: 158, bull: true },
  { x: 290, o: 120, c: 135, h: 115, l: 144, bull: false },
  { x: 340, o: 135, c: 95, h: 88, l: 140, bull: true },
  { x: 390, o: 95, c: 110, h: 90, l: 120, bull: false },
  { x: 440, o: 110, c: 72, h: 64, l: 116, bull: true },
  { x: 490, o: 72, c: 84, h: 68, l: 92, bull: false },
  { x: 540, o: 84, c: 48, h: 40, l: 88, bull: true },
];

export function HeroChartBg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-30 dark:opacity-35"
    >
      {/* Subtle grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 35%, transparent 80%)",
        }}
      />

      {/* Animated SMC Candlestick & Liquidity Sweep SVG */}
      <svg
        viewBox="0 0 600 240"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[780px] max-w-none hidden lg:block"
      >
        {/* Order Block / FVG Highlight Zone */}
        <motion.rect
          x="210"
          y="108"
          width="360"
          height="28"
          rx="4"
          fill="var(--gold)"
          fillOpacity="0.10"
          stroke="var(--gold)"
          strokeOpacity="0.35"
          strokeDasharray="4 4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.4 }}
        />

        {/* Liquidity Trendline */}
        <motion.path
          d="M 30 195 Q 240 140 560 44"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="1.5"
          strokeOpacity="0.5"
          strokeDasharray="5 5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
        />

        {CANDLES.map((candle, i) => {
          const top = Math.min(candle.o, candle.c);
          const height = Math.max(Math.abs(candle.c - candle.o), 4);
          const color = candle.bull ? "var(--profit)" : "var(--loss)";
          return (
            <motion.g
              key={candle.x}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <line
                x1={candle.x + 8}
                y1={candle.h}
                x2={candle.x + 8}
                y2={candle.l}
                stroke={color}
                strokeWidth="2"
                strokeOpacity="0.7"
              />
              <rect
                x={candle.x}
                y={top}
                width="16"
                height={height}
                rx="2"
                fill={color}
                fillOpacity="0.85"
              />
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
