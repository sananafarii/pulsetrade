"use client";

import type { Coin } from "@/types/market";
import type { FeedMode } from "@/hooks/useMarketFeed";
import { fmtPct, fmtPrice } from "@/lib/format";

export default function Topbar({
  coin,
  mode,
  onConnect,
}: {
  coin: Coin;
  mode: FeedMode;
  onConnect: () => void;
}) {
  return (
    <header className="flex items-center gap-4 border-b border-border bg-surface px-4 py-3">
      <div className="text-lg font-extrabold tracking-tight">
        Pulse<span className="text-accent">Trade</span>
      </div>
      <nav className="hidden gap-4 text-sm text-muted md:flex" aria-label="Main">
        <span className="font-semibold text-ink">Trade</span>
        <span className="cursor-not-allowed" title="Coming in the roadmap">Portfolio</span>
        <span className="cursor-not-allowed" title="Coming in the roadmap">Settings</span>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden font-mono text-sm sm:block">
          {coin.symbol} <b>${fmtPrice(coin.price)}</b>{" "}
          <span className={coin.change24h >= 0 ? "text-up" : "text-down"}>{fmtPct(coin.change24h)}</span>
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
            mode === "live" ? "bg-up/15 text-up" : "bg-surface2 text-accent"
          }`}
          title={mode === "live" ? "Binance public WebSocket" : "Simulated feed — Binance unreachable or still connecting"}
        >
          {mode === "live" ? "● Live" : mode === "connecting" ? "Connecting…" : "Demo data"}
        </span>
        <button
          onClick={onConnect}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-black transition hover:brightness-110"
        >
          Connect Wallet
        </button>
      </div>
    </header>
  );
}
