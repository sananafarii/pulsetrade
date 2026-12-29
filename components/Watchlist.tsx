"use client";

import { useState } from "react";
import type { Coin } from "@/types/market";
import { fmtPct, fmtPrice } from "@/lib/format";
import Sparkline from "./Sparkline";

export default function Watchlist({
  coins,
  selected,
  onSelect,
}: {
  coins: Coin[];
  selected: string;
  onSelect: (symbol: string) => void;
}) {
  const [query, setQuery] = useState("");
  const visible = coins.filter(
    (c) =>
      c.symbol.toLowerCase().includes(query.toLowerCase()) ||
      c.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="rounded-xl border border-border bg-surface p-3">
      <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">Watchlist</h3>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search coins…"
        className="mb-2 w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-accent"
      />
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {visible.map((coin) => (
          <button
            key={coin.symbol}
            onClick={() => onSelect(coin.symbol)}
            className={`relative flex min-w-[180px] items-center justify-between gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-left transition lg:min-w-0 ${
              coin.symbol === selected ? "bg-surface2 ring-1 ring-border" : "hover:bg-surface2"
            }`}
          >
            <span
              key={`${coin.price}-${coin.direction}`}
              aria-hidden
              className={`pointer-events-none absolute inset-0 ${
                coin.direction === "up" ? "flash-up" : coin.direction === "down" ? "flash-down" : ""
              }`}
            />
            <span>
              <span className="block text-sm font-bold">{coin.symbol}</span>
              <span className="block text-xs text-muted">{coin.name}</span>
            </span>
            <Sparkline data={coin.history} up={coin.change24h >= 0} />
            <span className="text-right font-mono text-sm">
              ${fmtPrice(coin.price)}
              <span className={`block text-xs ${coin.change24h >= 0 ? "text-up" : "text-down"}`}>
                {fmtPct(coin.change24h)}
              </span>
            </span>
          </button>
        ))}
        {visible.length === 0 && <p className="px-2 py-4 text-sm text-muted">No coins match “{query}”.</p>}
      </div>
    </section>
  );
}
