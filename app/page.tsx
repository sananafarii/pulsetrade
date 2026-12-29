"use client";

import { useCallback, useState } from "react";
import Topbar from "@/components/Topbar";
import Watchlist from "@/components/Watchlist";
import CandleChart from "@/components/CandleChart";
import OrderBook from "@/components/OrderBook";
import BuySellPanel from "@/components/BuySellPanel";
import { ChartSkeleton, OrderBookSkeleton, WatchlistSkeleton } from "@/components/Skeleton";
import { useMarketFeed } from "@/hooks/useMarketFeed";
import { fmtPct, fmtPrice, fmtUsd } from "@/lib/format";
import type { MockOrder } from "@/types/market";

const TIMEFRAMES = ["1m", "5m", "15m", "1h", "4h", "1D"];

export default function DashboardPage() {
  const [symbol, setSymbol] = useState("BTC");
  const [timeframe, setTimeframe] = useState("1h");
  const [orders, setOrders] = useState<MockOrder[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [bottomTab, setBottomTab] = useState<"trades" | "orders">("trades");

  const { coins, selected, candles, trades, mode } = useMarketFeed(symbol, timeframe);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const handleOrder = useCallback(
    (order: MockOrder) => {
      setOrders((prev) => [order, ...prev]);
      setBottomTab("orders");
      showToast(
        `Mock ${order.side} filled: ${order.amount} ${order.symbol} @ ${fmtPrice(order.price)} USDT (${fmtUsd(order.total)} USDT)`,
      );
    },
    [showToast],
  );

  const ohlc = candles[candles.length - 1];

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Topbar
        coin={selected}
        mode={mode}
        onConnect={() =>
          showToast("Wallet connect is Day 8 of the roadmap: wagmi + viem + RainbowKit (see README).")
        }
      />

      <main className="grid gap-3 p-3 lg:grid-cols-[260px_minmax(0,1fr)_320px]">
        {mode === "connecting" ? (
          <WatchlistSkeleton />
        ) : (
          <Watchlist coins={coins} selected={symbol} onSelect={setSymbol} />
        )}

        <div className="flex min-w-0 flex-col gap-3">
          {mode === "connecting" ? (
            <ChartSkeleton />
          ) : (
          <section className="rounded-xl border border-border bg-surface p-4">
            <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div>
                <h1 className="text-lg font-bold">{selected.symbol} / USDT</h1>
                <p className="text-xs text-muted">{selected.name} · Spot</p>
              </div>
              <div
                key={`${selected.price}-${selected.direction}`}
                className={`rounded-md px-1 font-mono text-2xl font-extrabold ${
                  selected.direction === "up" ? "flash-up" : selected.direction === "down" ? "flash-down" : ""
                }`}
              >
                {fmtPrice(selected.price)}
              </div>
              <span className={`font-mono text-sm ${selected.change24h >= 0 ? "text-up" : "text-down"}`}>
                {fmtPct(selected.change24h)} (24h)
              </span>
              {ohlc && (
                <span className="hidden font-mono text-xs text-muted xl:block">
                  O {fmtPrice(ohlc.open)} · H {fmtPrice(ohlc.high)} · L {fmtPrice(ohlc.low)} · C {fmtPrice(ohlc.close)}
                </span>
              )}
              <div className="ml-auto flex gap-1" role="tablist" aria-label="Timeframe">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    role="tab"
                    aria-selected={timeframe === tf}
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-md px-2.5 py-1 text-sm font-semibold transition ${
                      timeframe === tf ? "bg-surface2 text-accent" : "text-muted hover:text-ink"
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <CandleChart candles={candles} />
          </section>
          )}

          <section className="rounded-xl border border-border bg-surface p-4">
            <div className="mb-2 flex gap-2">
              {(
                [
                  ["trades", "Recent Trades"],
                  ["orders", `My Orders${orders.length ? ` (${orders.length})` : ""}`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setBottomTab(key)}
                  className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
                    bottomTab === key ? "bg-surface2 text-accent" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {bottomTab === "trades" ? (
              <table className="w-full text-right font-mono text-[13px]">
                <thead>
                  <tr className="text-left text-muted">
                    <th className="py-1 font-semibold">Price (USDT)</th>
                    <th className="py-1 text-right font-semibold">Amount ({selected.symbol})</th>
                    <th className="py-1 text-right font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((t) => (
                    <tr key={t.id} className="border-t border-border/50">
                      <td className={`py-1.5 text-left ${t.side === "buy" ? "text-up" : "text-down"}`}>
                        {fmtPrice(t.price)}
                      </td>
                      <td className="py-1.5">{t.amount.toFixed(4)}</td>
                      <td className="py-1.5 text-muted">{t.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : orders.length === 0 ? (
              <p className="py-4 text-sm text-muted">
                No mock orders yet — place a buy or sell from the panel and it will appear here.
              </p>
            ) : (
              <table className="w-full text-right font-mono text-[13px]">
                <thead>
                  <tr className="text-left text-muted">
                    <th className="py-1 font-semibold">Pair</th>
                    <th className="py-1 text-right font-semibold">Side</th>
                    <th className="py-1 text-right font-semibold">Price</th>
                    <th className="py-1 text-right font-semibold">Amount</th>
                    <th className="py-1 text-right font-semibold">Total</th>
                    <th className="py-1 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t border-border/50">
                      <td className="py-1.5 text-left">{o.symbol}/USDT</td>
                      <td className={`py-1.5 capitalize ${o.side === "buy" ? "text-up" : "text-down"}`}>{o.side}</td>
                      <td className="py-1.5">{fmtPrice(o.price)}</td>
                      <td className="py-1.5">{o.amount}</td>
                      <td className="py-1.5">{fmtUsd(o.total)}</td>
                      <td className="py-1.5 text-up">{o.status} · {o.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-3">
          {mode === "connecting" ? (
            <OrderBookSkeleton />
          ) : (
            <OrderBook mid={selected.price} symbol={selected.symbol} />
          )}
          <BuySellPanel coin={selected} onOrder={handleOrder} />
        </aside>
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-muted">
        PulseTrade MVP — mock trading UI. No real orders, no funds, no API keys.
        {mode !== "live" && " Showing simulated demo data (Binance feed unreachable from here)."}
      </footer>

      {toast && (
        <div
          role="status"
          className="toast-in fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-border bg-surface2 px-4 py-3 text-center text-sm font-semibold shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
