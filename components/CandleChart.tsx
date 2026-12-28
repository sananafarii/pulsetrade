"use client";

import { useEffect, useRef } from "react";
import type { Candle } from "@/types/market";
import { fmtPrice } from "@/lib/format";

/** Canvas candlestick chart — no chart library needed for the MVP.
 *  Swap point for lightweight-charts is noted in the README roadmap. */
export default function CandleChart({ candles }: { candles: Candle[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || candles.length === 0) return;
    const parent = canvas.parentElement;
    const width = parent?.clientWidth ?? 900;
    const height = 340;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const axisW = 72;
    const plotW = width - axisW;
    const hi = Math.max(...candles.map((c) => c.high));
    const lo = Math.min(...candles.map((c) => c.low));
    const pad = (hi - lo) * 0.08 || hi * 0.01;
    const top = hi + pad;
    const bottom = lo - pad;
    const y = (v: number) => 12 + ((top - v) / (top - bottom)) * (height - 36);

    // Grid + price axis
    ctx.font = "11px 'JetBrains Mono', monospace";
    for (let i = 0; i <= 5; i++) {
      const v = bottom + ((top - bottom) * i) / 5;
      const yy = y(v);
      ctx.strokeStyle = "#1A2130";
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(plotW, yy);
      ctx.stroke();
      ctx.fillStyle = "#8A94A6";
      ctx.fillText(fmtPrice(v), plotW + 8, yy + 4);
    }

    const slot = plotW / candles.length;
    const bodyW = Math.max(3, slot * 0.62);
    candles.forEach((c, i) => {
      const x = i * slot + slot / 2;
      const color = c.close >= c.open ? "#16C784" : "#EA3943";
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y(c.high));
      ctx.lineTo(x, y(c.low));
      ctx.stroke();
      const yOpen = y(c.open);
      const yClose = y(c.close);
      ctx.fillRect(x - bodyW / 2, Math.min(yOpen, yClose), bodyW, Math.max(1.5, Math.abs(yClose - yOpen)));
    });

    // Last price line + tag
    const last = candles[candles.length - 1];
    const ly = y(last.close);
    const up = last.close >= last.open;
    ctx.strokeStyle = up ? "rgba(22,199,132,.55)" : "rgba(234,57,67,.55)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.lineTo(plotW, ly);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = up ? "#16C784" : "#EA3943";
    ctx.fillRect(plotW + 2, ly - 10, axisW - 4, 20);
    ctx.fillStyle = "#0B0E14";
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    ctx.fillText(fmtPrice(last.close), plotW + 8, ly + 4);
  }, [candles]);

  return (
    <div className="w-full overflow-hidden">
      <canvas ref={ref} role="img" aria-label="Candlestick chart" />
    </div>
  );
}
